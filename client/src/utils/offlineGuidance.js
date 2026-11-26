
const KEY='silentsos_guidance_v1';
const synonyms={
 'heart attack':['cardiac','chest pain','sweating'],fit:['seizure','convulsion'],fits:['seizure','convulsion'],
 'cant breathe':['breathing difficulty','asthma','choking'],'passed out':['unconscious','fainting'],
 'allergic':['allergy','anaphylaxis','swelling'],burnt:['burns'],bleeding:['wound','bleed'],
 'chocking':['choking'],broken:['fracture','bone'],slurred:['stroke','speech'],drooping:['stroke','face']
};
function words(s){return String(s||'').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(x=>x.length>1);}
export async function searchOfflineGuidance(query){
 let data=null;
 try {const raw=localStorage.getItem(KEY);if(raw)data=JSON.parse(raw);}catch{}
 if(!data){const r=await fetch('/emergency-guidance.en.json');if(!r.ok)throw new Error('Offline guidance has not been cached on this device yet.');data=await r.json();try{localStorage.setItem(KEY,JSON.stringify(data));}catch{}}
 const q=words(query); const expanded=[...q]; for(const [key,vals] of Object.entries(synonyms))if(String(query).toLowerCase().includes(key))expanded.push(...vals.flatMap(words));
 const docs=(data.conditions||[]).map(c=>{const terms=words([c.label,c.keywords,...(c.steps||[])].join(' '));const set=new Set(terms);const matched=[...new Set(expanded.filter(w=>set.has(w)))];return {...c,score:matched.length/Math.sqrt(Math.max(1,new Set(expanded).size)*Math.max(1,set.size)),matchedTerms:matched};}).sort((a,b)=>b.score-a.score);
 const best=docs[0], second=docs[1]; const accepted=best&&best.score>=0.08&&(best.score>=0.16||best.score-(second?.score||0)>=0.025);
 return {query,results:accepted?docs.filter(d=>d.score>0).slice(0,3):[],retrieval:{method:'offline-keyword-synonym',confidence:accepted?'possible-match':'low-confidence',scoreIsProbability:false,abstained:!accepted,guidance:accepted?data.disclaimer:'No reliable offline match found. Contact emergency services or a qualified clinician for urgent symptoms.'},version:data.version,reviewedAt:data.reviewedAt,offline:true};
}
