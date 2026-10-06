export interface NeighbourhoodData {
  name: string;
  slug: string;
  city: string;
  citySlug: string;
  country: string;
  countrySlug: string;
  description: string;
  context: string; // 1-2 sentences for SEO body
}

// High-value hyperlocal neighbourhoods for major Asian cities
// Focused on areas with known therapist concentration or high search demand
const NEIGHBOURHOODS: NeighbourhoodData[] = [
  // Nepal — Kathmandu Valley
  { name: "Chabahil", slug: "chabahil", city: "Kathmandu", citySlug: "kathmandu", country: "Nepal", countrySlug: "nepal", description: "A mid-ring neighbourhood in east Kathmandu with growing private clinic presence.", context: "Chabahil sits between Boudhanath and Naxal, making it accessible from much of the eastern valley. Several private psychology practices have opened here in recent years." },
  { name: "Maharajgunj", slug: "maharajgunj", city: "Kathmandu", citySlug: "kathmandu", country: "Nepal", countrySlug: "nepal", description: "Home to several hospitals and private clinics in north Kathmandu.", context: "Maharajgunj houses Tribhuvan University Teaching Hospital and a cluster of private medical facilities. Psychologists and psychiatrists are more concentrated here than in most of Kathmandu." },
  { name: "Lazimpat", slug: "lazimpat", city: "Kathmandu", citySlug: "kathmandu", country: "Nepal", countrySlug: "nepal", description: "Diplomatic zone with private wellness clinics serving Kathmandu's professional community.", context: "Lazimpat's proximity to embassies and international organisations means a higher-than-average concentration of English-speaking therapists serving expats and Nepali professionals alike." },
  { name: "Naxal", slug: "naxal", city: "Kathmandu", citySlug: "kathmandu", country: "Nepal", countrySlug: "nepal", description: "Upscale residential area in central-north Kathmandu with private therapy clinics.", context: "Naxal is one of Kathmandu's quieter, more established residential areas. Private counselling and psychological services are clustered along the main road and surrounding lanes." },
  { name: "Pulchowk", slug: "pulchowk", city: "Lalitpur", citySlug: "lalitpur", country: "Nepal", countrySlug: "nepal", description: "Central Lalitpur neighbourhood with access to therapy services near Patan.", context: "Pulchowk anchors much of Lalitpur's professional activity. Several mental health practitioners operate here, serving clients from across the Patan area." },
  { name: "Kupandole", slug: "kupandole", city: "Lalitpur", citySlug: "lalitpur", country: "Nepal", countrySlug: "nepal", description: "Quiet residential Lalitpur neighbourhood near Pulchowk with a small but growing private therapy presence.", context: "Kupandole sits just south of Pulchowk, within easy reach of Patan Durbar Square and central Lalitpur. A handful of private psychologists and counsellors operate from clinics in the area, serving both Lalitpur residents and clients from Kathmandu across the river." },

  // India — Bangalore
  { name: "Indiranagar", slug: "indiranagar", city: "Bangalore", citySlug: "bangalore", country: "India", countrySlug: "india", description: "One of Bangalore's most sought-after neighbourhoods for private therapy, with high therapist density.", context: "Indiranagar's concentration of working professionals and expats has made it a hub for private psychology practices. Independent therapists and multi-practitioner clinics are common here." },
  { name: "Koramangala", slug: "koramangala", city: "Bangalore", citySlug: "bangalore", country: "India", countrySlug: "india", description: "Startup-dense Bangalore neighbourhood with growing demand for burnout and anxiety therapy.", context: "Koramangala houses thousands of tech workers and startup founders. Therapists here frequently work with burnout, performance anxiety, and relationship stress specific to that environment." },
  { name: "HSR Layout", slug: "hsr-layout", city: "Bangalore", citySlug: "bangalore", country: "India", countrySlug: "india", description: "South Bangalore residential hub with a cluster of private therapy clinics.", context: "HSR Layout has grown rapidly as a residential area for Bangalore's tech workforce. Private psychological services have expanded to meet demand from this population." },
  { name: "Whitefield", slug: "whitefield", city: "Bangalore", citySlug: "bangalore", country: "India", countrySlug: "india", description: "East Bangalore IT corridor with mental health professionals serving the tech community.", context: "Whitefield is home to major IT parks and large residential complexes. Mental health professionals here often specialise in work-related stress, relationships, and adjustment difficulties." },

  // India — Mumbai
  { name: "Bandra West", slug: "bandra-west", city: "Mumbai", citySlug: "mumbai", country: "India", countrySlug: "india", description: "Mumbai's most prominent neighbourhood for private therapy, with high therapist concentration.", context: "Bandra West has the densest concentration of private psychologists and therapists in Mumbai. Many of the city's most established practitioners operate here." },
  { name: "Andheri", slug: "andheri", city: "Mumbai", citySlug: "mumbai", country: "India", countrySlug: "india", description: "Large western Mumbai suburb with accessible private psychology services.", context: "Andheri's size and transport links make it one of the most accessible areas for therapy in Mumbai. Both independent practitioners and multi-disciplinary clinics are found throughout." },
  { name: "Powai", slug: "powai", city: "Mumbai", citySlug: "mumbai", country: "India", countrySlug: "india", description: "Planned IT and residential enclave in eastern Mumbai with growing mental health services.", context: "Powai's IIT campus influence and large working professional population have driven demand for private therapy. Several psychologists operate from wellness centres in the area." },
  { name: "Juhu", slug: "juhu", city: "Mumbai", citySlug: "mumbai", country: "India", countrySlug: "india", description: "Affluent coastal neighbourhood with premium private therapy practices.", context: "Juhu has a long-established private healthcare culture. Therapists here often serve Mumbai's entertainment industry professionals and high-net-worth individuals." },

  // India — Delhi / NCR
  { name: "Vasant Vihar", slug: "vasant-vihar", city: "Delhi", citySlug: "delhi", country: "India", countrySlug: "india", description: "South Delhi diplomatic enclave with premium private psychology clinics.", context: "Vasant Vihar's proximity to embassies and South Delhi's professional class makes it a high-demand area for private therapy. Several senior psychologists are based here." },
  { name: "Hauz Khas", slug: "hauz-khas", city: "Delhi", citySlug: "delhi", country: "India", countrySlug: "india", description: "South Delhi creative and professional hub with a cluster of therapists and counsellors.", context: "Hauz Khas and the surrounding area (Green Park, Safdarjung) has become a hub for private mental health practitioners in south Delhi." },
  { name: "Lajpat Nagar", slug: "lajpat-nagar", city: "Delhi", citySlug: "delhi", country: "India", countrySlug: "india", description: "Central south Delhi with accessible private counselling and psychology services.", context: "Lajpat Nagar is well-connected and houses a range of private healthcare providers including psychologists and therapists serving diverse Delhi communities." },
  { name: "Noida", slug: "noida", city: "Delhi", citySlug: "delhi", country: "India", countrySlug: "india", description: "Major NCR satellite city east of Delhi with a fast-growing private therapy and counselling scene.", context: "Noida's large IT and corporate workforce, along with its sprawling residential sectors, has driven strong demand for private mental health services. Clinics here increasingly serve clients from across Delhi NCR via both in-person and online sessions." },
  { name: "Anand Vihar", slug: "anand-vihar", city: "Delhi", citySlug: "delhi", country: "India", countrySlug: "india", description: "East Delhi transit hub with accessible private counselling near the Noida and Ghaziabad border.", context: "Anand Vihar's major transit interchange makes it a convenient, central option for clients commuting from east Delhi, Noida, and Ghaziabad. Private counselling and psychology practices here serve a broad, transit-connected client base." },

  // India — Chennai
  { name: "T. Nagar", slug: "t-nagar", city: "Chennai", citySlug: "chennai", country: "India", countrySlug: "india", description: "Central Chennai commercial hub with accessible private mental health services.", context: "T. Nagar's central location and commercial density make it a practical choice for clients across Chennai. Several psychology practices and counselling centres operate here." },
  { name: "Anna Nagar", slug: "anna-nagar", city: "Chennai", citySlug: "chennai", country: "India", countrySlug: "india", description: "Residential north-west Chennai with established private therapy practices.", context: "Anna Nagar is one of Chennai's largest planned residential areas. Private psychologists and counsellors here serve a broad professional and family clientele." },

  // Philippines — Metro Manila
  { name: "BGC", slug: "bgc", city: "Manila", citySlug: "manila", country: "Philippines", countrySlug: "philippines", description: "Bonifacio Global City — the most concentrated area for private therapy in Metro Manila.", context: "BGC hosts Manila's highest density of private psychology clinics and wellness centres, serving the city's corporate and expat populations." },
  { name: "Makati", slug: "makati", city: "Manila", citySlug: "manila", country: "Philippines", countrySlug: "philippines", description: "Metro Manila's financial district with established private mental health services.", context: "Makati's corporate environment drives significant demand for therapy around work stress, relationships, and burnout. Private practitioners and clinics are concentrated in the CBD and surrounding areas." },
  { name: "Quezon City", slug: "quezon-city", city: "Manila", citySlug: "manila", country: "Philippines", countrySlug: "philippines", description: "Metro Manila's most populous city, with accessible community and private therapy options.", context: "Quezon City's university presence and large residential population mean a diverse range of mental health services, from hospital-based to independent private practice." },

  // Singapore
  { name: "Orchard", slug: "orchard", city: "Singapore", citySlug: "singapore", country: "Singapore", countrySlug: "singapore", description: "Singapore's central shopping and wellness corridor with high density of private therapy clinics.", context: "Orchard Road and the surrounding area hosts many of Singapore's most established private psychology and counselling practices, conveniently located for clients across the island." },
  { name: "Holland Village", slug: "holland-village", city: "Singapore", citySlug: "singapore", country: "Singapore", countrySlug: "singapore", description: "Expat-friendly central Singapore neighbourhood with accessible private therapy services.", context: "Holland Village's large expat community has supported a cluster of English-speaking private therapists experienced with cross-cultural and adjustment issues." },
  { name: "Novena", slug: "novena", city: "Singapore", citySlug: "singapore", country: "Singapore", countrySlug: "singapore", description: "Singapore's medical hub with integrated psychiatric and psychological services.", context: "Novena's concentration of hospitals and specialist medical centres makes it the main hub for formal psychiatric and psychological services, including private practices affiliated with medical groups." },

  // Pakistan — Lahore
  { name: "Gulberg", slug: "gulberg", city: "Lahore", citySlug: "lahore", country: "Pakistan", countrySlug: "pakistan", description: "Lahore's professional hub with the highest concentration of private therapists in the city.", context: "Gulberg's commercial and residential mix hosts many of Lahore's private psychology and counselling practices. Several senior psychiatrists and psychologists maintain clinics here." },
  { name: "DHA Lahore", slug: "dha-lahore", city: "Lahore", citySlug: "lahore", country: "Pakistan", countrySlug: "pakistan", description: "Defence Housing Authority — upscale Lahore township with private wellness and therapy services.", context: "DHA Lahore's affluent professional community has supported growth in private mental health services. Therapy clinics and individual practitioners are established throughout the phases." },

  // Bangladesh — Dhaka
  { name: "Gulshan", slug: "gulshan", city: "Dhaka", citySlug: "dhaka", country: "Bangladesh", countrySlug: "bangladesh", description: "Dhaka's diplomatic and corporate enclave with the highest private therapy concentration.", context: "Gulshan hosts most of Dhaka's private psychology practices, serving the city's NGO workers, corporate professionals, and diplomatic community." },
  { name: "Dhanmondi", slug: "dhanmondi", city: "Dhaka", citySlug: "dhaka", country: "Bangladesh", countrySlug: "bangladesh", description: "Central Dhaka residential and commercial hub with accessible private counselling services.", context: "Dhanmondi's central location and established residential character make it home to several private psychologists and counsellors serving Dhaka's middle-class professional community." },

  // Sri Lanka — Colombo
  { name: "Colombo 3", slug: "colombo-3", city: "Colombo", citySlug: "colombo", country: "Sri Lanka", countrySlug: "sri-lanka", description: "Kollupitiya — Colombo's central residential and commercial district with private therapy clinics.", context: "Colombo 3 (Kollupitiya) is a central hub for private healthcare in Colombo. Several psychologists and counsellors are based in the area, accessible from across the city." },
  { name: "Colombo 7", slug: "colombo-7", city: "Colombo", citySlug: "colombo", country: "Sri Lanka", countrySlug: "sri-lanka", description: "Cinnamon Gardens — Colombo's most affluent area with premium private mental health services.", context: "Colombo 7's Cinnamon Gardens neighbourhood hosts some of the city's most established private psychology and psychiatry practices, alongside leading private hospitals." },
];

export const NEIGHBOURHOOD_BY_SLUG: Record<string, NeighbourhoodData> = Object.fromEntries(
  NEIGHBOURHOODS.map(n => [`${n.countrySlug}::${n.citySlug}::${n.slug}`, n])
);

// Get all neighbourhoods for a given country+city
export function getNeighbourhoods(countrySlug: string, citySlug: string): NeighbourhoodData[] {
  return NEIGHBOURHOODS.filter(n => n.countrySlug === countrySlug && n.citySlug === citySlug);
}

export function getAllNeighbourhoodParams() {
  return NEIGHBOURHOODS.map(n => ({
    slug: n.countrySlug,
    city: n.citySlug,
    neighbourhood: n.slug,
  }));
}
