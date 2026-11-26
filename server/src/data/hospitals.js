// Seed directory of hospitals used for "nearest facility" lookups and for
// the relevance-ranked hospital search (see utils/textSearch.js), which
// scores a hospital by 0.5 * specialty-tag relevance to the condition +
// 0.5 * proximity, rather than pure nearest-neighbor.
//
// IMPORTANT: This is a small, illustrative demo directory, not a live or
// authoritative government registry. Names, addresses, coordinates and
// specialty tags are approximate/best-effort. Every entry intentionally
// omits a hospital-specific phone number unless explicitly noted - the app
// always routes actual calls through India's verified national ambulance
// number (108), which is correct everywhere in the country, rather than
// guessing a local number that could be wrong. See README.md for details
// and how to extend this dataset with verified local numbers for a real
// deployment.

const hospitals = [
  // ---- Mangaluru (pilot city per the SilentSOS implementation plan) ----
  { name: 'Wenlock District Hospital', address: 'Hampankatta, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8698, lng: 74.8420, facility_type: 'Government', tags: 'trauma emergency general surgery poisoning bleeding icu' },
  { name: 'Lady Goschen Hospital', address: 'Hampankatta, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8692, lng: 74.8428, facility_type: 'Government', tags: 'maternity pediatric general emergency' },
  { name: 'KMC Hospital, Attavar', address: 'Nandigudda Road, Attavar, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8729, lng: 74.8492, facility_type: 'Private', tags: 'cardiac stroke trauma burns pediatric icu emergency asthma diabetic' },
  { name: 'KMC Hospital, Ambedkar Circle', address: 'Ambedkar Circle, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8745, lng: 74.8420, facility_type: 'Private', tags: 'cardiac trauma general surgery emergency icu' },
  { name: 'Father Muller Medical College Hospital', address: 'Father Muller Road, Kankanady, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8631, lng: 74.8494, facility_type: 'Private', tags: 'cardiac stroke trauma emergency general surgery icu burns' },
  { name: 'Yenepoya Specialty Hospital', address: 'KSR Road, Kodialbail, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8785, lng: 74.8434, facility_type: 'Private', tags: 'stroke cardiac poisoning burns emergency icu diabetic' },
  { name: 'A J Hospital & Research Centre', address: 'Kuntikana, NH 66, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8865, lng: 74.8558, facility_type: 'Private', tags: 'trauma general emergency diabetic asthma allergy icu' },
  { name: 'Highland Hospital', address: 'Falnir Road, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8757, lng: 74.8438, facility_type: 'Private', tags: 'general surgery trauma emergency' },
  { name: 'Indiana Hospital & Heart Institute', address: 'Kadri, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8891, lng: 74.8474, facility_type: 'Private', tags: 'cardiac heart emergency icu' },
  { name: 'Unity Hospital', address: 'Kadri, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8897, lng: 74.8465, facility_type: 'Private', tags: 'general trauma emergency bleeding fracture' },
  { name: 'Primary Health Centre, Ullal', address: 'Main Road, Ullal, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8074, lng: 74.8607, facility_type: 'Government', tags: 'general emergency' },
  { name: 'Community Health Centre, Surathkal', address: 'NH 66, Surathkal, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 13.0106, lng: 74.7936, facility_type: 'Government', tags: 'general emergency trauma' },

  // ---- Other major Indian cities (flagship public hospitals) ----
  { name: 'All India Institute of Medical Sciences (AIIMS) Delhi', address: 'Ansari Nagar, New Delhi', city: 'Delhi', state: 'Delhi', lat: 28.5672, lng: 77.2100, facility_type: 'Government', tags: 'cardiac stroke trauma emergency general surgery icu burns poisoning pediatric' },
  { name: 'Victoria Hospital, Bengaluru', address: 'Fort Road, Bengaluru', city: 'Bengaluru', state: 'Karnataka', lat: 12.9611, lng: 77.5773, facility_type: 'Government', tags: 'trauma emergency general surgery icu bleeding poisoning' },
  { name: 'Seth G S Medical College & KEM Hospital', address: 'Acharya Donde Marg, Parel, Mumbai', city: 'Mumbai', state: 'Maharashtra', lat: 19.0006, lng: 72.8414, facility_type: 'Government', tags: 'cardiac stroke trauma emergency general surgery icu burns' },
  { name: 'Rajiv Gandhi Government General Hospital', address: 'Park Town, Chennai', city: 'Chennai', state: 'Tamil Nadu', lat: 13.0878, lng: 80.2785, facility_type: 'Government', tags: 'trauma emergency general surgery icu cardiac stroke' },
  { name: 'SSKM Hospital (IPGMER)', address: '244 AJC Bose Road, Kolkata', city: 'Kolkata', state: 'West Bengal', lat: 22.5390, lng: 88.3426, facility_type: 'Government', tags: 'cardiac trauma emergency general surgery icu' },
  { name: 'Osmania General Hospital', address: 'Afzal Gunj, Hyderabad', city: 'Hyderabad', state: 'Telangana', lat: 17.3753, lng: 78.4744, facility_type: 'Government', tags: 'trauma emergency general surgery icu poisoning' },
  { name: 'Sassoon General Hospital', address: 'Near Pune Railway Station, Pune', city: 'Pune', state: 'Maharashtra', lat: 18.5308, lng: 73.8654, facility_type: 'Government', tags: 'trauma emergency general surgery icu' },
  { name: 'Civil Hospital Ahmedabad', address: 'Asarwa, Ahmedabad', city: 'Ahmedabad', state: 'Gujarat', lat: 23.0455, lng: 72.6023, facility_type: 'Government', tags: 'trauma emergency general surgery icu burns' },
  { name: 'Sawai Man Singh (SMS) Hospital', address: 'JLN Marg, Jaipur', city: 'Jaipur', state: 'Rajasthan', lat: 26.9082, lng: 75.8079, facility_type: 'Government', tags: 'trauma emergency general surgery icu cardiac' },
  { name: 'King George\u2019s Medical University Hospital', address: 'Chowk, Lucknow', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8709, lng: 80.9146, facility_type: 'Government', tags: 'trauma emergency general surgery icu stroke' },
  { name: 'Post Graduate Institute of Medical Education & Research (PGIMER)', address: 'Sector 12, Chandigarh', city: 'Chandigarh', state: 'Chandigarh', lat: 30.7642, lng: 76.7746, facility_type: 'Government', tags: 'cardiac stroke trauma emergency general surgery icu burns pediatric' },
  { name: 'Government Medical College Hospital', address: 'Kottayam Road, Thiruvananthapuram', city: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5188, lng: 76.9427, facility_type: 'Government', tags: 'trauma emergency general surgery icu' },
  { name: 'Ernakulam General Hospital', address: 'Hospital Road, Kochi', city: 'Kochi', state: 'Kerala', lat: 9.9770, lng: 76.2830, facility_type: 'Government', tags: 'general emergency trauma' },
  { name: 'Hamidia Hospital', address: 'Royal Market, Bhopal', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2646, lng: 77.4023, facility_type: 'Government', tags: 'trauma emergency general surgery icu poisoning' },
  { name: 'Patna Medical College Hospital (PMCH)', address: 'Ashok Rajpath, Patna', city: 'Patna', state: 'Bihar', lat: 25.6191, lng: 85.1445, facility_type: 'Government', tags: 'trauma emergency general surgery icu' },
  { name: 'Gauhati Medical College & Hospital', address: 'Bhangagarh, Guwahati', city: 'Guwahati', state: 'Assam', lat: 26.1516, lng: 91.7664, facility_type: 'Government', tags: 'trauma emergency general surgery icu' },
  { name: 'Government Medical College Hospital, Nagpur', address: 'Hanuman Nagar, Nagpur', city: 'Nagpur', state: 'Maharashtra', lat: 21.1394, lng: 79.0873, facility_type: 'Government', tags: 'trauma emergency general surgery icu' },
  { name: 'New Civil Hospital Surat', address: 'Majura Gate, Surat', city: 'Surat', state: 'Gujarat', lat: 21.1811, lng: 72.8306, facility_type: 'Government', tags: 'trauma emergency general surgery icu burns' },
  { name: 'Coimbatore Medical College Hospital', address: 'Trichy Road, Coimbatore', city: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0022, lng: 76.9711, facility_type: 'Government', tags: 'trauma emergency general surgery icu' },
  { name: 'King George Hospital', address: 'Maharani Peta, Visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.7050, lng: 83.3016, facility_type: 'Government', tags: 'trauma emergency general surgery icu' },
];

module.exports = hospitals;
