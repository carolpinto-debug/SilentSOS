
const db = require('../db/database');
const { HttpError } = require('../middleware/errorHandler');

const PLAN_TYPES = new Set(['evacuation','family-separation','accessibility','medical','other']);
const safeJson = (value, fallback = {}) => { try { return JSON.parse(value || '{}'); } catch { return fallback; } };
function listPlans(req,res) {
 const rows=db.prepare('SELECT * FROM emergency_plans WHERE user_id=? ORDER BY updated_at DESC').all(req.user.id);
 res.json({plans:rows.map(r=>({...r,payload:safeJson(r.payload)}))});
}
function savePlan(req,res) {
 const {id,planType,title,payload}=req.body||{};
 if(!PLAN_TYPES.has(planType)) throw new HttpError(400,'Unsupported plan type.');
 if(typeof title!=='string'||!title.trim()||title.length>120) throw new HttpError(400,'A title up to 120 characters is required.');
 if(!payload||typeof payload!=='object'||Array.isArray(payload)) throw new HttpError(400,'payload must be an object.');
 const steps=Array.isArray(payload.steps)?payload.steps:[];
 if(steps.length>30||steps.some(x=>typeof x!=='string'||x.length>500)) throw new HttpError(400,'Plan steps must be up to 30 text items of 500 characters each.');
 if(id) {
  const result=db.prepare("UPDATE emergency_plans SET plan_type=?,title=?,payload=?,updated_at=datetime('now') WHERE id=? AND user_id=?").run(planType,title.trim(),JSON.stringify(payload),id,req.user.id);
  if(!result.changes) throw new HttpError(404,'Plan not found.');
  return res.json({id,planType,title:title.trim(),payload});
 }
 const result=db.prepare('INSERT INTO emergency_plans(user_id,plan_type,title,payload) VALUES(?,?,?,?)').run(req.user.id,planType,title.trim(),JSON.stringify(payload));
 res.status(201).json({id:result.lastInsertRowid,planType,title:title.trim(),payload});
}
function deletePlan(req,res) {
 const result=db.prepare('DELETE FROM emergency_plans WHERE id=? AND user_id=?').run(req.params.id,req.user.id);
 if(!result.changes) throw new HttpError(404,'Plan not found.');
 res.json({deleted:true});
}
function listJourneys(req,res) {
 const rows=db.prepare("SELECT * FROM journeys WHERE user_id=? AND status IN ('active','escalation_due') ORDER BY created_at DESC").all(req.user.id);
 res.json({journeys:rows,backgroundMonitoring:'not-guaranteed',note:'Browser timers may stop when the app is closed. Keep a trusted contact informed; do not treat a missed check-in as proof of danger.'});
}
function createJourney(req,res) {
 const {destination,expectedAt,graceMinutes=15,contactId,lat,lng}=req.body||{};
 if(typeof destination!=='string'||!destination.trim()||destination.length>300) throw new HttpError(400,'Destination is required (maximum 300 characters).');
 const at=Date.parse(expectedAt);
 if(!Number.isFinite(at)||at<Date.now()-60000||at>Date.now()+90*24*3600000) throw new HttpError(400,'Expected arrival must be a valid future date within 90 days.');
 if(!Number.isInteger(graceMinutes)||graceMinutes<0||graceMinutes>180) throw new HttpError(400,'Grace period must be 0–180 minutes.');
 let cid=null;
 if(contactId!==undefined&&contactId!==null) {
  cid=Number(contactId);
  if(!db.prepare('SELECT id FROM contacts WHERE id=? AND user_id=?').get(cid,req.user.id)) throw new HttpError(400,'Trusted contact not found.');
 }
 const validCoord=(n,min,max)=>n===undefined||n===null||(Number.isFinite(Number(n))&&Number(n)>=min&&Number(n)<=max);
 if(!validCoord(lat,-90,90)||!validCoord(lng,-180,180)) throw new HttpError(400,'Invalid coordinates.');
 const r=db.prepare('INSERT INTO journeys(user_id,destination,expected_at,grace_minutes,contact_id,last_lat,last_lng,location_at) VALUES(?,?,?,?,?,?,?,?)')
 .run(req.user.id,destination.trim(),new Date(at).toISOString(),graceMinutes,cid,lat??null,lng??null,lat!=null&&lng!=null?new Date().toISOString():null);
 res.status(201).json({journey:db.prepare('SELECT * FROM journeys WHERE id=?').get(r.lastInsertRowid),note:'Check-in reminders run only while supported app code is active; background delivery is not guaranteed.'});
}
function updateJourney(req,res) {
 const id=Number(req.params.id), {action,lat,lng}=req.body||{};
 const row=db.prepare('SELECT * FROM journeys WHERE id=? AND user_id=?').get(id,req.user.id);
 if(!row) throw new HttpError(404,'Journey not found.');
 if(row.status!=='active'&&row.status!=='escalation_due') throw new HttpError(409,'Journey is no longer active.');
 if(action==='check-in') db.prepare("UPDATE journeys SET status='checked_in',updated_at=datetime('now') WHERE id=?").run(id);
 else if(action==='cancel') db.prepare("UPDATE journeys SET status='cancelled',updated_at=datetime('now') WHERE id=?").run(id);
 else if(action==='location') {
  if(!Number.isFinite(Number(lat))||!Number.isFinite(Number(lng))||Math.abs(Number(lat))>90||Math.abs(Number(lng))>180) throw new HttpError(400,'Valid coordinates are required.');
  db.prepare("UPDATE journeys SET last_lat=?,last_lng=?,location_at=?,updated_at=datetime('now') WHERE id=?").run(Number(lat),Number(lng),new Date().toISOString(),id);
 } else throw new HttpError(400,'action must be check-in, cancel, or location.');
 res.json({journey:db.prepare('SELECT * FROM journeys WHERE id=?').get(id)});
}
function listPhrases(req,res) {
 res.json({phrases:db.prepare('SELECT id,phrase,message,contact_id AS contactId,enabled FROM distress_phrases WHERE user_id=?').all(req.user.id)});
}
function savePhrase(req,res) {
 const {phrase,message,contactId,enabled=true}=req.body||{};
 if(typeof phrase!=='string'||phrase.trim().length<2||phrase.length>100||typeof message!=='string'||!message.trim()||message.length>500) throw new HttpError(400,'Phrase (2–100 chars) and message (up to 500 chars) are required.');
 let cid=null;
 if(contactId!=null){cid=Number(contactId);if(!db.prepare('SELECT id FROM contacts WHERE id=? AND user_id=?').get(cid,req.user.id))throw new HttpError(400,'Trusted contact not found.');}
 const r=db.prepare('INSERT INTO distress_phrases(user_id,phrase,message,contact_id,enabled) VALUES(?,?,?,?,?)').run(req.user.id,phrase.trim(),message.trim(),cid,enabled?1:0);
 res.status(201).json({phrase:{id:r.lastInsertRowid,phrase:phrase.trim(),message:message.trim(),contactId:cid,enabled:!!enabled},note:'Phrase matching is user-triggered only; SilentSOS does not listen in the background or record audio.'});
}
function resolvePhrase(req,res) {
 const phrase=String(req.body?.phrase||'').trim().toLocaleLowerCase();
 if(!phrase) throw new HttpError(400,'Enter a saved phrase to retrieve its action.');
 const rows=db.prepare('SELECT id,phrase,message,contact_id AS contactId FROM distress_phrases WHERE user_id=? AND enabled=1').all(req.user.id);
 const found=rows.find(r=>r.phrase.toLocaleLowerCase()===phrase);
 if(!found) return res.json({matched:false,note:'No exact saved phrase match. Use the visible SOS control if you need help.'});
 const contact=found.contactId?db.prepare('SELECT id,name,phone,relationship FROM contacts WHERE id=? AND user_id=?').get(found.contactId,req.user.id):null;
 res.json({matched:true,action:{message:found.message,contact},note:'Review the recipient and message before sharing. Location sharing requires a separate permission and confirmation.'});
}
module.exports={listPlans,savePlan,deletePlan,listJourneys,createJourney,updateJourney,listPhrases,savePhrase,resolvePhrase};
