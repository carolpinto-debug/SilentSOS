// Seed directory of police stations used for "nearest facility" lookups.
// Same caveat as hospitals.js: this is an illustrative demo directory.
// The app's actual "Call Police" action always dials India's national
// police number (100) / unified emergency number (112), which works
// anywhere in the country, rather than a possibly-outdated local line.

const policeStations = [
  // ---- Mangaluru (pilot city) ----
  { name: 'Mangaluru City Police Commissionerate', address: 'Lalbagh, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8735, lng: 74.8447 },
  { name: 'Kadri Police Station', address: 'Kadri, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8886, lng: 74.8462 },
  { name: 'Kavoor Police Station', address: 'Kavoor, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.9262, lng: 74.8582 },
  { name: 'Bunder Police Station', address: 'Bunder, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8590, lng: 74.8305 },
  { name: 'Kankanady Police Station', address: 'Kankanady, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8635, lng: 74.8500 },
  { name: 'Panambur Police Station', address: 'Panambur, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.9290, lng: 74.8220 },
  { name: 'Surathkal Police Station', address: 'NH 66, Surathkal, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 13.0110, lng: 74.7945 },
  { name: 'Ullal Police Station', address: 'Ullal, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8070, lng: 74.8610 },
  { name: 'Barke Police Station', address: 'Barke, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.9010, lng: 74.8350 },
  { name: 'Mangaluru Rural Police Station', address: 'Konaje, Mangaluru', city: 'Mangaluru', state: 'Karnataka', lat: 12.8180, lng: 74.9260 },

  // ---- Other major Indian cities ----
  { name: 'Delhi Police Headquarters', address: 'ITO, New Delhi', city: 'Delhi', state: 'Delhi', lat: 28.6285, lng: 77.2412 },
  { name: 'Bengaluru City Police Commissionerate', address: 'Infantry Road, Bengaluru', city: 'Bengaluru', state: 'Karnataka', lat: 12.9819, lng: 77.5988 },
  { name: 'Mumbai Police Commissionerate', address: 'Crawford Market, Mumbai', city: 'Mumbai', state: 'Maharashtra', lat: 18.9470, lng: 72.8330 },
  { name: 'Chennai City Police Commissionerate', address: 'Vepery, Chennai', city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata Police Headquarters (Lalbazar)', address: 'Lalbazar Street, Kolkata', city: 'Kolkata', state: 'West Bengal', lat: 22.5697, lng: 88.3520 },
  { name: 'Hyderabad City Police Commissionerate', address: 'Basheer Bagh, Hyderabad', city: 'Hyderabad', state: 'Telangana', lat: 17.4013, lng: 78.4744 },
  { name: 'Pune City Police Commissionerate', address: 'Vishrambaug Wada, Pune', city: 'Pune', state: 'Maharashtra', lat: 18.5158, lng: 73.8567 },
  { name: 'Ahmedabad City Police Commissionerate', address: 'Shahibaug, Ahmedabad', city: 'Ahmedabad', state: 'Gujarat', lat: 23.0396, lng: 72.5919 },
  { name: 'Jaipur Police Commissionerate', address: 'Lal Kothi, Jaipur', city: 'Jaipur', state: 'Rajasthan', lat: 26.8992, lng: 75.8054 },
  { name: 'Lucknow Police Commissionerate', address: 'Hazratganj, Lucknow', city: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8500, lng: 80.9463 },
  { name: 'Chandigarh Police Headquarters', address: 'Sector 9, Chandigarh', city: 'Chandigarh', state: 'Chandigarh', lat: 30.7417, lng: 76.7828 },
  { name: 'Thiruvananthapuram City Police', address: 'Museum Road, Thiruvananthapuram', city: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5074, lng: 76.9550 },
  { name: 'Kochi City Police Commissionerate', address: 'Marine Drive, Kochi', city: 'Kochi', state: 'Kerala', lat: 9.9720, lng: 76.2810 },
  { name: 'Bhopal Police Commissionerate', address: 'Jehangirabad, Bhopal', city: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2470, lng: 77.4180 },
  { name: 'Patna Police Headquarters', address: 'Sadar, Patna', city: 'Patna', state: 'Bihar', lat: 25.6100, lng: 85.1414 },
  { name: 'Guwahati City Police Commissionerate', address: 'Panbazar, Guwahati', city: 'Guwahati', state: 'Assam', lat: 26.1875, lng: 91.7458 },
  { name: 'Nagpur Police Commissionerate', address: 'Civil Lines, Nagpur', city: 'Nagpur', state: 'Maharashtra', lat: 21.1541, lng: 79.0843 },
  { name: 'Surat Police Commissionerate', address: 'Athwalines, Surat', city: 'Surat', state: 'Gujarat', lat: 21.1780, lng: 72.7900 },
  { name: 'Coimbatore City Police Commissionerate', address: 'Race Course, Coimbatore', city: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0018, lng: 76.9628 },
  { name: 'Visakhapatnam City Police Commissionerate', address: 'Dwaraka Nagar, Visakhapatnam', city: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.7231, lng: 83.3013 },
];

module.exports = policeStations;
