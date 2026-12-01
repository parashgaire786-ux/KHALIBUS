import type {
  ComplianceRequirement,
  DevelopmentPhaseSpec,
  FuelPowerType,
  LocalizedText,
  PaymentProviderSpec,
  PlatformFeatureGroup,
  ReturnTripStage,
  VehicleCategorySpec,
} from '../types/domain';

export const FUEL_TYPE_LABELS: Record<FuelPowerType, LocalizedText> = {
  petrol: { en: 'Petrol', ne: 'पेट्रोल' },
  diesel: { en: 'Diesel', ne: 'डिजेल' },
  ev: { en: 'Electric (EV)', ne: 'विद्युतीय (EV)' },
  hybrid: { en: 'Hybrid', ne: 'हाइब्रिड' },
  other: { en: 'Other (Eligible)', ne: 'अन्य (योग्य)' },
};

export const NEPAL_CORRIDORS: readonly string[] = [
  'Butwal',
  'Kathmandu',
  'Pokhara',
  'Chitwan (Bharatpur)',
  'Biratnagar',
  'Birgunj',
  'Dharan',
  'Nepalgunj',
  'Hetauda',
  'Dhangadhi',
  'Itahari',
  'Bhairahawa',
  'Janakpur',
  'Dang (Ghorahi)',
  'Tulsipur',
  'Birtamode',
  'Damak',
  'Lahan',
  'Tansen (Palpa)',
  'Baglung',
  'Damauli',
  'Mugling',
  'Narayanghat',
  'Malekhu',
  'Surkhet (Birendranagar)',
  'Mahendranagar',
  'Bardaghat',
  'Banepa',
  'Dhulikhel',
  'Sindhuli',
  'Lalitpur',
  'Bhaktapur',
];

export const VEHICLE_CATEGORIES_RFP: VehicleCategorySpec[] = [
  {
    id: 'car',
    name: { en: 'Car', ne: 'कार' },
    maxTypicalSeats: '1–4 passenger seats',
    fuelTypes: ['petrol', 'diesel', 'ev', 'hybrid'],
    legalNote: {
      en: 'Subject to private vs. passenger-use transport compliance verification before activation.',
      ne: 'सञ्चालन अघि निजी तथा यात्रु प्रयोग सम्बन्धी कानूनी स्वीकृति आवश्यक।',
    },
    brands: [
      { name: 'Toyota', sampleModels: ['Corolla', 'Yaris', 'Camry', 'RAV4'] },
      { name: 'Hyundai', sampleModels: ['i10', 'i20', 'Venue', 'Creta', 'Kona'] },
      { name: 'Suzuki', sampleModels: ['Swift', 'Baleno', 'Dzire', 'Fronx'] },
      { name: 'BYD', sampleModels: ['Dolphin', 'Atto 3', 'Seal', 'M6'] },
      { name: 'MG', sampleModels: ['Comet', 'ZS EV', 'Windsor', 'Hector'] },
      { name: 'Tata', sampleModels: ['Tiago', 'Tigor', 'Punch', 'Nexon'] },
    ],
  },
  {
    id: 'motorcycle',
    name: { en: 'Motorcycle', ne: 'मोटरसाइकल' },
    maxTypicalSeats: '1 pillion seat',
    fuelTypes: ['petrol', 'ev'],
    legalNote: {
      en: 'Requires helmet compliance, valid licence, and provincial two-wheeler sharing approval.',
      ne: 'हेल्मेट, वैध सवारी चालक अनुमतिपत्र र प्रादेशिक नियमको पालना आवश्यक।',
    },
    brands: [
      { name: 'Bajaj', sampleModels: ['Pulsar', 'Dominar', 'Platina', 'CT'] },
      { name: 'Honda', sampleModels: ['Shine', 'Unicorn'] },
      { name: 'Yamaha', sampleModels: ['FZ', 'R15', 'MT'] },
      { name: 'TVS', sampleModels: ['Apache', 'Raider'] },
      { name: 'Royal Enfield', sampleModels: ['Classic 350', 'Himalayan'] },
      { name: 'Hero / KTM / Yatri', sampleModels: ['Splendor', 'Duke 200', 'P1'] },
    ],
  },
  {
    id: 'scooter',
    name: { en: 'Scooter', ne: 'स्कुटर' },
    maxTypicalSeats: '1 pillion seat',
    fuelTypes: ['petrol', 'ev'],
    legalNote: {
      en: 'Ideal for short intra-city corridors where two-wheeler ride sharing is legally permitted.',
      ne: 'कानूनी रूपमा अनुमति प्राप्त सहरी मार्गका लागि उपयुक्त।',
    },
    brands: [
      { name: 'Honda', sampleModels: ['Dio', 'Grazia', 'Activa'] },
      { name: 'Yamaha', sampleModels: ['Ray ZR', 'Fascino'] },
      { name: 'TVS', sampleModels: ['Ntorq', 'Jupiter', 'iQube'] },
      { name: 'Suzuki', sampleModels: ['Access', 'Burgman'] },
      { name: 'NIU / Yadea / Ather', sampleModels: ['NQi', 'G5', '450X'] },
    ],
  },
  {
    id: 'jeep_suv',
    name: { en: 'Jeep / SUV', ne: 'जीप / एसयूभी' },
    maxTypicalSeats: '4–6 passenger seats',
    fuelTypes: ['petrol', 'diesel', 'ev', 'hybrid'],
    legalNote: {
      en: 'Built for Nepal highway and hill routes; seating strictly capped at legal permit capacity.',
      ne: 'पहाडी र राजमार्ग मार्गका लागि उपयुक्त; कानूनी सिट क्षमताभन्दा बढी बुकिङ निषेध।',
    },
    brands: [
      { name: 'Mahindra', sampleModels: ['Scorpio', 'Bolero', 'Thar', 'XUV300', 'XUV700'] },
      { name: 'Toyota', sampleModels: ['Fortuner', 'Hilux', 'RAV4'] },
      { name: 'Tata', sampleModels: ['Nexon', 'Harrier', 'Safari'] },
      { name: 'Hyundai', sampleModels: ['Creta', 'Tucson'] },
      { name: 'Suzuki / Jeep / Deepal', sampleModels: ['Brezza', 'Jimny', 'Compass', 'S07'] },
    ],
  },
  {
    id: 'van_hiace',
    name: { en: 'Van / Hiace', ne: 'भ्यान / हाइस' },
    maxTypicalSeats: '6–14 passenger seats',
    fuelTypes: ['petrol', 'diesel', 'ev'],
    legalNote: {
      en: 'Permitted commercial passenger vans and EV micro-vans with verified route permits.',
      ne: 'वैध रुट परमिट र बीमा भएका यात्रु भ्यानहरू मात्र सक्रिय गरिनेछ।',
    },
    brands: [
      { name: 'Toyota', sampleModels: ['Hiace'] },
      { name: 'Hyundai', sampleModels: ['Staria'] },
      { name: 'Suzuki', sampleModels: ['Eeco'] },
      { name: 'Foton / Maxus / Force', sampleModels: ['View CS2', 'V80', 'Traveller'] },
      { name: 'Kia / Nissan / Tata', sampleModels: ['Carnival', 'Urvan', 'Winger'] },
    ],
  },
  {
    id: 'small_passenger',
    name: { en: 'Small Passenger Vehicle', ne: 'साना यात्रु सवारी' },
    maxTypicalSeats: '3–7 passenger seats',
    fuelTypes: ['petrol', 'diesel', 'ev', 'other'],
    legalNote: {
      en: 'Micro-vans and compact passenger carriers licensed for regional inter-town routes.',
      ne: 'क्षेत्रीय यात्रु सेवाका लागि इजाजतपत्र प्राप्त साना सवारी साधन।',
    },
    brands: [
      { name: 'Suzuki', sampleModels: ['Omni', 'Eeco'] },
      { name: 'Tata', sampleModels: ['Magic', 'Venture'] },
      { name: 'Mahindra', sampleModels: ['Supro', 'Maxximo'] },
    ],
  },
  {
    id: 'small_pickup',
    name: { en: 'Small Pickup (Permitted)', ne: 'साना पिकअप (अनुमति प्राप्त)' },
    maxTypicalSeats: '1–4 cabin seats only',
    fuelTypes: ['diesel', 'petrol', 'ev'],
    legalNote: {
      en: 'Enabled strictly where passenger transport inside the legal cabin is permitted.',
      ne: 'केवल कानूनी रूपमा यात्रु बोक्न अनुमति प्राप्त केबिन सिटमा मात्र सीमित।',
    },
    brands: [
      { name: 'Mahindra', sampleModels: ['Bolero Pickup', 'Imperio'] },
      { name: 'Tata', sampleModels: ['Yodha', 'Xenon'] },
      { name: 'Isuzu / Toyota / Ford', sampleModels: ['D-Max', 'Hilux', 'Ranger'] },
    ],
  },
  {
    id: 'three_wheeler',
    name: { en: 'Three-Wheeler / Auto', ne: 'तीन पाङ्ग्रे / अटो' },
    maxTypicalSeats: '2–3 passenger seats',
    fuelTypes: ['petrol', 'other'],
    legalNote: {
      en: 'Local municipal route and passenger permit verification required per district.',
      ne: 'स्थानीय नगर तथा यातायात कार्यालयको अनुमति अनुसार मात्र सक्रिय।',
    },
    brands: [
      { name: 'Bajaj', sampleModels: ['RE Compact', 'Maxima Z'] },
      { name: 'TVS', sampleModels: ['King Deluxe'] },
      { name: 'Piaggio / Atul', sampleModels: ['Ape City', 'Gem Paxx'] },
    ],
  },
  {
    id: 'electric_three_wheeler',
    name: { en: 'Electric Three-Wheeler', ne: 'विद्युतीय तीन पाङ्ग्रे (सफारी/सिटी)' },
    maxTypicalSeats: '2–4 passenger seats',
    fuelTypes: ['ev'],
    legalNote: {
      en: 'Zero-emission city safaris and e-rickshaws subject to local route regulations.',
      ne: 'स्थानीय रुट नियम अन्तर्गत सञ्चालन हुने शून्य-प्रदूषण सिटी सफारी।',
    },
    brands: [
      { name: 'Mahindra', sampleModels: ['Treo'] },
      { name: 'Bajaj / Piaggio', sampleModels: ['RE E-Tec', 'Ape E-City'] },
      { name: 'Kinetic / Yatri / Atul', sampleModels: ['Safar', 'Elite'] },
    ],
  },
  {
    id: 'other_small',
    name: { en: 'Other Eligible Small Vehicles', ne: 'अन्य योग्य साना सवारी' },
    maxTypicalSeats: 'Admin-configured cap',
    fuelTypes: ['petrol', 'diesel', 'ev', 'hybrid', 'other'],
    legalNote: {
      en: 'Database-driven category configurable by Admin without requiring app updates.',
      ne: 'एप अपडेट नगरी एडमिन ड्यासबोर्डबाट थप्न वा परिमार्जन गर्न सकिने श्रेणी।',
    },
    brands: [
      { name: 'Admin-Managed', sampleModels: ['Dynamic Brand & Model Registry (Phase 3)'] },
    ],
  },
];

export const RETURN_TRIP_OUTBOUND_STEPS: ReturnTripStage[] = [
  {
    stepNumber: '01',
    title: {
      en: 'Driver Plans Personal Outbound Journey',
      ne: 'चालकले आफ्नो जाने यात्रा योजना बनाउँछन्',
    },
    description: {
      en: 'A vehicle owner drives from Butwal to Kathmandu for personal or business work with empty seats available.',
      ne: 'एक सवारी धनी निजी वा व्यापारिक कामका लागि बुटवलबाट काठमाडौँ खाली सिटसहित यात्रा गर्छन्।',
    },
    routeSegment: { en: 'Butwal → Kathmandu', ne: 'बुटवल → काठमाडौँ' },
  },
  {
    stepNumber: '02',
    title: {
      en: 'Driver Posts Planned Return Date & Empty Seats',
      ne: 'फर्कने मिति र खाली सिटको विवरण पोस्ट',
    },
    description: {
      en: 'Before or after arriving in Kathmandu, the driver publishes the planned return journey to Butwal with 3 open seats and approved contribution.',
      ne: 'काठमाडौँ पुगेपछि वा जानुअघि चालकले ३ खाली सिट र स्वीकृत शुल्कसहित बुटवल फर्कने यात्रा पोस्ट गर्छन्।',
    },
    routeSegment: { en: 'Return Leg Listed · 3 Seats', ne: 'फर्कने यात्रा सूचीबद्ध · ३ सिट' },
  },
  {
    stepNumber: '03',
    title: {
      en: 'Same-Direction Passengers Match Along Corridor',
      ne: 'सोही मार्गमा जाने यात्रुहरूसँग मिलान',
    },
    description: {
      en: 'Passengers travelling from Kathmandu toward Mugling, Narayanghat, or Butwal discover the return trip through route matching.',
      ne: 'काठमाडौँबाट मुग्लिन, नारायणगढ वा बुटवलतर्फ जाने यात्रुहरूले रुट म्याचिङबाट उक्त यात्रा फेला पार्छन्।',
    },
    routeSegment: { en: 'Kathmandu → Mugling → Butwal', ne: 'काठमाडौँ → मुग्लिन → बुटवल' },
  },
  {
    stepNumber: '04',
    title: {
      en: 'Seat Request, Approval & Shared Travel Cost',
      ne: 'सिट अनुरोध, स्वीकृति र यात्रा खर्च साझेदारी',
    },
    description: {
      en: 'Driver accepts compatible passenger requests within legal seating limits, turning empty return seats into offset travel costs.',
      ne: 'चालकले कानूनी सिट सीमाभित्र यात्रु अनुरोध स्वीकार गर्छन्, जसले खाली सिटलाई आम्दानीमा बदल्छ।',
    },
    routeSegment: { en: 'Kathmandu → Butwal Return', ne: 'काठमाडौँ → बुटवल फिर्ती' },
  },
];

export const RETURN_TRIP_RETURN_HIGHLIGHT: ReturnTripStage[] = [
  {
    stepNumber: '01',
    title: {
      en: 'Empty Return Problem Eliminated',
      ne: 'खाली फर्कनुपर्ने समस्याको समाधान',
    },
    description: {
      en: 'Instead of driving 260+ km back to Butwal with 3 empty seats, the driver shares the already-planned return route.',
      ne: 'बुटवल फर्कँदा २६०+ किमी खाली सिट लिएर हिँड्नुको सट्टा चालकले तय भइसकेको फिर्ती यात्रा साझा गर्छन्।',
    },
    routeSegment: { en: 'Prithvi & East-West Corridor', ne: 'पृथ्वी र पूर्व-पश्चिम राजमार्ग' },
  },
  {
    stepNumber: '02',
    title: {
      en: 'Segment & Waypoint Matching',
      ne: 'बीचको गन्तव्य र मार्ग मिलान',
    },
    description: {
      en: 'Passengers boarding at Kalanki or Thankot and alighting at Narayanghat or Butwal match directly with the driver route.',
      ne: 'कलंकी वा थानकोटबाट चढी नारायणगढ वा बुटवल ओर्लने यात्रुहरू चालकको रुटसँग मिल्छन्।',
    },
    routeSegment: { en: 'Pickup & Drop-off Alignment', ne: 'पिकअप र ड्रप-अफ मिलान' },
  },
  {
    stepNumber: '03',
    title: {
      en: 'Legal Seat Cap Enforcement',
      ne: 'कानूनी सिट संख्याको कडा पालना',
    },
    description: {
      en: 'The platform restricts posted seats to never exceed the vehicle registration permit capacity.',
      ne: 'प्रणालीले सवारी दर्ता प्रमाणपत्रमा तोकिएको सिट क्षमताभन्दा बढी सिट पोस्ट गर्न दिँदैन।',
    },
    routeSegment: { en: 'Verified Capacity Guardrail', ne: 'प्रमाणित सिट सीमा सुरक्षा' },
  },
  {
    stepNumber: '04',
    title: {
      en: 'Privacy-Protected Coordination',
      ne: 'गोपनीयता सुरक्षित संवाद प्रणाली',
    },
    description: {
      en: 'Approved passengers and drivers coordinate pickup points via in-app updates without exposing raw personal contact details prematurely.',
      ne: 'स्वीकृत यात्रु र चालकले व्यक्तिगत नम्बर असमय सार्वजनिक नगरी एपभित्रैबाट समन्वय गर्छन्।',
    },
    routeSegment: { en: 'In-App Trip Notifications', ne: 'एपभित्रको यात्रा सूचना' },
  },
];

export const PLATFORM_CAPABILITY_GROUPS: PlatformFeatureGroup[] = [
  {
    role: 'passenger',
    title: { en: 'Passenger Experience', ne: 'यात्रु अनुभव' },
    subtitle: {
      en: 'Fast route discovery, transparent vehicle details, and return-trip seat requests built for low-bandwidth Nepal networks.',
      ne: 'नेपालको कम ब्यान्डविथ नेटवर्कमा पनि छिटो चल्ने यात्रा खोजी, स्पष्ट सवारी विवरण र सिट अनुरोध सुविधा।',
    },
    platforms: 'Android · iOS · Responsive Web',
    capabilities: [
      {
        en: 'Mobile number registration with OTP verification and Nepali/English language switching',
        ne: 'मोबाइल नम्बर दर्ता, OTP प्रमाणीकरण र नेपाली/अंग्रेजी भाषा छनोट',
      },
      {
        en: 'Search journeys by origin, destination, travel date, passenger count, and vehicle category',
        ne: 'सुरु हुने स्थान, गन्तव्य, मिति, यात्रु संख्या र सवारी श्रेणी अनुसार यात्रा खोजी',
      },
      {
        en: 'Inspect vehicle brand, model, year, fuel type, available seats, and approved contribution',
        ne: 'सवारी ब्रान्ड, मोडेल, वर्ष, इन्धन प्रकार, खाली सिट र स्वीकृत शुल्क हेर्ने सुविधा',
      },
      {
        en: 'Request seats, track booking status, make approved payments, and rate completed trips',
        ne: 'सिट अनुरोध, बुकिङ अवस्था ट्र्याक, स्वीकृत भुक्तानी र यात्रा मूल्याङ्कन',
      },
      {
        en: 'Live trip sharing with emergency contacts, SOS reporting, and complaint submission',
        ne: 'आपत्कालीन सम्पर्कसँग लाइभ यात्रा साझेदारी, SOS रिपोर्टिङ र गुनासो दर्ता',
      },
    ],
  },
  {
    role: 'driver',
    title: { en: 'Driver & Vehicle Owner', ne: 'चालक र सवारी धनी' },
    subtitle: {
      en: 'Register verified small vehicles, publish outbound and return journeys, and manage passenger seat requests.',
      ne: 'प्रमाणित साना सवारी दर्ता, जाने र फर्कने यात्रा पोस्ट, र यात्रु सिट अनुरोध व्यवस्थापन।',
    },
    platforms: 'Android · iOS',
    capabilities: [
      {
        en: 'Register one or multiple vehicles using database-driven categories, brands, models, and fuel types',
        ne: 'डेटाबेस-आधारित श्रेणी, ब्रान्ड, मोडेल र इन्धन प्रकारसहित एक वा बढी सवारी दर्ता',
      },
      {
        en: 'Upload vehicle registration, driver licence, insurance, and required transport permits',
        ne: 'ब्लुबुक, चालक अनुमतिपत्र, बीमा र आवश्यक यातायात अनुमतिपत्र अपलोड',
      },
      {
        en: 'Post outbound and Return Trip journeys with departure date, time, seats, and route',
        ne: 'प्रस्थान मिति, समय, सिट र रुटसहित जाने तथा फर्कने यात्रा पोस्ट',
      },
      {
        en: 'Accept or reject booking requests while strictly enforcing legal passenger seat caps',
        ne: 'कानूनी सिट सीमाभित्र रही बुकिङ अनुरोध स्वीकार वा अस्वीकार गर्ने सुविधा',
      },
      {
        en: 'View trip history and approved settlement records where legally permitted',
        ne: 'कानूनी रूपमा अनुमति प्राप्त अवस्थामा यात्रा इतिहास र भुक्तानी विवरण हेर्ने सुविधा',
      },
    ],
  },
  {
    role: 'admin',
    title: { en: 'Web Admin Dashboard', ne: 'वेब एडमिन ड्यासबोर्ड' },
    subtitle: {
      en: 'Centralized governance for dynamic vehicle catalogs, document verification, regional legal controls, and audit logs.',
      ne: 'सवारी सूची, कागजात प्रमाणीकरण, प्रादेशिक कानूनी नियन्त्रण र अडिट लगका लागि केन्द्रीकृत प्रणाली।',
    },
    platforms: 'Web Admin Portal (React / Next.js)',
    capabilities: [
      {
        en: 'Add, edit, activate, or deactivate vehicle categories, brands, models, and fuel types without app updates',
        ne: 'एप अपडेट नगरी सवारी श्रेणी, ब्रान्ड, मोडेल र इन्धन प्रकार थप्ने वा सक्रिय/निष्क्रिय गर्ने',
      },
      {
        en: 'Review and verify driver identity, driving licence, vehicle registration, and insurance documents',
        ne: 'चालक परिचय, लाइसेन्स, सवारी दर्ता र बीमा कागजातको प्रमाणीकरण',
      },
      {
        en: 'Control regional service availability and enforce category-level legal eligibility across provinces',
        ne: 'प्रदेश तथा क्षेत्र अनुसार सेवा र सवारी श्रेणीको कानूनी योग्यता नियन्त्रण',
      },
      {
        en: 'Manage trips, bookings, commissions, refunds, complaints, SOS alerts, and role-based permissions',
        ne: 'यात्रा, बुकिङ, कमिसन, रिफन्ड, गुनासो, SOS सतर्कता र भूमिका-आधारित पहुँच व्यवस्थापन',
      },
      {
        en: 'Complete transaction, access, and activity audit logs with analytics reporting',
        ne: 'पूर्ण कारोबार, पहुँच र गतिविधि अडिट लग तथा विश्लेषणात्मक प्रतिवेदन',
      },
    ],
  },
];

export const SAFETY_AND_LEGAL_REQUIREMENTS: ComplianceRequirement[] = [
  {
    id: 'otp_identity',
    area: { en: 'Identity & Licence Verification', ne: 'परिचय र लाइसेन्स प्रमाणीकरण' },
    requirement: {
      en: 'Mobile OTP verification, government ID verification, and valid driver licence checks prior to driver activation.',
      ne: 'चालक सक्रिय गर्नुअघि मोबाइल OTP, सरकारी परिचयपत्र र वैध सवारी चालक अनुमतिपत्र जाँच।',
    },
  },
  {
    id: 'vehicle_docs',
    area: { en: 'Vehicle & Permit Audits', ne: 'सवारी र अनुमतिपत्र जाँच' },
    requirement: {
      en: 'Vehicle registration (Bluebook), valid insurance, and commercial or provincial permit review by Admin.',
      ne: 'ब्लुबुक, वैध बीमा र आवश्यक प्रादेशिक वा व्यावसायिक यातायात अनुमतिको एडमिन जाँच।',
    },
  },
  {
    id: 'category_gating',
    area: { en: 'Legal Category Gating', ne: 'कानूनी श्रेणी नियन्त्रण' },
    requirement: {
      en: 'Private cars, motorcycles, scooters, pickups, and commercial vans are reviewed separately and enabled only where permitted.',
      ne: 'निजी कार, मोटरसाइकल, स्कुटर, पिकअप र व्यावसायिक सवारीको कानूनी समीक्षापछि मात्र बुकिङ खुल्ने।',
    },
  },
  {
    id: 'sos_sharing',
    area: { en: 'SOS & Live Trip Sharing', ne: 'SOS र लाइभ यात्रा साझेदारी' },
    requirement: {
      en: 'Registered emergency contacts, consent-based live location sharing, SOS reporting, and complete activity audit logs.',
      ne: 'आपत्कालीन सम्पर्क विवरण, सहमतीय लाइभ लोकेसन साझेदारी, SOS रिपोर्टिङ र पूर्ण अडिट लग।',
    },
  },
];

export const APPROVED_PAYMENT_PROVIDERS: PaymentProviderSpec[] = [
  {
    id: 'esewa',
    name: 'eSewa',
    type: { en: 'Nepal Digital Payment Gateway', ne: 'नेपाल डिजिटल भुक्तानी गेटवे' },
    complianceNote: {
      en: 'Subject to merchant onboarding and transaction audit logging.',
      ne: 'मर्चेन्ट स्वीकृति र कारोबार अडिट लगिङको अधीनमा।',
    },
  },
  {
    id: 'khalti',
    name: 'Khalti',
    type: { en: 'Nepal Digital Payment Gateway', ne: 'नेपाल डिजिटल भुक्तानी गेटवे' },
    complianceNote: {
      en: 'Direct payment confirmation and policy-governed refund records.',
      ne: 'प्रत्यक्ष भुक्तानी पुष्टिकरण र नीतिगत रिफन्ड अभिलेख।',
    },
  },
  {
    id: 'connectips',
    name: 'ConnectIPS',
    type: { en: 'Interbank Payment System', ne: 'अन्तर-बैंक भुक्तानी प्रणाली' },
    complianceNote: {
      en: 'Bank-level settlement and verifiable booking payment status.',
      ne: 'बैंक-स्तरीय सेटलमेन्ट र प्रमाणित बुकिङ भुक्तानी स्थिति।',
    },
  },
  {
    id: 'banking',
    name: 'Approved Banking Services',
    type: { en: 'Licensed Financial Institutions', ne: 'इजाजतपत्र प्राप्त बैंक सेवा' },
    complianceNote: {
      en: 'No unauthorized wallet, stored-value facility, or unregulated escrow.',
      ne: 'अनाधिकृत वालेट, स्टोर-भ्यालु वा नियमनबाहिरको एस्क्रो सेवा नचलाइने।',
    },
  },
];

export const DEVELOPMENT_PHASES: DevelopmentPhaseSpec[] = [
  {
    phaseNumber: 1,
    title: {
      en: 'Project Foundation, Website, Navigation & UI/UX',
      ne: 'परियोजना आधार, वेबसाइट, नेभिगेसन र UI/UX',
    },
    scope: {
      en: 'Scalable architecture, bilingual Nepali/English system, responsive UI/UX, and mobile-ready domain contracts.',
      ne: 'स्केलेबल संरचना, नेपाली/अंग्रेजी द्विभाषिक प्रणाली, रेस्पोन्सिभ UI/UX र मोबाइल-तयार डोमेन मोडेल।',
    },
    status: 'completed',
  },
  {
    phaseNumber: 2,
    title: {
      en: 'Database Design, Authentication & User Profiles',
      ne: 'डेटाबेस डिजाइन, प्रमाणीकरण र प्रयोगकर्ता प्रोफाइल',
    },
    scope: {
      en: 'Firestore schema, security rules, verified authentication, audit logs, and passenger/driver profiles.',
      ne: 'डेटाबेस स्किमा, सुरक्षा नियम, प्रमाणीकरण, अडिट लग र यात्रु/चालक प्रोफाइल।',
    },
    status: 'completed',
  },
  {
    phaseNumber: 3,
    title: {
      en: 'Dynamic Vehicle Categories, Brands, Models & Fuel Types',
      ne: 'डायनामिक सवारी श्रेणी, ब्रान्ड, मोडेल र इन्धन व्यवस्थापन',
    },
    scope: {
      en: 'Database-driven vehicle catalog with Admin CRUD, regional legal gates, and driver vehicle registration.',
      ne: 'एडमिनबाट व्यवस्थापन गर्न मिल्ने डेटाबेस-आधारित सवारी सूची, कानूनी नियन्त्रण र चालक सवारी दर्ता।',
    },
    status: 'completed',
  },
  {
    phaseNumber: 4,
    title: {
      en: 'Driver Trip Posting, Passenger Search & Return Trip Matching',
      ne: 'यात्रा पोस्टिङ, यात्रु खोजी र रिटर्न ट्रिप म्याचिङ',
    },
    scope: {
      en: 'Route posting, legal seat cap enforcement, corridor search, and Return Trip Matching engine.',
      ne: 'रुट पोस्टिङ, सिट सीमा जाँच, मार्ग खोजी र रिटर्न ट्रिप म्याचिङ इन्जिन।',
    },
    status: 'completed',
  },
  {
    phaseNumber: 5,
    title: {
      en: 'Booking Management & Notifications',
      ne: 'बुकिङ व्यवस्थापन र सूचना प्रणाली',
    },
    scope: {
      en: 'Seat requests, confirmations, cancellations, in-app messaging, and push notifications.',
      ne: 'सिट अनुरोध, स्वीकृति, रद्द, एपभित्र संवाद र पुस नोटिफिकेसन।',
    },
    status: 'completed',
  },
  {
    phaseNumber: 6,
    title: {
      en: 'Admin Dashboard, Verification, Safety & Reporting',
      ne: 'एडमिन ड्यासबोर्ड, प्रमाणीकरण, सुरक्षा र प्रतिवेदन',
    },
    scope: {
      en: 'Document verification workflows, SOS handling, complaint resolution, and audit logs.',
      ne: 'कागजात प्रमाणीकरण, SOS व्यवस्थापन, गुनासो सुनुवाइ र अडिट लग।',
    },
    status: 'completed',
  },
  {
    phaseNumber: 7,
    title: {
      en: 'Maps, Approved Payments, Testing & Deployment',
      ne: 'नक्सा, स्वीकृत भुक्तानी, परीक्षण र डिप्लोइमेन्ट',
    },
    scope: {
      en: 'Google Maps route integration, eSewa/Khalti/ConnectIPS merchant integration, UAT, and production launch.',
      ne: 'गुगल म्याप्स रुटिङ, eSewa/Khalti/ConnectIPS एकीकरण, UAT परीक्षण र प्रक्षेपण।',
    },
    status: 'completed',
  },
];
