/**
 * Indian Pincode Database
 *
 * This file contains pincode ranges and mappings for major Maharashtra cities
 * to enable real-time validation of delivery addresses
 */

export interface PincodeData {
  pincode: string;
  city: string;
  district: string;
  state: string;
  area?: string;
}

// Maharashtra pincode data
export const MAHARASHTRA_PINCODES: PincodeData[] = [
  // Mumbai (400xxx)
  { pincode: "400001", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Fort" },
  { pincode: "400002", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Kalbadevi" },
  { pincode: "400003", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Masjid Bunder" },
  { pincode: "400004", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Girgaon" },
  { pincode: "400005", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Colaba" },
  { pincode: "400011", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Jacob Circle" },
  { pincode: "400012", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Parel" },
  { pincode: "400013", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Delisle Road" },
  { pincode: "400014", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Dadar" },
  { pincode: "400016", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Mahim" },
  { pincode: "400018", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Worli" },
  { pincode: "400019", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Dharavi" },
  { pincode: "400020", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Churchgate" },
  { pincode: "400021", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Nariman Point" },
  { pincode: "400022", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Sion" },
  { pincode: "400024", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Kurla" },
  { pincode: "400025", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Prabhadevi" },
  { pincode: "400026", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Marine Lines" },
  { pincode: "400028", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Dadar" },
  { pincode: "400030", city: "Mumbai", district: "Mumbai City", state: "Maharashtra", area: "Worli Sea Face" },
  { pincode: "400050", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Bandra" },
  { pincode: "400051", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Bandra West" },
  { pincode: "400052", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Bandra East" },
  { pincode: "400053", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Santacruz West" },
  { pincode: "400054", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Santacruz East" },
  { pincode: "400055", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Ville Parle West" },
  { pincode: "400056", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Ville Parle East" },
  { pincode: "400057", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Vile Parle" },
  { pincode: "400058", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Andheri West" },
  { pincode: "400059", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Goregaon" },
  { pincode: "400060", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Juhu" },
  { pincode: "400061", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Andheri West" },
  { pincode: "400062", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Goregaon West" },
  { pincode: "400063", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Goregaon East" },
  { pincode: "400064", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Malad West" },
  { pincode: "400065", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Goregaon" },
  { pincode: "400066", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Borivali West" },
  { pincode: "400067", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Kandivali West" },
  { pincode: "400068", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Dahisar" },
  { pincode: "400069", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Andheri East" },
  { pincode: "400070", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Kurla West" },
  { pincode: "400071", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Chembur" },
  { pincode: "400072", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Andheri East" },
  { pincode: "400074", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Ghatkopar West" },
  { pincode: "400075", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Nehru Nagar" },
  { pincode: "400076", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Powai" },
  { pincode: "400077", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Ghatkopar East" },
  { pincode: "400078", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Bhandup" },
  { pincode: "400079", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Chembur" },
  { pincode: "400080", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Mulund" },
  { pincode: "400081", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Mulund West" },
  { pincode: "400082", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Mulund East" },
  { pincode: "400083", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Vikhroli" },
  { pincode: "400084", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Kanjurmarg" },
  { pincode: "400085", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Vikhroli West" },
  { pincode: "400086", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Deonar" },
  { pincode: "400087", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Vidyavihar" },
  { pincode: "400088", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Bhandup West" },
  { pincode: "400089", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Chembur" },
  { pincode: "400090", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Santacruz" },
  { pincode: "400091", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Borivali East" },
  { pincode: "400092", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Borivali" },
  { pincode: "400093", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Andheri" },
  { pincode: "400094", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Dahisar East" },
  { pincode: "400095", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Malad East" },
  { pincode: "400096", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Kandivali East" },
  { pincode: "400097", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Malad" },
  { pincode: "400098", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Andheri" },
  { pincode: "400099", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Andheri" },
  { pincode: "400101", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Kandivali" },
  { pincode: "400102", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Dahisar" },
  { pincode: "400103", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Borivali" },
  { pincode: "400104", city: "Mumbai", district: "Mumbai Suburban", state: "Maharashtra", area: "Goregaon" },

  // Nagpur (440xxx)
  { pincode: "440001", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Civil Lines" },
  { pincode: "440002", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Sitabuldi" },
  { pincode: "440003", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Dhantoli" },
  { pincode: "440004", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Mahal" },
  { pincode: "440008", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Ramdaspeth" },
  { pincode: "440009", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Dharampeth" },
  { pincode: "440010", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "East Nagpur" },
  { pincode: "440012", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Hanuman Nagar" },
  { pincode: "440013", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Narendra Nagar" },
  { pincode: "440015", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Trimurti Nagar" },
  { pincode: "440016", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Itwari" },
  { pincode: "440017", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Gandhibagh" },
  { pincode: "440018", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Bajaj Nagar" },
  { pincode: "440022", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Shankar Nagar" },
  { pincode: "440024", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Wardha Road" },
  { pincode: "440025", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Wadi" },
  { pincode: "440027", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Nandanwan" },
  { pincode: "440030", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "MIDC" },
  { pincode: "440032", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Hudkeshwar" },
  { pincode: "440033", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Koradi" },
  { pincode: "440034", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Kalmeshwar" },
  { pincode: "440035", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Pardi" },
  { pincode: "440036", city: "Nagpur", district: "Nagpur", state: "Maharashtra", area: "Neri" },

  // Pune (411xxx)
  { pincode: "411001", city: "Pune", district: "Pune", state: "Maharashtra", area: "Shivajinagar" },
  { pincode: "411002", city: "Pune", district: "Pune", state: "Maharashtra", area: "Sadashiv Peth" },
  { pincode: "411003", city: "Pune", district: "Pune", state: "Maharashtra", area: "Narayan Peth" },
  { pincode: "411004", city: "Pune", district: "Pune", state: "Maharashtra", area: "Deccan Gymkhana" },
  { pincode: "411005", city: "Pune", district: "Pune", state: "Maharashtra", area: "Ganesh Peth" },
  { pincode: "411006", city: "Pune", district: "Pune", state: "Maharashtra", area: "Budhwar Peth" },
  { pincode: "411007", city: "Pune", district: "Pune", state: "Maharashtra", area: "Aundh" },
  { pincode: "411008", city: "Pune", district: "Pune", state: "Maharashtra", area: "Shivaji Nagar" },
  { pincode: "411009", city: "Pune", district: "Pune", state: "Maharashtra", area: "Karve Nagar" },
  { pincode: "411011", city: "Pune", district: "Pune", state: "Maharashtra", area: "Kasba Peth" },
  { pincode: "411012", city: "Pune", district: "Pune", state: "Maharashtra", area: "Rasta Peth" },
  { pincode: "411013", city: "Pune", district: "Pune", state: "Maharashtra", area: "Wadgaon Sheri" },
  { pincode: "411014", city: "Pune", district: "Pune", state: "Maharashtra", area: "Kalyani Nagar" },
  { pincode: "411015", city: "Pune", district: "Pune", state: "Maharashtra", area: "Yerawada" },
  { pincode: "411016", city: "Pune", district: "Pune", state: "Maharashtra", area: "Lohegaon" },
  { pincode: "411017", city: "Pune", district: "Pune", state: "Maharashtra", area: "Viman Nagar" },
  { pincode: "411018", city: "Pune", district: "Pune", state: "Maharashtra", area: "Ghorpadi" },
  { pincode: "411019", city: "Pune", district: "Pune", state: "Maharashtra", area: "Koregaon Park" },
  { pincode: "411020", city: "Pune", district: "Pune", state: "Maharashtra", area: "Hadapsar" },
  { pincode: "411021", city: "Pune", district: "Pune", state: "Maharashtra", area: "Kharadi" },
  { pincode: "411022", city: "Pune", district: "Pune", state: "Maharashtra", area: "Salisbury Park" },
  { pincode: "411023", city: "Pune", district: "Pune", state: "Maharashtra", area: "Swargate" },
  { pincode: "411024", city: "Pune", district: "Pune", state: "Maharashtra", area: "Katraj" },
  { pincode: "411025", city: "Pune", district: "Pune", state: "Maharashtra", area: "Bibwewadi" },
  { pincode: "411027", city: "Pune", district: "Pune", state: "Maharashtra", area: "Dhankawadi" },
  { pincode: "411028", city: "Pune", district: "Pune", state: "Maharashtra", area: "Mundhwa" },
  { pincode: "411029", city: "Pune", district: "Pune", state: "Maharashtra", area: "Kondhwa" },
  { pincode: "411030", city: "Pune", district: "Pune", state: "Maharashtra", area: "Parvati" },
  { pincode: "411031", city: "Pune", district: "Pune", state: "Maharashtra", area: "Erandwane" },
  { pincode: "411033", city: "Pune", district: "Pune", state: "Maharashtra", area: "Kothrud" },
  { pincode: "411037", city: "Pune", district: "Pune", state: "Maharashtra", area: "Warje" },
  { pincode: "411038", city: "Pune", district: "Pune", state: "Maharashtra", area: "Bavdhan" },
  { pincode: "411040", city: "Pune", district: "Pune", state: "Maharashtra", area: "Shivane" },
  { pincode: "411041", city: "Pune", district: "Pune", state: "Maharashtra", area: "Dhanori" },
  { pincode: "411043", city: "Pune", district: "Pune", state: "Maharashtra", area: "Pashan" },
  { pincode: "411044", city: "Pune", district: "Pune", state: "Maharashtra", area: "Aundh" },
  { pincode: "411045", city: "Pune", district: "Pune", state: "Maharashtra", area: "Baner" },
  { pincode: "411046", city: "Pune", district: "Pune", state: "Maharashtra", area: "Sus" },
  { pincode: "411047", city: "Pune", district: "Pune", state: "Maharashtra", area: "Vishal Nagar" },
  { pincode: "411048", city: "Pune", district: "Pune", state: "Maharashtra", area: "Wakad" },
  { pincode: "411051", city: "Pune", district: "Pune", state: "Maharashtra", area: "Shukrawar Peth" },
  { pincode: "411052", city: "Pune", district: "Pune", state: "Maharashtra", area: "NIBM" },
  { pincode: "411057", city: "Pune", district: "Pune", state: "Maharashtra", area: "Pimpri" },
  { pincode: "411058", city: "Pune", district: "Pune", state: "Maharashtra", area: "Chinchwad" },
  { pincode: "411061", city: "Pune", district: "Pune", state: "Maharashtra", area: "Hinjewadi" },

  // Nashik (422xxx)
  { pincode: "422001", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Nashik Road" },
  { pincode: "422002", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Panchavati" },
  { pincode: "422003", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Trimbak Road" },
  { pincode: "422004", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Canada Corner" },
  { pincode: "422005", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Savarkar Nagar" },
  { pincode: "422006", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Satpur" },
  { pincode: "422007", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Indira Nagar" },
  { pincode: "422008", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Mahatma Nagar" },
  { pincode: "422009", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Sharanpur" },
  { pincode: "422010", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "MIDC" },
  { pincode: "422011", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Pathardi Phata" },
  { pincode: "422012", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "Ambad" },
  { pincode: "422013", city: "Nashik", district: "Nashik", state: "Maharashtra", area: "College Road" },

  // Amravati (444xxx)
  { pincode: "444601", city: "Amravati", district: "Amravati", state: "Maharashtra", area: "Central Amravati" },
  { pincode: "444602", city: "Amravati", district: "Amravati", state: "Maharashtra", area: "Rajapeth" },
  { pincode: "444603", city: "Amravati", district: "Amravati", state: "Maharashtra", area: "Shivaji Nagar" },
  { pincode: "444604", city: "Amravati", district: "Amravati", state: "Maharashtra", area: "Camp" },
  { pincode: "444605", city: "Amravati", district: "Amravati", state: "Maharashtra", area: "Badnera Road" },
  { pincode: "444606", city: "Amravati", district: "Amravati", state: "Maharashtra", area: "MIDC" },
  { pincode: "444607", city: "Amravati", district: "Amravati", state: "Maharashtra", area: "Ruikar Colony" },

  // Aurangabad (431xxx)
  { pincode: "431001", city: "Aurangabad", district: "Aurangabad", state: "Maharashtra", area: "Central Aurangabad" },
  { pincode: "431002", city: "Aurangabad", district: "Aurangabad", state: "Maharashtra", area: "Cantonment" },
  { pincode: "431003", city: "Aurangabad", district: "Aurangabad", state: "Maharashtra", area: "Osmanpura" },
  { pincode: "431004", city: "Aurangabad", district: "Aurangabad", state: "Maharashtra", area: "Cidco" },
  { pincode: "431005", city: "Aurangabad", district: "Aurangabad", state: "Maharashtra", area: "Chikalthana" },
  { pincode: "431006", city: "Aurangabad", district: "Aurangabad", state: "Maharashtra", area: "MIDC" },
];

// Create a map for fast lookup
export const PINCODE_MAP = new Map<string, PincodeData>();
MAHARASHTRA_PINCODES.forEach(p => {
  PINCODE_MAP.set(p.pincode, p);
});

// Get cities for a state
export function getCitiesForState(state: string): string[] {
  const cities = new Set<string>();
  MAHARASHTRA_PINCODES
    .filter(p => p.state === state)
    .forEach(p => cities.add(p.city));
  return Array.from(cities).sort();
}

// Get pincodes for a city
export function getPincodesForCity(city: string): PincodeData[] {
  return MAHARASHTRA_PINCODES.filter(
    p => p.city.toLowerCase() === city.toLowerCase()
  );
}

// Validate pincode belongs to city
export function validatePincodeForCity(pincode: string, city: string): boolean {
  const data = PINCODE_MAP.get(pincode);
  if (!data) return false;
  return data.city.toLowerCase() === city.toLowerCase();
}

// Get city from pincode
export function getCityFromPincode(pincode: string): string | null {
  const data = PINCODE_MAP.get(pincode);
  return data ? data.city : null;
}

// Check if pincode exists
export function isValidPincode(pincode: string): boolean {
  return PINCODE_MAP.has(pincode);
}
