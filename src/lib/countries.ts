export type SubRegion = "South Asia" | "Southeast Asia" | "East Asia" | "Central Asia" | "West Asia";
export type DiasporaLevel = "high" | "medium" | "low" | "none";
export type PracticeLevel = "yes" | "limited" | "no";

export interface CountryData {
  country: string;
  slug: string;
  sub_region: SubRegion;
  capital: string;
  major_cities: string[];
  primary_languages: string[];
  approximate_population: number;
  private_mental_health_practice: PracticeLevel;
  diaspora_significance: DiasporaLevel;
  flag: string;
  description: string;
}

export const COUNTRIES: CountryData[] = [
  // ── SOUTH ASIA ──────────────────────────────────────────────────────
  {
    country: "Nepal", slug: "nepal", sub_region: "South Asia",
    capital: "Kathmandu", major_cities: ["Kathmandu", "Pokhara", "Lalitpur", "Biratnagar", "Bharatpur"],
    primary_languages: ["Nepali", "Maithili", "Bhojpuri"],
    approximate_population: 30000000, private_mental_health_practice: "limited", diaspora_significance: "high",
    flag: "🇳🇵",
    description: "Nepal's mental health sector is growing rapidly, with private practice concentrated in Kathmandu valley. Nepali-speaking therapists also serve large diaspora communities in the UK, Australia, and the Gulf states.",
  },
  {
    country: "India", slug: "india", sub_region: "South Asia",
    capital: "New Delhi", major_cities: ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune"],
    primary_languages: ["Hindi", "English", "Bengali", "Tamil", "Telugu", "Marathi"],
    approximate_population: 1420000000, private_mental_health_practice: "yes", diaspora_significance: "high",
    flag: "🇮🇳",
    description: "India has the largest private mental health sector in South Asia, with urban centres like Bangalore, Mumbai, and Delhi hosting thousands of licensed psychologists. The Indian diaspora is one of the largest globally, with significant communities across the UK, US, Canada, and Australia.",
  },
  {
    country: "Pakistan", slug: "pakistan", sub_region: "South Asia",
    capital: "Islamabad", major_cities: ["Karachi", "Lahore", "Faisalabad", "Rawalpindi", "Islamabad"],
    primary_languages: ["Urdu", "Punjabi", "Sindhi", "Pashto"],
    approximate_population: 231000000, private_mental_health_practice: "yes", diaspora_significance: "high",
    flag: "🇵🇰",
    description: "Pakistan has a growing private mental health sector in major cities. The Pakistani diaspora in the UK is among the largest South Asian communities, driving high demand for Urdu and Punjabi-speaking therapists abroad.",
  },
  {
    country: "Bangladesh", slug: "bangladesh", sub_region: "South Asia",
    capital: "Dhaka", major_cities: ["Dhaka", "Chittagong", "Khulna", "Rajshahi", "Sylhet"],
    primary_languages: ["Bengali", "English", "Sylheti"],
    approximate_population: 170000000, private_mental_health_practice: "limited", diaspora_significance: "high",
    flag: "🇧🇩",
    description: "Bangladesh's mental health services are expanding, with private practice emerging in Dhaka. The Bangladeshi-Sylheti diaspora in the UK (particularly in London and Birmingham) has strong demand for culturally matched therapy.",
  },
  {
    country: "Sri Lanka", slug: "sri-lanka", sub_region: "South Asia",
    capital: "Sri Jayawardenepura Kotte", major_cities: ["Colombo", "Kandy", "Galle", "Jaffna", "Trincomalee"],
    primary_languages: ["Sinhala", "Tamil", "English"],
    approximate_population: 22000000, private_mental_health_practice: "limited", diaspora_significance: "high",
    flag: "🇱🇰",
    description: "Sri Lanka has a developing private therapy sector, primarily in Colombo. The Sri Lankan Tamil diaspora in the UK, Canada, and Australia actively seeks Tamil and Sinhala-speaking mental health professionals.",
  },
  {
    country: "Afghanistan", slug: "afghanistan", sub_region: "South Asia",
    capital: "Kabul", major_cities: ["Kabul", "Kandahar", "Herat", "Mazar-i-Sharif", "Jalalabad"],
    primary_languages: ["Dari", "Pashto", "Uzbek"],
    approximate_population: 42000000, private_mental_health_practice: "limited", diaspora_significance: "medium",
    flag: "🇦🇫",
    description: "Mental health services in Afghanistan face significant challenges. However, Afghan diaspora communities globally have considerable unmet need for Dari and Pashto-speaking therapists with cultural understanding of displacement and trauma.",
  },
  {
    country: "Bhutan", slug: "bhutan", sub_region: "South Asia",
    capital: "Thimphu", major_cities: ["Thimphu", "Phuntsholing", "Paro", "Punakha", "Wangdue Phodrang"],
    primary_languages: ["Dzongkha", "Nepali", "Sharchop"],
    approximate_population: 780000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇧🇹",
    description: "Bhutan prioritises Gross National Happiness, yet formal mental health infrastructure remains limited. Private practice is nascent but growing in Thimphu.",
  },
  {
    country: "Maldives", slug: "maldives", sub_region: "South Asia",
    capital: "Malé", major_cities: ["Malé", "Addu City", "Fuvahmulah", "Kulhudhuffushi", "Thinadhoo"],
    primary_languages: ["Dhivehi", "English", "Arabic"],
    approximate_population: 520000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇲🇻",
    description: "The Maldives has limited mental health infrastructure. Online therapy in Dhivehi and English is increasingly sought by islanders and expatriate workers.",
  },

  // ── SOUTHEAST ASIA ─────────────────────────────────────────────────
  {
    country: "Philippines", slug: "philippines", sub_region: "Southeast Asia",
    capital: "Manila", major_cities: ["Manila", "Quezon City", "Davao", "Cebu City", "Caloocan"],
    primary_languages: ["Filipino", "English", "Cebuano"],
    approximate_population: 113000000, private_mental_health_practice: "yes", diaspora_significance: "high",
    flag: "🇵🇭",
    description: "The Philippines has a well-established private psychology sector and English-language therapy is widely available. Filipino nurses, caregivers, and professionals form one of the largest diaspora communities globally, driving strong demand for Filipino-speaking therapists internationally.",
  },
  {
    country: "Indonesia", slug: "indonesia", sub_region: "Southeast Asia",
    capital: "Jakarta", major_cities: ["Jakarta", "Surabaya", "Bandung", "Bekasi", "Medan"],
    primary_languages: ["Indonesian", "Javanese", "Sundanese"],
    approximate_population: 275000000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇮🇩",
    description: "Indonesia's private mental health sector is growing rapidly, particularly in Jakarta, Surabaya, and Bali. Online therapy in Bahasa Indonesia has expanded significantly since 2020.",
  },
  {
    country: "Vietnam", slug: "vietnam", sub_region: "Southeast Asia",
    capital: "Hanoi", major_cities: ["Ho Chi Minh City", "Hanoi", "Da Nang", "Hai Phong", "Can Tho"],
    primary_languages: ["Vietnamese", "English", "Khmer"],
    approximate_population: 97000000, private_mental_health_practice: "limited", diaspora_significance: "high",
    flag: "🇻🇳",
    description: "Private mental health practice is emerging in Vietnam's major cities. The Vietnamese diaspora in the US, Australia, France, and Canada has significant demand for Vietnamese-speaking therapists.",
  },
  {
    country: "Thailand", slug: "thailand", sub_region: "Southeast Asia",
    capital: "Bangkok", major_cities: ["Bangkok", "Chiang Mai", "Nonthaburi", "Nakhon Ratchasima", "Phuket"],
    primary_languages: ["Thai", "Lao", "Malay"],
    approximate_population: 70000000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇹🇭",
    description: "Thailand has a well-developed private mental health sector in Bangkok, with English-language therapy widely available. International expat communities and Thai diaspora both seek culturally informed care.",
  },
  {
    country: "Malaysia", slug: "malaysia", sub_region: "Southeast Asia",
    capital: "Kuala Lumpur", major_cities: ["Kuala Lumpur", "George Town", "Johor Bahru", "Ipoh", "Shah Alam"],
    primary_languages: ["Malay", "English", "Mandarin", "Tamil"],
    approximate_population: 33000000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇲🇾",
    description: "Malaysia's diverse population — Malay, Chinese, Indian, and indigenous communities — creates demand for multilingual, culturally sensitive therapy. Private practice is well-established in Kuala Lumpur and Penang.",
  },
  {
    country: "Singapore", slug: "singapore", sub_region: "Southeast Asia",
    capital: "Singapore", major_cities: ["Singapore"],
    primary_languages: ["English", "Mandarin", "Malay", "Tamil"],
    approximate_population: 5900000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇸🇬",
    description: "Singapore has the most developed mental health infrastructure in Southeast Asia, with a strong private sector and high English proficiency. It also serves as a regional hub for expat professionals seeking therapy.",
  },
  {
    country: "Myanmar", slug: "myanmar", sub_region: "Southeast Asia",
    capital: "Naypyidaw", major_cities: ["Yangon", "Mandalay", "Naypyidaw", "Mawlamyine", "Bago"],
    primary_languages: ["Burmese", "Shan", "Karen"],
    approximate_population: 54000000, private_mental_health_practice: "limited", diaspora_significance: "medium",
    flag: "🇲🇲",
    description: "Mental health services in Myanmar face systemic challenges. The Myanmar diaspora, particularly in Thailand, the US, and Australia, has significant need for Burmese-speaking therapists.",
  },
  {
    country: "Cambodia", slug: "cambodia", sub_region: "Southeast Asia",
    capital: "Phnom Penh", major_cities: ["Phnom Penh", "Siem Reap", "Battambang", "Sihanoukville", "Kampong Cham"],
    primary_languages: ["Khmer", "French", "English"],
    approximate_population: 17000000, private_mental_health_practice: "limited", diaspora_significance: "medium",
    flag: "🇰🇭",
    description: "Cambodia's mental health sector is developing, with significant trauma-informed care needs. The Cambodian diaspora in the US, France, and Australia seeks Khmer-speaking therapists.",
  },
  {
    country: "Laos", slug: "laos", sub_region: "Southeast Asia",
    capital: "Vientiane", major_cities: ["Vientiane", "Savannakhet", "Pakse", "Luang Prabang", "Thakhek"],
    primary_languages: ["Lao", "French", "English"],
    approximate_population: 7400000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇱🇦",
    description: "Mental health services in Laos are limited but expanding. Online therapy options are growing for Lao-speaking communities at home and abroad.",
  },
  {
    country: "Brunei", slug: "brunei", sub_region: "Southeast Asia",
    capital: "Bandar Seri Begawan", major_cities: ["Bandar Seri Begawan", "Kuala Belait", "Seria", "Tutong"],
    primary_languages: ["Malay", "English", "Chinese"],
    approximate_population: 450000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇧🇳",
    description: "Brunei has a small but growing mental health sector. English and Malay-language therapy is available in the capital.",
  },
  {
    country: "Timor-Leste", slug: "timor-leste", sub_region: "Southeast Asia",
    capital: "Dili", major_cities: ["Dili", "Baucau", "Maliana", "Suai", "Ermera"],
    primary_languages: ["Tetum", "Portuguese", "Indonesian"],
    approximate_population: 1340000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇹🇱",
    description: "Timor-Leste has very limited mental health infrastructure. Online therapy in Tetum, Portuguese, and Indonesian is increasingly accessible.",
  },

  // ── EAST ASIA ──────────────────────────────────────────────────────
  {
    country: "China", slug: "china", sub_region: "East Asia",
    capital: "Beijing", major_cities: ["Shanghai", "Beijing", "Guangzhou", "Shenzhen", "Chongqing", "Chengdu"],
    primary_languages: ["Mandarin", "Cantonese", "Wu"],
    approximate_population: 1410000000, private_mental_health_practice: "yes", diaspora_significance: "high",
    flag: "🇨🇳",
    description: "China has a large and rapidly expanding private mental health sector. The Chinese diaspora — Mandarin and Cantonese speakers — is one of the largest globally, with significant communities in the UK, US, Australia, and Canada seeking culturally matched therapists.",
  },
  {
    country: "Hong Kong", slug: "hong-kong", sub_region: "East Asia",
    capital: "Hong Kong", major_cities: ["Central", "Kowloon", "Causeway Bay", "Tsim Sha Tsui", "Sha Tin"],
    primary_languages: ["Cantonese", "English", "Mandarin"],
    approximate_population: 7500000, private_mental_health_practice: "yes", diaspora_significance: "high",
    flag: "🇭🇰",
    description: "Hong Kong has a well-developed private mental health sector serving both local residents and a large international community. Cantonese and English-speaking therapists are in strong demand, and the Hong Kong diaspora across Canada, the UK, and Australia actively seeks culturally matched care.",
  },
  {
    country: "Japan", slug: "japan", sub_region: "East Asia",
    capital: "Tokyo", major_cities: ["Tokyo", "Osaka", "Yokohama", "Nagoya", "Sapporo"],
    primary_languages: ["Japanese", "Ryukyuan", "Korean"],
    approximate_population: 124000000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇯🇵",
    description: "Japan has a sophisticated mental health sector, though cultural barriers to seeking help persist. Japanese-speaking therapists are sought by diaspora communities across North America, Europe, and Australia.",
  },
  {
    country: "South Korea", slug: "south-korea", sub_region: "East Asia",
    capital: "Seoul", major_cities: ["Seoul", "Busan", "Incheon", "Daegu", "Daejeon"],
    primary_languages: ["Korean", "English", "Chinese"],
    approximate_population: 51700000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇰🇷",
    description: "South Korea has a well-developed private mental health sector in Seoul and major cities. Korean-speaking therapists are sought by growing Korean communities in the US, Canada, UK, and Australia.",
  },
  {
    country: "Taiwan", slug: "taiwan", sub_region: "East Asia",
    capital: "Taipei", major_cities: ["Taipei", "New Taipei", "Taichung", "Tainan", "Kaohsiung"],
    primary_languages: ["Mandarin", "Taiwanese Hokkien", "Hakka"],
    approximate_population: 23600000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇹🇼",
    description: "Taiwan has a progressive mental health culture with good private sector coverage. Taiwanese Mandarin-speaking therapists serve both local and diaspora clients.",
  },
  {
    country: "Mongolia", slug: "mongolia", sub_region: "East Asia",
    capital: "Ulaanbaatar", major_cities: ["Ulaanbaatar", "Erdenet", "Darkhan", "Choibalsan", "Mörön"],
    primary_languages: ["Mongolian", "Russian", "Kazakh"],
    approximate_population: 3400000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇲🇳",
    description: "Mongolia's mental health sector is developing, with private practice concentrated in Ulaanbaatar. Online therapy options are expanding access for remote communities.",
  },
  {
    country: "North Korea", slug: "north-korea", sub_region: "East Asia",
    capital: "Pyongyang", major_cities: ["Pyongyang", "Hamhung", "Chongjin", "Nampo", "Wonsan"],
    primary_languages: ["Korean", "Chinese", "Russian"],
    approximate_population: 26000000, private_mental_health_practice: "no", diaspora_significance: "low",
    flag: "🇰🇵",
    description: "Private mental health practice does not exist in North Korea. North Korean defectors and diaspora communities in South Korea and abroad have significant trauma-related mental health needs.",
  },

  // ── CENTRAL ASIA ───────────────────────────────────────────────────
  {
    country: "Kazakhstan", slug: "kazakhstan", sub_region: "Central Asia",
    capital: "Astana", major_cities: ["Almaty", "Astana", "Shymkent", "Karaganda", "Aktobe"],
    primary_languages: ["Kazakh", "Russian", "Uzbek"],
    approximate_population: 19000000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇰🇿",
    description: "Kazakhstan has a growing private mental health sector in Almaty and Astana. Russian and Kazakh-speaking therapists serve both local and regional diaspora communities.",
  },
  {
    country: "Uzbekistan", slug: "uzbekistan", sub_region: "Central Asia",
    capital: "Tashkent", major_cities: ["Tashkent", "Namangan", "Samarkand", "Andijan", "Nukus"],
    primary_languages: ["Uzbek", "Russian", "Tajik"],
    approximate_population: 35000000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇺🇿",
    description: "Uzbekistan's mental health sector is developing. Online therapy in Uzbek and Russian is growing in accessibility.",
  },
  {
    country: "Kyrgyzstan", slug: "kyrgyzstan", sub_region: "Central Asia",
    capital: "Bishkek", major_cities: ["Bishkek", "Osh", "Jalal-Abad", "Karakol", "Tokmok"],
    primary_languages: ["Kyrgyz", "Russian", "Uzbek"],
    approximate_population: 6700000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇰🇬",
    description: "Private mental health practice is limited but growing in Bishkek. Russian-speaking therapy is the most accessible option currently.",
  },
  {
    country: "Tajikistan", slug: "tajikistan", sub_region: "Central Asia",
    capital: "Dushanbe", major_cities: ["Dushanbe", "Khujand", "Kulob", "Qurghonteppa", "Istaravshan"],
    primary_languages: ["Tajik", "Russian", "Uzbek"],
    approximate_population: 10000000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇹🇯",
    description: "Mental health services in Tajikistan are limited. Online therapy in Tajik and Russian is an important access route for many.",
  },
  {
    country: "Turkmenistan", slug: "turkmenistan", sub_region: "Central Asia",
    capital: "Ashgabat", major_cities: ["Ashgabat", "Türkmenabat", "Daşoguz", "Mary", "Balkanabat"],
    primary_languages: ["Turkmen", "Russian", "Uzbek"],
    approximate_population: 6100000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇹🇲",
    description: "Mental health infrastructure in Turkmenistan is limited. Online therapy represents the primary access route for private mental health support.",
  },

  // ── WEST ASIA ──────────────────────────────────────────────────────
  {
    country: "Turkey", slug: "turkey", sub_region: "West Asia",
    capital: "Ankara", major_cities: ["Istanbul", "Ankara", "Izmir", "Bursa", "Antalya"],
    primary_languages: ["Turkish", "Kurdish", "Arabic"],
    approximate_population: 85000000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇹🇷",
    description: "Turkey has a well-established private mental health sector, particularly in Istanbul and Ankara. Turkish-speaking therapists serve large diaspora communities in Germany, the Netherlands, and the UK.",
  },
  {
    country: "Iran", slug: "iran", sub_region: "West Asia",
    capital: "Tehran", major_cities: ["Tehran", "Mashhad", "Isfahan", "Karaj", "Shiraz"],
    primary_languages: ["Persian", "Azerbaijani", "Kurdish"],
    approximate_population: 87000000, private_mental_health_practice: "yes", diaspora_significance: "high",
    flag: "🇮🇷",
    description: "Iran has a large and developed private mental health sector. The Iranian diaspora — particularly in the US, UK, Canada, and Sweden — has high demand for Farsi-speaking therapists who understand cultural and migration context.",
  },
  {
    country: "Israel", slug: "israel", sub_region: "West Asia",
    capital: "Jerusalem", major_cities: ["Jerusalem", "Tel Aviv", "Haifa", "Rishon LeZion", "Petah Tikva"],
    primary_languages: ["Hebrew", "Arabic", "Russian"],
    approximate_population: 9500000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇮🇱",
    description: "Israel has a highly developed mental health sector with multilingual services in Hebrew, Arabic, Russian, and English. Israeli-Arab and Arab-Israeli therapists serve communities across the Middle East and diaspora.",
  },
  {
    country: "Saudi Arabia", slug: "saudi-arabia", sub_region: "West Asia",
    capital: "Riyadh", major_cities: ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam"],
    primary_languages: ["Arabic", "English", "Urdu"],
    approximate_population: 35000000, private_mental_health_practice: "yes", diaspora_significance: "low",
    flag: "🇸🇦",
    description: "Saudi Arabia's private mental health sector has grown significantly. Arabic-speaking therapists serve both Saudi nationals and the large South Asian expat workforce in the Kingdom.",
  },
  {
    country: "United Arab Emirates", slug: "uae", sub_region: "West Asia",
    capital: "Abu Dhabi", major_cities: ["Dubai", "Abu Dhabi", "Sharjah", "Al Ain", "Ajman"],
    primary_languages: ["Arabic", "English", "Urdu", "Hindi"],
    approximate_population: 9900000, private_mental_health_practice: "yes", diaspora_significance: "low",
    flag: "🇦🇪",
    description: "The UAE has a diverse, internationally-oriented private mental health sector. Dubai and Abu Dhabi host therapists who work in Arabic, English, Urdu, Hindi, and other languages serving the large expat population.",
  },
  {
    country: "Qatar", slug: "qatar", sub_region: "West Asia",
    capital: "Doha", major_cities: ["Doha", "Al Rayyan", "Al Wakrah", "Al Khor", "Dukhan"],
    primary_languages: ["Arabic", "English", "Urdu"],
    approximate_population: 2900000, private_mental_health_practice: "yes", diaspora_significance: "low",
    flag: "🇶🇦",
    description: "Qatar's private mental health sector serves a large expat population alongside Qatari nationals. English, Arabic, and Urdu-speaking therapists are in demand.",
  },
  {
    country: "Kuwait", slug: "kuwait", sub_region: "West Asia",
    capital: "Kuwait City", major_cities: ["Kuwait City", "Al Ahmadi", "Hawalli", "As Salimiyah", "Sabah as Salim"],
    primary_languages: ["Arabic", "English", "Urdu"],
    approximate_population: 4300000, private_mental_health_practice: "yes", diaspora_significance: "low",
    flag: "🇰🇼",
    description: "Kuwait's mental health sector is developing, with private clinics in Kuwait City offering Arabic and English-language services.",
  },
  {
    country: "Bahrain", slug: "bahrain", sub_region: "West Asia",
    capital: "Manama", major_cities: ["Manama", "Riffa", "Muharraq", "Hamad Town", "Isa Town"],
    primary_languages: ["Arabic", "English", "Urdu"],
    approximate_population: 1500000, private_mental_health_practice: "yes", diaspora_significance: "low",
    flag: "🇧🇭",
    description: "Bahrain has a growing private mental health sector serving both nationals and the significant South Asian expat workforce.",
  },
  {
    country: "Oman", slug: "oman", sub_region: "West Asia",
    capital: "Muscat", major_cities: ["Muscat", "Seeb", "Salalah", "Bawshar", "Sohar"],
    primary_languages: ["Arabic", "English", "Baluchi"],
    approximate_population: 4600000, private_mental_health_practice: "yes", diaspora_significance: "low",
    flag: "🇴🇲",
    description: "Oman's private mental health sector is growing in Muscat. Arabic and English-speaking therapists serve Omani nationals and the expat community.",
  },
  {
    country: "Jordan", slug: "jordan", sub_region: "West Asia",
    capital: "Amman", major_cities: ["Amman", "Zarqa", "Irbid", "Russeifa", "Aqaba"],
    primary_languages: ["Arabic", "English", "Circassian"],
    approximate_population: 10300000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇯🇴",
    description: "Jordan hosts a mix of local and refugee populations with significant mental health needs. Arabic-speaking private practice is growing in Amman.",
  },
  {
    country: "Lebanon", slug: "lebanon", sub_region: "West Asia",
    capital: "Beirut", major_cities: ["Beirut", "Tripoli", "Sidon", "Tyre", "Nabatieh"],
    primary_languages: ["Arabic", "French", "English"],
    approximate_population: 5400000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇱🇧",
    description: "Lebanon has one of the most developed mental health sectors in the Arab world, with Beirut home to numerous private practitioners. The Lebanese diaspora in the Americas, Australia, and West Africa seeks Arabic and French-speaking therapists.",
  },
  {
    country: "Syria", slug: "syria", sub_region: "West Asia",
    capital: "Damascus", major_cities: ["Damascus", "Aleppo", "Homs", "Latakia", "Hama"],
    primary_languages: ["Arabic", "Kurdish", "Armenian"],
    approximate_population: 21000000, private_mental_health_practice: "limited", diaspora_significance: "medium",
    flag: "🇸🇾",
    description: "Syria's mental health infrastructure has been severely impacted by conflict. Syrian diaspora communities in Europe, Turkey, and North America have significant trauma-related mental health needs.",
  },
  {
    country: "Iraq", slug: "iraq", sub_region: "West Asia",
    capital: "Baghdad", major_cities: ["Baghdad", "Basra", "Mosul", "Erbil", "Najaf"],
    primary_languages: ["Arabic", "Kurdish", "Turkmen"],
    approximate_population: 41000000, private_mental_health_practice: "limited", diaspora_significance: "medium",
    flag: "🇮🇶",
    description: "Iraq's private mental health sector is slowly recovering. Arabic and Kurdish-speaking therapists serve both in-country clients and a significant global diaspora.",
  },
  {
    country: "Yemen", slug: "yemen", sub_region: "West Asia",
    capital: "Sana'a", major_cities: ["Sana'a", "Aden", "Taiz", "Hodeidah", "Ibb"],
    primary_languages: ["Arabic", "Somali", "English"],
    approximate_population: 33000000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇾🇪",
    description: "Yemen faces a humanitarian crisis affecting mental health services. Online Arabic-speaking therapy is an important lifeline for Yemenis at home and in diaspora.",
  },
  {
    country: "Palestine", slug: "palestine", sub_region: "West Asia",
    capital: "Ramallah", major_cities: ["Gaza City", "Hebron", "Nablus", "Ramallah", "Jenin"],
    primary_languages: ["Arabic", "Hebrew", "English"],
    approximate_population: 5200000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇵🇸",
    description: "Palestinians have significant collective and individual mental health needs shaped by conflict and displacement. Trauma-informed Arabic-speaking therapists serve both local and diaspora communities.",
  },
  {
    country: "Armenia", slug: "armenia", sub_region: "West Asia",
    capital: "Yerevan", major_cities: ["Yerevan", "Gyumri", "Vanadzor", "Vagharshapat", "Abovyan"],
    primary_languages: ["Armenian", "Russian", "Kurdish"],
    approximate_population: 2970000, private_mental_health_practice: "limited", diaspora_significance: "medium",
    flag: "🇦🇲",
    description: "Armenia has a developing private mental health sector. The Armenian diaspora in France, the US, Russia, and Lebanon seeks Armenian-speaking therapists with cultural understanding.",
  },
  {
    country: "Azerbaijan", slug: "azerbaijan", sub_region: "West Asia",
    capital: "Baku", major_cities: ["Baku", "Ganja", "Sumqayit", "Mingachevir", "Nakhchivan"],
    primary_languages: ["Azerbaijani", "Russian", "Armenian"],
    approximate_population: 10100000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇦🇿",
    description: "Azerbaijan's private mental health sector is growing in Baku. Azerbaijani and Russian-speaking therapists serve both local and diaspora clients.",
  },
  {
    country: "Georgia", slug: "georgia", sub_region: "West Asia",
    capital: "Tbilisi", major_cities: ["Tbilisi", "Kutaisi", "Batumi", "Rustavi", "Gori"],
    primary_languages: ["Georgian", "Russian", "Armenian"],
    approximate_population: 3700000, private_mental_health_practice: "limited", diaspora_significance: "low",
    flag: "🇬🇪",
    description: "Georgia's mental health sector is developing, with private practice growing in Tbilisi. Georgian and Russian-speaking therapists serve local and diaspora communities.",
  },
  {
    country: "Cyprus", slug: "cyprus", sub_region: "West Asia",
    capital: "Nicosia", major_cities: ["Nicosia", "Limassol", "Larnaca", "Paphos", "Famagusta"],
    primary_languages: ["Greek", "Turkish", "English"],
    approximate_population: 1200000, private_mental_health_practice: "yes", diaspora_significance: "medium",
    flag: "🇨🇾",
    description: "Cyprus has a well-developed private mental health sector with English, Greek, and Turkish-language services. It serves both its diverse population and regional diaspora communities.",
  },
];

export const COUNTRY_BY_SLUG = Object.fromEntries(COUNTRIES.map(c => [c.slug, c]));
export const COUNTRIES_BY_REGION = COUNTRIES.reduce((acc, c) => {
  if (!acc[c.sub_region]) acc[c.sub_region] = [];
  acc[c.sub_region].push(c);
  return acc;
}, {} as Record<SubRegion, CountryData[]>);

export const SUB_REGIONS: SubRegion[] = ["South Asia", "Southeast Asia", "East Asia", "Central Asia", "West Asia"];
