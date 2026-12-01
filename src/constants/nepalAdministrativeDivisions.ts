// Complete official Nepal Administrative Divisions (7 Provinces, 77 Districts, 753 Local Levels)
// Source data: Open Admin Data (CC-BY-4.0)

export interface NepalLocalUnitOption {
  en: string;
  ne: string;
}

export interface NepalDistrictDivision {
  en: string;
  ne: string;
  municipalities: readonly NepalLocalUnitOption[];
}

export interface NepalProvinceDivision {
  province: string;
  provinceNe: string;
  districts: readonly NepalDistrictDivision[];
}

export const NEPAL_PROVINCE_DIVISIONS: readonly NepalProvinceDivision[] = [
  {
    "province": "Koshi",
    "provinceNe": "कोशी प्रदेश",
    "districts": [
      {
        "en": "Bhojpur",
        "ne": "भोजपुर",
        "municipalities": [
          {
            "en": "Aamchowk Rural Municipality",
            "ne": "आमचोक गाउँपालिका"
          },
          {
            "en": "Arun Rural Municipality",
            "ne": "अरुण गाउँपालिका"
          },
          {
            "en": "Bhojpur Municipality",
            "ne": "भोजपुर नगरपालिका"
          },
          {
            "en": "Hatuwagadhi Rural Municipality",
            "ne": "हतुवागढी गाउँपालिका"
          },
          {
            "en": "Pauwa Dunma Rural Municipality",
            "ne": "पौवा दुङ्मा गाउँपालिका"
          },
          {
            "en": "Ramprasad Rai Rural Municipality",
            "ne": "रामप्रसाद राई गाउँपालिका"
          },
          {
            "en": "Salpa Silichho Rural Municipality",
            "ne": "साल्पासिलिछो गाउँपालिका"
          },
          {
            "en": "Shadananda Municipality",
            "ne": "षडानन्द नगरपालिका"
          },
          {
            "en": "Temkemaiyum Rural Municipality",
            "ne": "टेम्केमैयुङ गाउँपालिका"
          }
        ]
      },
      {
        "en": "Dhankuta",
        "ne": "धनकुटा",
        "municipalities": [
          {
            "en": "Chaubise Rural Municipality",
            "ne": "चौविसे गाउँपालिका"
          },
          {
            "en": "Chhathar Jorpati Rural Municipality",
            "ne": "छथर जोरपाटी गाउँपालिका"
          },
          {
            "en": "Dhankuta Municipality",
            "ne": "धनकुटा नगरपालिका"
          },
          {
            "en": "Mahalaxmi Municipality",
            "ne": "महालक्ष्मी नगरपालिका"
          },
          {
            "en": "Pakhribas Municipality",
            "ne": "पाख्रिवास नगरपालिका"
          },
          {
            "en": "Sangurigadhi Rural Municipality",
            "ne": "सागुरीगढी गाउँपालिका"
          },
          {
            "en": "Shahidbhumi Rural Municipality",
            "ne": "शहीदभूमि गाउँपालिका"
          }
        ]
      },
      {
        "en": "Ilam",
        "ne": "इलाम",
        "municipalities": [
          {
            "en": "Chulachuli Rural Municipality",
            "ne": "चुलाचुली गाउँपालिका"
          },
          {
            "en": "Deumai Municipality",
            "ne": "देउमाई नगरपालिका"
          },
          {
            "en": "Fakfokathum Rural Municipality",
            "ne": "फाकफोकथुम गाउँपालिका"
          },
          {
            "en": "Illam Municipality",
            "ne": "इलाम नगरपालिका"
          },
          {
            "en": "Mai Jogmai Rural Municipality",
            "ne": "माईजोगमाई गाउँपालिका"
          },
          {
            "en": "Mai Municipality",
            "ne": "माई नगरपालिका"
          },
          {
            "en": "Mangsebung Rural Municipality",
            "ne": "माङसेबुङ गाउँपालिका"
          },
          {
            "en": "Rong Rural Municipality",
            "ne": "रोङ गाउँपालिका"
          },
          {
            "en": "Sandakpur Rural Municipality",
            "ne": "सन्दकपुर गाउँपालिका"
          },
          {
            "en": "Suryodaya Municipality",
            "ne": "सूर्योदय नगरपालिका"
          }
        ]
      },
      {
        "en": "Jhapa",
        "ne": "झापा",
        "municipalities": [
          {
            "en": "Arjundhara Municipality",
            "ne": "अर्जुनधारा नगरपालिका"
          },
          {
            "en": "Barhadashi Rural Municipality",
            "ne": "बाह्रदशी गाउँपालिका"
          },
          {
            "en": "Bhadrapur Municipality",
            "ne": "भद्रपुर नगरपालिका"
          },
          {
            "en": "Birtamod Municipality",
            "ne": "विर्तामोड नगरपालिका"
          },
          {
            "en": "Buddhashanti Rural Municipality",
            "ne": "बुद्धशान्ति गाउँपालिका"
          },
          {
            "en": "Damak Municipality",
            "ne": "दमक नगरपालिका"
          },
          {
            "en": "Gauradaha Municipality",
            "ne": "गौरादह नगरपालिका"
          },
          {
            "en": "Gauriganj Rural Municipality",
            "ne": "गौरिगञ्ज गाउँपालिका"
          },
          {
            "en": "Haldibari Rural Municipality",
            "ne": "हल्दीवारी गाउँपालिका"
          },
          {
            "en": "Jhapa Rural Municipality",
            "ne": "झापा गाउँपालिका"
          },
          {
            "en": "Kachanakawal Rural Municipality",
            "ne": "कचनकवल गाउँपालिका"
          },
          {
            "en": "Kamal Rural Municipality",
            "ne": "कमल गाउँपालिका"
          },
          {
            "en": "Kankai Municipality",
            "ne": "कन्काई नगरपालिका"
          },
          {
            "en": "Mechinagar Municipality",
            "ne": "मेची नगर नगरपालिका"
          },
          {
            "en": "Shivasatakshi Municipality",
            "ne": "शिवसताक्षि नगरपालिका"
          }
        ]
      },
      {
        "en": "Khotang",
        "ne": "खोटाङ",
        "municipalities": [
          {
            "en": "Aiselukharka Rural Municipality",
            "ne": "ऐसेलुखर्क गाउँपालिका"
          },
          {
            "en": "Baraha Pokhari Rural Municipality",
            "ne": "बराहपोखरी गाउँपालिका"
          },
          {
            "en": "Diktel Rupakot Majhuwagadhi Municipality",
            "ne": "दिक्तेल रुपाकोट मझुवागढी नगरपालिका"
          },
          {
            "en": "Diprung Chuichumma Rural Municipality",
            "ne": "दिप्रुङ चुइचुम्मा गाउँपालिका"
          },
          {
            "en": "Halesi Tuwachung Municipality",
            "ne": "हलेसी तुवाचुङ नगरपालिका"
          },
          {
            "en": "Jante Dhunga Rural Municipality",
            "ne": "जन्तेढुङ्गा गाउँपालिका"
          },
          {
            "en": "Kepilasgadhi Rural Municipality",
            "ne": "केपिलासगढी गाउँपालिका"
          },
          {
            "en": "Khotehang Rural Municipality",
            "ne": "खोटेहाङ गाउँपालिका"
          },
          {
            "en": "Rawa Besi Rural Municipality",
            "ne": "रावा बेसी गाउँपालिका"
          },
          {
            "en": "Sakela Rural Municipality",
            "ne": "साकेला गाउँपालिका"
          }
        ]
      },
      {
        "en": "Morang",
        "ne": "मोरङ",
        "municipalities": [
          {
            "en": "Belbari Municipality",
            "ne": "बेलवारी नगरपालिका"
          },
          {
            "en": "Biratnagar Metropolitan City",
            "ne": "विराटनगर महानगरपालिका"
          },
          {
            "en": "Budhiganga Rural Municipality",
            "ne": "बुढीगंगा गाउँपालिका"
          },
          {
            "en": "Dhanapalthan Rural Municipality",
            "ne": "धनपालथान गाउँपालिका"
          },
          {
            "en": "Gramthan Rural Municipality",
            "ne": "ग्रामथान गाउँपालिका"
          },
          {
            "en": "Jahada Rural Municipality",
            "ne": "जहदा गाउँपालिका"
          },
          {
            "en": "Kanepokhari Rural Municipality",
            "ne": "कानेपोखरी गाउँपालिका"
          },
          {
            "en": "Katahari Rural Municipality",
            "ne": "कटहरी गाउँपालिका"
          },
          {
            "en": "Kerabari Rural Municipality",
            "ne": "केरावारी गाउँपालिका"
          },
          {
            "en": "Letang Municipality",
            "ne": "लेटाङ नगरपालिका"
          },
          {
            "en": "Miklajung Rural Municipality",
            "ne": "मिक्लाजुङ गाउँपालिका"
          },
          {
            "en": "Pathari Shanishchare Municipality",
            "ne": "पथरी शनिश्चरे नगरपालिका"
          },
          {
            "en": "Rangeli Municipality",
            "ne": "रंगेली नगरपालिका"
          },
          {
            "en": "Ratuwamai Municipality",
            "ne": "रतुवामाई नगरपालिका"
          },
          {
            "en": "Sundarharaicha Municipality",
            "ne": "सुन्दरहरैचा नगरपालिका"
          },
          {
            "en": "Sunwarshi Municipality",
            "ne": "सुनवर्षी नगरपालिका"
          },
          {
            "en": "Urlabari Municipality",
            "ne": "उर्लावारी नगरपालिका"
          }
        ]
      },
      {
        "en": "Okhaldhunga",
        "ne": "ओखलढुङ्गा",
        "municipalities": [
          {
            "en": "Champadevi Rural Municipality",
            "ne": "चम्पादेवी गाउँपालिका"
          },
          {
            "en": "Chishankhu Gadhi Rural Municipality",
            "ne": "चिशंखुगढी गाउँपालिका"
          },
          {
            "en": "Khiji Demba Rural Municipality",
            "ne": "खिजिदेम्बा गाउँपालिका"
          },
          {
            "en": "Likhu Rural Municipality",
            "ne": "लिखु गाउँपालिका"
          },
          {
            "en": "Manebhanjyang Rural Municipality",
            "ne": "मानेभञ्ज्याङ गाउँपालिका"
          },
          {
            "en": "Molung Rural Municipality",
            "ne": "मोलुङ गाउँपालिका"
          },
          {
            "en": "Siddhicharan Municipality",
            "ne": "सिद्दिचरण नगरपालिका"
          },
          {
            "en": "Sunkoshi Rural Municipality",
            "ne": "सुनकोशी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Panchthar",
        "ne": "पाँचथर",
        "municipalities": [
          {
            "en": "Falelung Rural Municipality",
            "ne": "फालेलुङ गाउँपालिका"
          },
          {
            "en": "Falgunanda Rural Municipality",
            "ne": "फाल्गुनन्द गाउँपालिका"
          },
          {
            "en": "Hilihan Rural Municipality",
            "ne": "हिलिहाङ्ग गाउँपालिका"
          },
          {
            "en": "Kummayak Rural Municipality",
            "ne": "कुम्मायक गाउँपालिका"
          },
          {
            "en": "Miklajung Rural Municipality",
            "ne": "मिक्लाजुङ गाउँपालिका"
          },
          {
            "en": "Phidim Municipality",
            "ne": "फिदिम नगरपालिका"
          },
          {
            "en": "Tumbewa Rural Municipality",
            "ne": "तुम्बेवा गाउँपालिका"
          },
          {
            "en": "Yangbarak Rural Municipality",
            "ne": "याङवरक गाउँपालिका"
          }
        ]
      },
      {
        "en": "Sankhuwasabha",
        "ne": "सङ्खुवासभा",
        "municipalities": [
          {
            "en": "Bhotkhola Rural Municipality",
            "ne": "भोटखोला गाउँपालिका"
          },
          {
            "en": "Chainapur Municipality",
            "ne": "चैनपुर नगरपालिका"
          },
          {
            "en": "Chichila Rural Municipality",
            "ne": "चिचिला गाउँपालिका"
          },
          {
            "en": "Dharmadevi Municipality",
            "ne": "धर्मदेवी नगरपालिका"
          },
          {
            "en": "Khandabari Municipality",
            "ne": "खाँदबारी नगरपालिका"
          },
          {
            "en": "Madi Municipality",
            "ne": "मादी नगरपालिका"
          },
          {
            "en": "Makalu Rural Municipality",
            "ne": "मकालु गाउँपालिका"
          },
          {
            "en": "Panchakhapan Municipality",
            "ne": "पाँचखपन नगरपालिका"
          },
          {
            "en": "Sabhapokhari Rural Municipality",
            "ne": "सभापोखरी गाउँपालिका"
          },
          {
            "en": "Silichong Rural Municipality",
            "ne": "सिलीचोङ गाउँपालिका"
          }
        ]
      },
      {
        "en": "Solukhumbu",
        "ne": "सोलुखुम्बु",
        "municipalities": [
          {
            "en": "Khumbu Pasanglhamu Rural Municipality",
            "ne": "खुम्बु पासाङल्हामु गाउँपालिका"
          },
          {
            "en": "Likhu Pike Rural Municipality",
            "ne": "लिखुपिके गाउँपालिका"
          },
          {
            "en": "Mahakulung Rural Municipality",
            "ne": "माहाकुलुङ गाउँपालिका"
          },
          {
            "en": "Mapya Dudhkoshi Rural Municipality",
            "ne": "माप्य दूधकोशी गाउँपालिका"
          },
          {
            "en": "Necha Salyan Rural Municipality",
            "ne": "नेचासल्यान गाउँपालिका"
          },
          {
            "en": "Solu Dhudhakunda Municipality",
            "ne": "सोलुदुधकुण्ड नगरपालिका"
          },
          {
            "en": "Sotang Rural Municipality",
            "ne": "सोताङ गाउँपालिका"
          },
          {
            "en": "Thulung Dudhkoshi Rural Municipality",
            "ne": "थुलुङ दुधकोशी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Sunsari",
        "ne": "सुनसरी",
        "municipalities": [
          {
            "en": "Barahachhetra Municipality",
            "ne": "बराहक्षेत्र नगरपालिका"
          },
          {
            "en": "Barju Rural Municipality",
            "ne": "बर्जु गाउँपालिका"
          },
          {
            "en": "Bhokraha Narsingh Rural Municipality",
            "ne": "भोक्राहा नरसिंह गाउँपालिका"
          },
          {
            "en": "Dewangunj Rural Municipality",
            "ne": "देवानगन्ज गाउँपालिका"
          },
          {
            "en": "Dharan Sub-Metropolitan City",
            "ne": "धरान उपमहानगरपालिका"
          },
          {
            "en": "Duhabi Municipality",
            "ne": "दुहवी नगरपालिका"
          },
          {
            "en": "Gadhi Rural Municipality",
            "ne": "गढी गाउँपालिका"
          },
          {
            "en": "Harinagar Rural Municipality",
            "ne": "हरिनगर गाउँपालिका"
          },
          {
            "en": "Inaruwa Municipality",
            "ne": "ईनरुवा नगरपालिका"
          },
          {
            "en": "Itahari Sub-Metropolitan City",
            "ne": "इटहरी उपमहानगरपालिका"
          },
          {
            "en": "Koshi Rural Municipality",
            "ne": "कोशी गाउँपालिका"
          },
          {
            "en": "Ramdhuni Municipality",
            "ne": "रामधुनी नगरपालिका"
          }
        ]
      },
      {
        "en": "Taplejung",
        "ne": "ताप्लेजुङ",
        "municipalities": [
          {
            "en": "Aatharai Tribeni Rural Municipality",
            "ne": "आठराई त्रिवेणी गाउँपालिका"
          },
          {
            "en": "Maiwakhola Rural Municipality",
            "ne": "मैवाखोला गाउँपालिका"
          },
          {
            "en": "Meringden Rural Municipality",
            "ne": "मेरिङदेन गाउँपालिका"
          },
          {
            "en": "Mikwakhola Rural Municipality",
            "ne": "मिक्वाखोला गाउँपालिका"
          },
          {
            "en": "Pathivara Yangwarak Rural Municipality",
            "ne": "पाथीभरा याङवरक गाउँपालिका"
          },
          {
            "en": "Phaktanlung Rural Municipality",
            "ne": "फक्ताङ्लुङ्ग गाउँपालिका"
          },
          {
            "en": "Phungling Municipality",
            "ne": "फुङलिङ नगरपालिका"
          },
          {
            "en": "Sidingba Rural Municipality",
            "ne": "सिदिङवा गाउँपालिका"
          },
          {
            "en": "Sirijanga Rural Municipality",
            "ne": "सिरीजङ्गा गाउँपालिका"
          }
        ]
      },
      {
        "en": "Terhathum",
        "ne": "तेह्रथुम",
        "municipalities": [
          {
            "en": "Aatharai Rural Municipality",
            "ne": "आठराई गाउँपालिका"
          },
          {
            "en": "Chhathar Rural Municipality",
            "ne": "छथर गाउँपालिका"
          },
          {
            "en": "Laligurans Municipality",
            "ne": "लालिगुराँस नगरपालिका"
          },
          {
            "en": "Menchhayayem Rural Municipality",
            "ne": "मेन्छयायेम गाउँपालिका"
          },
          {
            "en": "Myanglung Municipality",
            "ne": "म्याङलुङ नगरपालिका"
          },
          {
            "en": "Phedap Rural Municipality",
            "ne": "फेदाप गाउँपालिका"
          }
        ]
      },
      {
        "en": "Udayapur",
        "ne": "उदयपुर",
        "municipalities": [
          {
            "en": "Belaka Municipality",
            "ne": "वेलका नगरपालिका"
          },
          {
            "en": "Chaudandigadhi Municipality",
            "ne": "चौदण्डीगढी नगरपालिका"
          },
          {
            "en": "Katari Municipality",
            "ne": "कटारी नगरपालिका"
          },
          {
            "en": "Limchunbung Rural Municipality",
            "ne": "लिम्चुङबुङ गाउँपालिका"
          },
          {
            "en": "Rautamai Rural Municipality",
            "ne": "रौतामाई गाउँपालिका"
          },
          {
            "en": "Tapli Rural Municipality",
            "ne": "ताप्ली गाउँपालिका"
          },
          {
            "en": "Triyuga Municipality",
            "ne": "त्रियुगा नगरपालिका"
          },
          {
            "en": "Udayapurgadhi Rural Municipality",
            "ne": "उदयपुरगढी गाउँपालिका"
          }
        ]
      }
    ]
  },
  {
    "province": "Madhesh",
    "provinceNe": "मधेश प्रदेश",
    "districts": [
      {
        "en": "Bara",
        "ne": "बारा",
        "municipalities": [
          {
            "en": "Aadarsha Kotwal Rural Municipality",
            "ne": "आदर्श कोटवाल गाउँपालिका"
          },
          {
            "en": "Baragadhi Rural Municipality",
            "ne": "बारागढी गाउँपालिका"
          },
          {
            "en": "Bishrampur Rural Municipality",
            "ne": "विश्रामपुर गाउँपालिका"
          },
          {
            "en": "Devtal Rural Municipality",
            "ne": "देवताल गाउँपालिका"
          },
          {
            "en": "Jitpur Simara Sub-Metropolitan City",
            "ne": "जितपुर  सिमरा उपमहानगरपालिका"
          },
          {
            "en": "Kalaiya Sub-Metropolitan City",
            "ne": "कलैया उपमहानगरपालिका"
          },
          {
            "en": "Karaiyamai Rural Municipality",
            "ne": "करैयामाई गाउँपालिका"
          },
          {
            "en": "Kolhabi Municipality",
            "ne": "कोल्हवी नगरपालिका"
          },
          {
            "en": "Mahagadhimai Municipality",
            "ne": "महागढीमाई नगरपालिका"
          },
          {
            "en": "Nijagadh Municipality",
            "ne": "निजगढ नगरपालिका"
          },
          {
            "en": "Pacharauta Municipality",
            "ne": "पचरौता नगरपालिका"
          },
          {
            "en": "Parawanipur Rural Municipality",
            "ne": "परवानीपुर गाउँपालिका"
          },
          {
            "en": "Pheta Rural Municipality",
            "ne": "फेटा गाउँपालिका"
          },
          {
            "en": "Prasauni Rural Municipality",
            "ne": "प्रसौनी गाउँपालिका"
          },
          {
            "en": "Simroungadh Municipality",
            "ne": "सिम्रौनगढ नगरपालिका"
          },
          {
            "en": "Subarna Rural Municipality",
            "ne": "सुवर्ण गाउँपालिका"
          }
        ]
      },
      {
        "en": "Dhanusa",
        "ne": "धनुषा",
        "municipalities": [
          {
            "en": "Aurahi Rural Municipality",
            "ne": "औरही गाउँपालिका"
          },
          {
            "en": "Bateshwor Rural Municipality",
            "ne": "बटेश्वर गाउँपालिका"
          },
          {
            "en": "Bideha Municipality",
            "ne": "विदेह नगरपालिका"
          },
          {
            "en": "Chhireshwornath Municipality",
            "ne": "क्षिरेश्वरनाथ नगरपालिका"
          },
          {
            "en": "Dhanauji Rural Municipality",
            "ne": "धनौजी गाउँपालिका"
          },
          {
            "en": "Dhanushadham Municipality",
            "ne": "धनुषाधाम नगरपालिका"
          },
          {
            "en": "Ganeshman Charnath Municipality",
            "ne": "गणेशमान चारनाथ नगरपालिका"
          },
          {
            "en": "Hansapur Municipality",
            "ne": "हंसपुर नगरपालिका"
          },
          {
            "en": "Janak Nandini Rural Municipality",
            "ne": "जनकनन्दिनी गाउँपालिका"
          },
          {
            "en": "Janakpurdham Sub-Metropolitan City",
            "ne": "जनकपुरधाम उपमहानगरपालिका"
          },
          {
            "en": "Kamala Municipality",
            "ne": "कमला नगरपालिका"
          },
          {
            "en": "Laxminiya Rural Municipality",
            "ne": "लक्ष्मीनिया गाउँपालिका"
          },
          {
            "en": "Mithila Bihari Municipality",
            "ne": "मिथिला बिहारी नगरपालिका"
          },
          {
            "en": "Mithila Municipality",
            "ne": "मिथिला नगरपालिका"
          },
          {
            "en": "Mukhiyapatti Musaharmiya Rural Municipality",
            "ne": "मुखियापट्टी मुसहरमिया गाउँपालिका"
          },
          {
            "en": "Nagarain Municipality",
            "ne": "नगराईन नगरपालिका"
          },
          {
            "en": "Sabaila Municipality",
            "ne": "सवैला नगरपालिका"
          },
          {
            "en": "Shahidnagar Municipality",
            "ne": "शहिद नगर नगरपालिका"
          }
        ]
      },
      {
        "en": "Mahottari",
        "ne": "महोत्तरी",
        "municipalities": [
          {
            "en": "Aurahi Municipality",
            "ne": "औरही नगरपालिका"
          },
          {
            "en": "Balawa Municipality",
            "ne": "बलवा नगरपालिका"
          },
          {
            "en": "Bardibas Municipality",
            "ne": "बर्दिबास नगरपालिका"
          },
          {
            "en": "Bhangaha Municipality",
            "ne": "भँगाहा नगरपालिका"
          },
          {
            "en": "Ekadara Rural Municipality",
            "ne": "एकडारा गाउँपालिका"
          },
          {
            "en": "Gaushala Municipality",
            "ne": "गौशाला नगरपालिका"
          },
          {
            "en": "Jaleshwor Municipality",
            "ne": "जलेश्वर नगरपालिका"
          },
          {
            "en": "Loharpatti Municipality",
            "ne": "लोहरपट्टी नगरपालिका"
          },
          {
            "en": "Mahottari Rural Municipality",
            "ne": "महोत्तरी गाउँपालिका"
          },
          {
            "en": "Manara Shisawa Municipality",
            "ne": "मनरा शिसवा नगरपालिका"
          },
          {
            "en": "Matihani Municipality",
            "ne": "मटिहानी नगरपालिका"
          },
          {
            "en": "Pipara Rural Municipality",
            "ne": "पिपरा गाउँपालिका"
          },
          {
            "en": "Ram Gopalpur Municipality",
            "ne": "राम गोपालपुर नगरपालिका"
          },
          {
            "en": "Samsi Rural Municipality",
            "ne": "साम्सी गाउँपालिका"
          },
          {
            "en": "Sonama Rural Municipality",
            "ne": "सोनमा गाउँपालिका"
          }
        ]
      },
      {
        "en": "Parsa",
        "ne": "पर्सा",
        "municipalities": [
          {
            "en": "Bahudarmai Municipality",
            "ne": "बहुदरमाई नगरपालिका"
          },
          {
            "en": "Bindabasini Rural Municipality",
            "ne": "बिन्दबासिनी गाउँपालिका"
          },
          {
            "en": "Birgunj Metropolitan City",
            "ne": "वीरगञ्ज महानगरपालिका"
          },
          {
            "en": "Chhipaharmai Rural Municipality",
            "ne": "छिपहरमाई गाउँपालिका"
          },
          {
            "en": "Dhobini Rural Municipality",
            "ne": "धोबीनी गाउँपालिका"
          },
          {
            "en": "Jagarnathpur Rural Municipality",
            "ne": "जगरनाथपुर गाउँपालिका"
          },
          {
            "en": "Jirabhawani Rural Municipality",
            "ne": "जिराभवानी गाउँपालिका"
          },
          {
            "en": "Kalikamai Rural Municipality",
            "ne": "कालिकामाई गाउँपालिका"
          },
          {
            "en": "Pakaha Mainpur Rural Municipality",
            "ne": "पकाहा मैनपुर गाउँपालिका"
          },
          {
            "en": "Parsagadhi Municipality",
            "ne": "पर्सागढी नगरपालिका"
          },
          {
            "en": "Paterwa Sugauli Rural Municipality",
            "ne": "पटेर्वा सुगौली गाउँपालिका"
          },
          {
            "en": "Pokhariya Municipality",
            "ne": "पोखरिया नगरपालिका"
          },
          {
            "en": "Sakhuwa Prasauni Rural Municipality",
            "ne": "सखुवा प्रसौनी गाउँपालिका"
          },
          {
            "en": "Thori Rural Municipality",
            "ne": "ठोरी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Rautahat",
        "ne": "रौतहट",
        "municipalities": [
          {
            "en": "Boudhimai Municipality",
            "ne": "बौधीमाई नगरपालिका"
          },
          {
            "en": "Brindaban Municipality",
            "ne": "बृन्दावन नगरपालिका"
          },
          {
            "en": "Chandrapur Municipality",
            "ne": "चन्द्रपुर नगरपालिका"
          },
          {
            "en": "Dewahi Gonahi Municipality",
            "ne": "देवाही गोनाही नगरपालिका"
          },
          {
            "en": "Durga Bhagawati Rural Municipality",
            "ne": "दुर्गा भगवती गाउँपालिका"
          },
          {
            "en": "Gadhimai Municipality",
            "ne": "गढीमाई नगरपालिका"
          },
          {
            "en": "Garuda Municipality",
            "ne": "गरुडा नगरपालिका"
          },
          {
            "en": "Gaur Municipality",
            "ne": "गौर नगरपालिका"
          },
          {
            "en": "Gujara Municipality",
            "ne": "गुजरा नगरपालिका"
          },
          {
            "en": "Ishanath Municipality",
            "ne": "ईशनाथ नगरपालिका"
          },
          {
            "en": "Katahariya Municipality",
            "ne": "कटहरीया नगरपालिका"
          },
          {
            "en": "Madhav Narayan Municipality",
            "ne": "माधव नारायण नगरपालिका"
          },
          {
            "en": "Maulapur Municipality",
            "ne": "मौलापुर नगरपालिका"
          },
          {
            "en": "Paroha Municipality",
            "ne": "परोहा नगरपालिका"
          },
          {
            "en": "Phatuwa Bijayapur Municipality",
            "ne": "फतुवाबिजयपुर नगरपालिका"
          },
          {
            "en": "Rajdevi Municipality",
            "ne": "राजदेवी नगरपालिका"
          },
          {
            "en": "Rajpur Municipality",
            "ne": "राजपुर नगरपालिका"
          },
          {
            "en": "Yamunamai Rural Municipality",
            "ne": "यमुनामाई गाउँपालिका"
          }
        ]
      },
      {
        "en": "Saptari",
        "ne": "सप्तरी",
        "municipalities": [
          {
            "en": "Agnisair Krishna Sabaran Rural Municipality",
            "ne": "अग्निसाइर कृष्ण सवरन गाउँपालिका"
          },
          {
            "en": "Balan-Bihul Rural Municipality",
            "ne": "बलान-बिहुल गाउँपालिका"
          },
          {
            "en": "Bishnupur Rural Municipality",
            "ne": "विष्णुपुर गाउँपालिका"
          },
          {
            "en": "Bode Barsain Municipality",
            "ne": "बोदेबरसाईन नगरपालिका"
          },
          {
            "en": "Chhinnamasta Rural Municipality",
            "ne": "छिन्नमस्ता गाउँपालिका"
          },
          {
            "en": "Dakneshwori Municipality",
            "ne": "डाक्नेश्वरी नगरपालिका"
          },
          {
            "en": "Hanumannagar Kankalini Municipality",
            "ne": "हनुमाननगर कंकालिनी नगरपालिका"
          },
          {
            "en": "Kanchanrup Municipality",
            "ne": "कञ्चनरूप नगरपालिका"
          },
          {
            "en": "Khadak Municipality",
            "ne": "खडक नगरपालिका"
          },
          {
            "en": "Mahadewa Rural Municipality",
            "ne": "महादेवा गाउँपालिका"
          },
          {
            "en": "Rajbiraj Municipality",
            "ne": "राजविराज नगरपालिका"
          },
          {
            "en": "Rajgadh Rural Municipality",
            "ne": "राजगढ गाउँपालिका"
          },
          {
            "en": "Rupani Rural Municipality",
            "ne": "रुपनी गाउँपालिका"
          },
          {
            "en": "Saptakoshi Municipality",
            "ne": "सप्तकोशी नगरपालिका"
          },
          {
            "en": "Shambhunath Municipality",
            "ne": "शम्भुनाथ नगरपालिका"
          },
          {
            "en": "Surunga Municipality",
            "ne": "सुरुङ्‍गा नगरपालिका"
          },
          {
            "en": "Tilathi Koiladi Rural Municipality",
            "ne": "तिलाठी कोईलाडी गाउँपालिका"
          },
          {
            "en": "Tirahut Rural Municipality",
            "ne": "तिरहुत गाउँपालिका"
          }
        ]
      },
      {
        "en": "Sarlahi",
        "ne": "सर्लाही",
        "municipalities": [
          {
            "en": "Bagmati Municipality",
            "ne": "बागमती नगरपालिका"
          },
          {
            "en": "Balara Municipality",
            "ne": "बलरा नगरपालिका"
          },
          {
            "en": "Barahathawa Municipality",
            "ne": "बरहथवा नगरपालिका"
          },
          {
            "en": "Basbariya Rural Municipality",
            "ne": "बसबरिया गाउँपालिका"
          },
          {
            "en": "Bishnu Rural Municipality",
            "ne": "विष्णु गाउँपालिका"
          },
          {
            "en": "Brahmapuri Rural Municipality",
            "ne": "ब्रह्मपुरी गाउँपालिका"
          },
          {
            "en": "Chakraghatta Rural Municipality",
            "ne": "चक्रघट्टा गाउँपालिका"
          },
          {
            "en": "Chandranagar Rural Municipality",
            "ne": "चन्द्रनगर गाउँपालिका"
          },
          {
            "en": "Dhanakaul Rural Municipality",
            "ne": "धनकौल गाउँपालिका"
          },
          {
            "en": "Godaita Municipality",
            "ne": "गोडैता नगरपालिका"
          },
          {
            "en": "Haripur Municipality",
            "ne": "हरिपुर नगरपालिका"
          },
          {
            "en": "Haripurwa Municipality",
            "ne": "हरिपुर्वा नगरपालिका"
          },
          {
            "en": "Hariwan Municipality",
            "ne": "हरिवन नगरपालिका"
          },
          {
            "en": "Ishworpur Municipality",
            "ne": "ईश्वरपुर नगरपालिका"
          },
          {
            "en": "Kabilashi Municipality",
            "ne": "कविलासी नगरपालिका"
          },
          {
            "en": "Kaudena Rural Municipality",
            "ne": "कौडेना गाउँपालिका"
          },
          {
            "en": "Lalbandi Municipality",
            "ne": "लालबन्दी नगरपालिका"
          },
          {
            "en": "Malangawa Municipality",
            "ne": "मलंगवा नगरपालिका"
          },
          {
            "en": "Parsa Rural Municipality",
            "ne": "पर्सा गाउँपालिका"
          },
          {
            "en": "Ramnagar Rural Municipality",
            "ne": "रामनगर गाउँपालिका"
          }
        ]
      },
      {
        "en": "Siraha",
        "ne": "सिराहा",
        "municipalities": [
          {
            "en": "Arnama Rural Municipality",
            "ne": "अर्नमा गाउँपालिका"
          },
          {
            "en": "Aurahi Rural Municipality",
            "ne": "औरही गाउँपालिका"
          },
          {
            "en": "Bariyarpatti Rural Municipality",
            "ne": "बरियारपट्टी गाउँपालिका"
          },
          {
            "en": "Bhagawanpur Rural Municipality",
            "ne": "भगवानपुर गाउँपालिका"
          },
          {
            "en": "Bishnupur Rural Municipality",
            "ne": "विष्णुपुर गाउँपालिका"
          },
          {
            "en": "Dhangadhimai Municipality",
            "ne": "धनगढीमाई नगरपालिका"
          },
          {
            "en": "Golbazar Municipality",
            "ne": "गोलबजार नगरपालिका"
          },
          {
            "en": "Kalyanpur Municipality",
            "ne": "कल्याणपुर नगरपालिका"
          },
          {
            "en": "Karjanha Municipality",
            "ne": "कर्जन्हा नगरपालिका"
          },
          {
            "en": "Lahan Municipality",
            "ne": "लहान नगरपालिका"
          },
          {
            "en": "Laxmipur Patari Rural Municipality",
            "ne": "लक्ष्मीपुर पतारी गाउँपालिका"
          },
          {
            "en": "Mirchaiya Municipality",
            "ne": "मिर्चैया नगरपालिका"
          },
          {
            "en": "Naraha Rural Municipality",
            "ne": "नरहा गाउँपालिका"
          },
          {
            "en": "Nawarajpur Rural Municipality",
            "ne": "नवराजपुर गाउँपालिका"
          },
          {
            "en": "Sakhuwa Nankarkatti Rural Municipality",
            "ne": "सखुवानान्कारकट्टी गाउँपालिका"
          },
          {
            "en": "Siraha Municipality",
            "ne": "सिरहा नगरपालिका"
          },
          {
            "en": "Sukhipur Municipality",
            "ne": "सुखीपुर नगरपालिका"
          }
        ]
      }
    ]
  },
  {
    "province": "Bagmati",
    "provinceNe": "बागमती प्रदेश",
    "districts": [
      {
        "en": "Bhaktapur",
        "ne": "भक्तपुर",
        "municipalities": [
          {
            "en": "Bhaktapur Municipality",
            "ne": "भक्तपुर नगरपालिका"
          },
          {
            "en": "Changunarayan Municipality",
            "ne": "चाँगुनारायण नगरपालिका"
          },
          {
            "en": "Madhyapur Thimi Municipality",
            "ne": "मध्यपुर थिमी नगरपालिका"
          },
          {
            "en": "Suryabinayak Municipality",
            "ne": "सूर्यविनायक नगरपालिका"
          }
        ]
      },
      {
        "en": "Chitawan",
        "ne": "चितवन",
        "municipalities": [
          {
            "en": "Bharatpur Metropolitan City",
            "ne": "भरतपुर महानगरपालिका"
          },
          {
            "en": "Ichchha Kamana Rural Municipality",
            "ne": "इच्छाकामना गाउँपालिका"
          },
          {
            "en": "Kalika Municipality",
            "ne": "कालिका नगरपालिका"
          },
          {
            "en": "Khairahani Municipality",
            "ne": "खैरहनी नगरपालिका"
          },
          {
            "en": "Madi Municipality",
            "ne": "मादी नगरपालिका"
          },
          {
            "en": "Rapti Municipality",
            "ne": "राप्ती नगरपालिका"
          },
          {
            "en": "Ratnanagar Municipality",
            "ne": "रत्ननगर नगरपालिका"
          }
        ]
      },
      {
        "en": "Dhading",
        "ne": "धादिङ",
        "municipalities": [
          {
            "en": "Benighat Rorang Rural Municipality",
            "ne": "बेनीघाट रोराङ्ग गाउँपालिका"
          },
          {
            "en": "Dhunibenshi Municipality",
            "ne": "धुनीबेंशी नगरपालिका"
          },
          {
            "en": "Gajuri Rural Municipality",
            "ne": "गजुरी गाउँपालिका"
          },
          {
            "en": "Galchhi Rural Municipality",
            "ne": "गल्छी गाउँपालिका"
          },
          {
            "en": "Ganga Jamuna Rural Municipality",
            "ne": "गंङ्गा जमुना गाउँपालिका"
          },
          {
            "en": "Jwalamukhi Rural Municipality",
            "ne": "ज्वालामूखी गाउँपालिका"
          },
          {
            "en": "Khaniyabas Rural Municipality",
            "ne": "खनियाबास गाउँपालिका"
          },
          {
            "en": "Netrawati Dabjong Rural Municipality",
            "ne": "नेत्रावती डबजोङ गाउँपालिका"
          },
          {
            "en": "Nilkhantha Municipality",
            "ne": "नीलकण्ठ नगरपालिका"
          },
          {
            "en": "Rubi Valley Rural Municipality",
            "ne": "रुबी भ्याली गाउँपालिका"
          },
          {
            "en": "Siddhalek Rural Municipality",
            "ne": "सिद्धलेक गाउँपालिका"
          },
          {
            "en": "Thakre Rural Municipality",
            "ne": "थाक्रे गाउँपालिका"
          },
          {
            "en": "Tripurasundari Rural Municipality",
            "ne": "त्रिपुरासुन्दरी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Dolakha",
        "ne": "दोलखा",
        "municipalities": [
          {
            "en": "Baiteshwor Rural Municipality",
            "ne": "बैतेश्वर गाउँपालिका"
          },
          {
            "en": "Bhimeshwor Municipality",
            "ne": "भिमेश्वर नगरपालिका"
          },
          {
            "en": "Bigu Rural Municipality",
            "ne": "विगु गाउँपालिका"
          },
          {
            "en": "Gaurishankar Rural Municipality",
            "ne": "गौरिशंकर गाउँपालिका"
          },
          {
            "en": "Jiri Municipality",
            "ne": "जिरी नगरपालिका"
          },
          {
            "en": "Kalinchowk Rural Municipality",
            "ne": "कालिन्चोक गाउँपालिका"
          },
          {
            "en": "Melung Rural Municipality",
            "ne": "मेलुङ गाउँपालिका"
          },
          {
            "en": "Shailung Rural Municipality",
            "ne": "शैलुङ गाउँपालिका"
          },
          {
            "en": "Tamakoshi Rural Municipality",
            "ne": "तामाकोशी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Kathmandu",
        "ne": "काठमाडौँ",
        "municipalities": [
          {
            "en": "Budhanilkhantha Municipality",
            "ne": "बुढानिलकण्ठ नगरपालिका"
          },
          {
            "en": "Chandragiri Municipality",
            "ne": "चन्द्रागिरी नगरपालिका"
          },
          {
            "en": "Dakshinkali Municipality",
            "ne": "दक्षिणकाली नगरपालिका"
          },
          {
            "en": "Gokarneshwor Municipality",
            "ne": "गोकर्णेश्वर नगरपालिका"
          },
          {
            "en": "Kageshwori Manahara Municipality",
            "ne": "कागेश्वरी मनहरा नगरपालिका"
          },
          {
            "en": "Kathmandu Metropolitan City",
            "ne": "काठमाडौं महानगरपालिका"
          },
          {
            "en": "Kirtipur Municipality",
            "ne": "किर्तिपुर नगरपालिका"
          },
          {
            "en": "Nagarjun Municipality",
            "ne": "नागार्जुन नगरपालिका"
          },
          {
            "en": "Shankharapur Municipality",
            "ne": "शङ्खरापुर नगरपालिका"
          },
          {
            "en": "Tarakeshwor Municipality",
            "ne": "तारकेश्वर नगरपालिका"
          },
          {
            "en": "Tokha Municipality",
            "ne": "टोखा नगरपालिका"
          }
        ]
      },
      {
        "en": "Kavrepalanchok",
        "ne": "काभ्रेपलाञ्चोक",
        "municipalities": [
          {
            "en": "Banepa Municipality",
            "ne": "बनेपा नगरपालिका"
          },
          {
            "en": "Bethanchowk Rural Municipality",
            "ne": "बेथानचोक गाउँपालिका"
          },
          {
            "en": "Bhumlu Rural Municipality",
            "ne": "भुम्लु गाउँपालिका"
          },
          {
            "en": "Chauri Deurali Rural Municipality",
            "ne": "चौरी देउराली गाउँपालिका"
          },
          {
            "en": "Dhulikhel Municipality",
            "ne": "धुलिखेल नगरपालिका"
          },
          {
            "en": "Khanikhola Rural Municipality",
            "ne": "खानीखोला गाउँपालिका"
          },
          {
            "en": "Mahabharat Rural Municipality",
            "ne": "महाभारत गाउँपालिका"
          },
          {
            "en": "Mandan Deupur Municipality",
            "ne": "मण्डन देउपुर नगरपालिका"
          },
          {
            "en": "Namobuddha Municipality",
            "ne": "नमोबुद्ध नगरपालिका"
          },
          {
            "en": "Panauti Municipality",
            "ne": "पनौती नगरपालिका"
          },
          {
            "en": "Panchkhal Municipality",
            "ne": "पाँचखाल नगरपालिका"
          },
          {
            "en": "Roshi Rural Municipality",
            "ne": "रोशी गाउँपालिका"
          },
          {
            "en": "Temal Rural Municipality",
            "ne": "तेमाल गाउँपालिका"
          }
        ]
      },
      {
        "en": "Lalitpur",
        "ne": "ललितपुर",
        "municipalities": [
          {
            "en": "Bagmati Rural Municipality",
            "ne": "बागमती गाउँपालिका"
          },
          {
            "en": "Godawari Municipality",
            "ne": "गोदावरी नगरपालिका"
          },
          {
            "en": "Konjyosom Rural Municipality",
            "ne": "कोन्ज्योसोम गाउँपालिका"
          },
          {
            "en": "Lalitpur Metropolitan City",
            "ne": "ललितपुर महानगरपालिका"
          },
          {
            "en": "Mahalaxmi Municipality",
            "ne": "महालक्ष्मी नगरपालिका"
          },
          {
            "en": "Mahankal Rural Municipality",
            "ne": "महाङ्काल गाउँपालिका"
          }
        ]
      },
      {
        "en": "Makwanpur",
        "ne": "मकवानपुर",
        "municipalities": [
          {
            "en": "Bagmati Rural Municipality",
            "ne": "बागमती गाउँपालिका"
          },
          {
            "en": "Bakaiya Rural Municipality",
            "ne": "बकैया गाउँपालिका"
          },
          {
            "en": "Bhimphedi Rural Municipality",
            "ne": "भीमफेदी गाउँपालिका"
          },
          {
            "en": "Hetauda Sub-Metropolitan City",
            "ne": "हेटौंडा उपमहानगरपालिका"
          },
          {
            "en": "Indrasarowar Rural Municipality",
            "ne": "ईन्द्र सरोवर गाउँपालिका"
          },
          {
            "en": "Kailash Rural Municipality",
            "ne": "कैलाश गाउँपालिका"
          },
          {
            "en": "Makawanpurgadhi Rural Municipality",
            "ne": "मकवानपुरगढी गाउँपालिका"
          },
          {
            "en": "Manahari Rural Municipality",
            "ne": "मनहरी गाउँपालिका"
          },
          {
            "en": "Raksirang Rural Municipality",
            "ne": "राक्सिराङ्ग गाउँपालिका"
          },
          {
            "en": "Thaha Municipality",
            "ne": "थाहा नगरपालिका"
          }
        ]
      },
      {
        "en": "Nuwakot",
        "ne": "नुवाकोट",
        "municipalities": [
          {
            "en": "Belkotgadhi Municipality",
            "ne": "बेलकोटगढी नगरपालिका"
          },
          {
            "en": "Bidur Municipality",
            "ne": "विदुर नगरपालिका"
          },
          {
            "en": "Dupcheshwor Rural Municipality",
            "ne": "दुप्चेश्वर गाउँपालिका"
          },
          {
            "en": "Kakani Rural Municipality",
            "ne": "ककनी गाउँपालिका"
          },
          {
            "en": "Kispang Rural Municipality",
            "ne": "किस्पाङ गाउँपालिका"
          },
          {
            "en": "Likhu Rural Municipality",
            "ne": "लिखु गाउँपालिका"
          },
          {
            "en": "Myagang Rural Municipality",
            "ne": "म्यागङ गाउँपालिका"
          },
          {
            "en": "Panchakanya Rural Municipality",
            "ne": "पञ्चकन्या गाउँपालिका"
          },
          {
            "en": "Shivapuri Rural Municipality",
            "ne": "शिवपुरी गाउँपालिका"
          },
          {
            "en": "Suryagadhi Rural Municipality",
            "ne": "सुर्यगढी गाउँपालिका"
          },
          {
            "en": "Tadi Rural Municipality",
            "ne": "तादी गाउँपालिका"
          },
          {
            "en": "Tarakeshwor Rural Municipality",
            "ne": "तारकेश्वर गाउँपालिका"
          }
        ]
      },
      {
        "en": "Ramechhap",
        "ne": "रामेछाप",
        "municipalities": [
          {
            "en": "Doramba Rural Municipality",
            "ne": "दोरम्बा गाउँपालिका"
          },
          {
            "en": "Gokulganga Rural Municipality",
            "ne": "गोकुलगङ्गा गाउँपालिका"
          },
          {
            "en": "Khandadevi Rural Municipality",
            "ne": "खाँडादेवी गाउँपालिका"
          },
          {
            "en": "Likhu Tamakoshi Rural Municipality",
            "ne": "लिखु तामाकोशी गाउँपालिका"
          },
          {
            "en": "Manthali Municipality",
            "ne": "मन्थली नगरपालिका"
          },
          {
            "en": "Ramechhap Municipality",
            "ne": "रामेछाप नगरपालिका"
          },
          {
            "en": "Sunapati Rural Municipality",
            "ne": "सुनापती गाउँपालिका"
          },
          {
            "en": "Umakunda Rural Municipality",
            "ne": "उमाकुण्ड गाउँपालिका"
          }
        ]
      },
      {
        "en": "Rasuwa",
        "ne": "रसुवा",
        "municipalities": [
          {
            "en": "Aamachhodingmo Rural Municipality",
            "ne": "आमाछोदिङमो गाउँपालिका"
          },
          {
            "en": "Gosaikunda Rural Municipality",
            "ne": "गोसाइकुण्ड गाउँपालिका"
          },
          {
            "en": "Kalika Rural Municipality",
            "ne": "कालिका गाउँपालिका"
          },
          {
            "en": "Naukunda Rural Municipality",
            "ne": "नौकुण्ड गाउँपालिका"
          },
          {
            "en": "Uttargaya Rural Municipality",
            "ne": "उत्तरगया गाउँपालिका"
          }
        ]
      },
      {
        "en": "Sindhuli",
        "ne": "सिन्धुली",
        "municipalities": [
          {
            "en": "Dudhouli Municipality",
            "ne": "दुधौली नगरपालिका"
          },
          {
            "en": "Ghyanglekha Rural Municipality",
            "ne": "ध्याङलेख गाउँपालिका"
          },
          {
            "en": "Golanjor Rural Municipality",
            "ne": "गोलन्जोर गाउँपालिका"
          },
          {
            "en": "Hariharpurgaghi Rural Municipality",
            "ne": "हरिहरपुरगढी गाउँपालिका"
          },
          {
            "en": "Kamalamai Municipality",
            "ne": "कमलामाई नगरपालिका"
          },
          {
            "en": "Marin Rural Municipality",
            "ne": "मरिण गाउँपालिका"
          },
          {
            "en": "Phikkal Rural Municipality",
            "ne": "फिक्कल गाउँपालिका"
          },
          {
            "en": "Sunkoshi Rural Municipality",
            "ne": "सुनकोशी गाउँपालिका"
          },
          {
            "en": "Tinpatan Rural Municipality",
            "ne": "तिनपाटन गाउँपालिका"
          }
        ]
      },
      {
        "en": "Sindhupalchok",
        "ne": "सिन्धुपाल्चोक",
        "municipalities": [
          {
            "en": "Bahrabise Municipality",
            "ne": "बाह्रबिसे नगरपालिका"
          },
          {
            "en": "Balephi Rural Municipality",
            "ne": "बलेफी गाउँपालिका"
          },
          {
            "en": "Bhotekoshi Rural Municipality",
            "ne": "भोटेकोशी गाउँपालिका"
          },
          {
            "en": "Choutara Sangachowkgadhi Municipality",
            "ne": "चौतारा साँगाचोकगढी नगरपालिका"
          },
          {
            "en": "Helambu Rural Municipality",
            "ne": "हेलम्बु गाउँपालिका"
          },
          {
            "en": "Indrawoti Rural Municipality",
            "ne": "ईन्द्रावती गाउँपालिका"
          },
          {
            "en": "Jugal Rural Municipality",
            "ne": "जुगल गाउँपालिका"
          },
          {
            "en": "Lisankhu Pakhar Rural Municipality",
            "ne": "लिसंखु पाखर गाउँपालिका"
          },
          {
            "en": "Melamchi Municipality",
            "ne": "मेलम्ची नगरपालिका"
          },
          {
            "en": "Panchpokhari Thangpal Rural Municipality",
            "ne": "पाँचपोखरी थाङपाल गाउँपालिका"
          },
          {
            "en": "Sunkoshi Rural Municipality",
            "ne": "सुनकोशी गाउँपालिका"
          },
          {
            "en": "Tripurasundari Rural Municipality",
            "ne": "त्रिपुरासुन्दरी गाउँपालिका"
          }
        ]
      }
    ]
  },
  {
    "province": "Gandaki",
    "provinceNe": "गण्डकी प्रदेश",
    "districts": [
      {
        "en": "Baglung",
        "ne": "बाग्लुङ",
        "municipalities": [
          {
            "en": "Badigad Rural Municipality",
            "ne": "वडिगाड गाउँपालिका"
          },
          {
            "en": "Baglung Municipality",
            "ne": "बागलुङ नगरपालिका"
          },
          {
            "en": "Bareng Rural Municipality",
            "ne": "वरेङ गाउँपालिका"
          },
          {
            "en": "Dhorpatan Municipality",
            "ne": "ढोरपाटन नगरपालिका"
          },
          {
            "en": "Galkot Municipality",
            "ne": "गल्कोट नगरपालिका"
          },
          {
            "en": "Jaimuni Municipality",
            "ne": "जैमूनी नगरपालिका"
          },
          {
            "en": "Kathekhola Rural Municipality",
            "ne": "काठेखोला गाउँपालिका"
          },
          {
            "en": "Nisikhola Rural Municipality",
            "ne": "निसीखोला गाउँपालिका"
          },
          {
            "en": "Tamankhola Rural Municipality",
            "ne": "तमानखोला गाउँपालिका"
          },
          {
            "en": "Tarakhola Rural Municipality",
            "ne": "ताराखोला गाउँपालिका"
          }
        ]
      },
      {
        "en": "Gorkha",
        "ne": "गोर्खा",
        "municipalities": [
          {
            "en": "Aarughat Rural Municipality",
            "ne": "आरूघाट गाउँपालिका"
          },
          {
            "en": "Ajirkot Rural Municipality",
            "ne": "अजिरकोट गाउँपालिका"
          },
          {
            "en": "Barpak Sulikot Rural Municipality",
            "ne": "बारपाक सुलीकोट गाउँपालिका"
          },
          {
            "en": "Bhimsenthapa Rural Municipality",
            "ne": "भिमसेन थापा गाउँपालिका"
          },
          {
            "en": "Chumanubri Rural Municipality",
            "ne": "चुमनुब्री गाउँपालिका"
          },
          {
            "en": "Dharche Rural Municipality",
            "ne": "धार्चे गाउँपालिका"
          },
          {
            "en": "Gandaki Rural Municipality",
            "ne": "गण्डकी गाउँपालिका"
          },
          {
            "en": "Gorkha Municipality",
            "ne": "गोरखा नगरपालिका"
          },
          {
            "en": "Palungtar Municipality",
            "ne": "पालुङटार नगरपालिका"
          },
          {
            "en": "Shahid Lakhan Rural Municipality",
            "ne": "शहिद लखन गाउँपालिका"
          },
          {
            "en": "Siranchowk Rural Municipality",
            "ne": "सिरानचोक गाउँपालिका"
          }
        ]
      },
      {
        "en": "Kaski",
        "ne": "कास्की",
        "municipalities": [
          {
            "en": "Annapurna Rural Municipality",
            "ne": "अन्नपुर्ण गाउँपालिका"
          },
          {
            "en": "Machhapuchchhre Rural Municipality",
            "ne": "माछापुच्छ्रे गाउँपालिका"
          },
          {
            "en": "Madi Rural Municipality",
            "ne": "मादी गाउँपालिका"
          },
          {
            "en": "Pokhara Metropolitan City",
            "ne": "पोखरा महानगरपालिका"
          },
          {
            "en": "Rupa Rural Municipality",
            "ne": "रूपा गाउँपालिका"
          }
        ]
      },
      {
        "en": "Lamjung",
        "ne": "लम्जुङ",
        "municipalities": [
          {
            "en": "Bensishahar Municipality",
            "ne": "बेँसीशहर नगरपालिका"
          },
          {
            "en": "Dordi Rural Municipality",
            "ne": "दोर्दी गाउँपालिका"
          },
          {
            "en": "Dudhapokhari Rural Municipality",
            "ne": "दुधपोखरी गाउँपालिका"
          },
          {
            "en": "Kwhola Sothar Rural Municipality",
            "ne": "क्ब्होलासोथार गाउँपालिका"
          },
          {
            "en": "Madhya Nepal Municipality",
            "ne": "मध्यनेपाल नगरपालिका"
          },
          {
            "en": "Marshyangdi Rural Municipality",
            "ne": "मस्र्याङ्गदी गाउँपालिका"
          },
          {
            "en": "Rainas Municipality",
            "ne": "रार्इनास नगरपालिका"
          },
          {
            "en": "Sundarbazar Municipality",
            "ne": "सुन्दरबजार नगरपालिका"
          }
        ]
      },
      {
        "en": "Manang",
        "ne": "मनाङ",
        "municipalities": [
          {
            "en": "Chame Rural Municipality",
            "ne": "चामे गाउँपालिका"
          },
          {
            "en": "Narpa Bhumi Rural Municipality",
            "ne": "नार्पा भूमी गाउँपालिका"
          },
          {
            "en": "Nason Rural Municipality",
            "ne": "नासोँ गाउँपालिका"
          },
          {
            "en": "Ngisyang Rural Municipality",
            "ne": "मनाङ ङिस्याङ गाउँपालिका"
          }
        ]
      },
      {
        "en": "Mustang",
        "ne": "मुस्ताङ",
        "municipalities": [
          {
            "en": "Gharpajhong Rural Municipality",
            "ne": "घरपझोङ गाउँपालिका"
          },
          {
            "en": "Lo Ghekar Damodarkunda Rural Municipality",
            "ne": "लो-घेकर दामोदरकुण्ड गाउँपालिका"
          },
          {
            "en": "Lomanthang Rural Municipality",
            "ne": "लोमन्थाङ गाउँपालिका"
          },
          {
            "en": "Thasang Rural Municipality",
            "ne": "थासाङ गाउँपालिका"
          },
          {
            "en": "Varagung Muktichhetra Rural Municipality",
            "ne": "वारागुङ मुक्तिक्षेत्र गाउँपालिका"
          }
        ]
      },
      {
        "en": "Myagdi",
        "ne": "म्याग्दी",
        "municipalities": [
          {
            "en": "Annapurna Rural Municipality",
            "ne": "अन्नपुर्ण गाउँपालिका"
          },
          {
            "en": "Beni Municipality",
            "ne": "बेनी नगरपालिका"
          },
          {
            "en": "Dhawalagiri Rural Municipality",
            "ne": "धवलागिरी गाउँपालिका"
          },
          {
            "en": "Malika Rural Municipality",
            "ne": "मालिका गाउँपालिका"
          },
          {
            "en": "Mangala Rural Municipality",
            "ne": "मंगला गाउँपालिका"
          },
          {
            "en": "Raghuganga Rural Municipality",
            "ne": "रघुगंगा गाउँपालिका"
          }
        ]
      },
      {
        "en": "Nawalparasi East",
        "ne": "पूर्वी नवलपरासी",
        "municipalities": [
          {
            "en": "Baudikali Rural Municipality",
            "ne": "बौदीकाली गाउँपालिका"
          },
          {
            "en": "Binayi Tribeni Rural Municipality",
            "ne": "बिनयी त्रिवेणी गाउँपालिका"
          },
          {
            "en": "Bulingtar Rural Municipality",
            "ne": "बुलिङटार गाउँपालिका"
          },
          {
            "en": "Devchuli Municipality",
            "ne": "देवचुली नगरपालिका"
          },
          {
            "en": "Gaidakot Municipality",
            "ne": "गैडाकोट नगरपालिका"
          },
          {
            "en": "Hupsekot Rural Municipality",
            "ne": "हुप्सेकोट गाउँपालिका"
          },
          {
            "en": "Kawasoti Municipality",
            "ne": "कावासोती नगरपालिका"
          },
          {
            "en": "Madhya Bindu Municipality",
            "ne": "मध्यबिन्दु नगरपालिका"
          }
        ]
      },
      {
        "en": "Parbat",
        "ne": "पर्वत",
        "municipalities": [
          {
            "en": "Bihadi Rural Municipality",
            "ne": "विहादी गाउँपालिका"
          },
          {
            "en": "Jaljala Rural Municipality",
            "ne": "जलजला गाउँपालिका"
          },
          {
            "en": "Kushma Municipality",
            "ne": "कुश्मा नगरपालिका"
          },
          {
            "en": "Mahashila Rural Municipality",
            "ne": "महाशिला गाउँपालिका"
          },
          {
            "en": "Modi Rural Municipality",
            "ne": "मोदी गाउँपालिका"
          },
          {
            "en": "Paiyu Rural Municipality",
            "ne": "पैयुं गाउँपालिका"
          },
          {
            "en": "Phalebas Municipality",
            "ne": "फलेवास नगरपालिका"
          }
        ]
      },
      {
        "en": "Syangja",
        "ne": "स्याङ्जा",
        "municipalities": [
          {
            "en": "Aandhikhola Rural Municipality",
            "ne": "आँधीखोला गाउँपालिका"
          },
          {
            "en": "Arjun Choupari Rural Municipality",
            "ne": "अर्जुनचौपारी गाउँपालिका"
          },
          {
            "en": "Bhirkot Municipality",
            "ne": "भिरकोट नगरपालिका"
          },
          {
            "en": "Biruwa Rural Municipality",
            "ne": "विरुवा गाउँपालिका"
          },
          {
            "en": "Chapakot Municipality",
            "ne": "चापाकोट नगरपालिका"
          },
          {
            "en": "Galyang Municipality",
            "ne": "गल्याङ नगरपालिका"
          },
          {
            "en": "Harinas Rural Municipality",
            "ne": "हरीनास गाउँपालिका"
          },
          {
            "en": "Kaligandaki Rural Municipality",
            "ne": "कालीगण्डकी गाउँपालिका"
          },
          {
            "en": "Phedikhola Rural Municipality",
            "ne": "फेदीखोला गाउँपालिका"
          },
          {
            "en": "Putalibazar Municipality",
            "ne": "पुतलीबजार नगरपालिका"
          },
          {
            "en": "Walling Municipality",
            "ne": "वालिङ्ग नगरपालिका"
          }
        ]
      },
      {
        "en": "Tanahu",
        "ne": "तनहुँ",
        "municipalities": [
          {
            "en": "Aanbu Khaireni Rural Municipality",
            "ne": "आँबुखैरेनी गाउँपालिका"
          },
          {
            "en": "Bandipur Rural Municipality",
            "ne": "बन्दिपुर गाउँपालिका"
          },
          {
            "en": "Bhanu Municipality",
            "ne": "भानु नगरपालिका"
          },
          {
            "en": "Bhimad Municipality",
            "ne": "भिमाद नगरपालिका"
          },
          {
            "en": "Byas Municipality",
            "ne": "व्याँस नगरपालिका"
          },
          {
            "en": "Devghat Rural Municipality",
            "ne": "देवघाट गाउँपालिका"
          },
          {
            "en": "Ghiring Rural Municipality",
            "ne": "घिरिङ गाउँपालिका"
          },
          {
            "en": "Myagde Rural Municipality",
            "ne": "म्याग्दे गाउँपालिका"
          },
          {
            "en": "Rhishing Rural Municipality",
            "ne": "ऋषिंङ्ग गाउँपालिका"
          },
          {
            "en": "Shuklagandaki Municipality",
            "ne": "शुक्लागण्डकी नगरपालिका"
          }
        ]
      }
    ]
  },
  {
    "province": "Lumbini",
    "provinceNe": "लुम्बिनी प्रदेश",
    "districts": [
      {
        "en": "Arghakhanchi",
        "ne": "अर्घाखाँची",
        "municipalities": [
          {
            "en": "Bhumikasthan Municipality",
            "ne": "भूमिकास्थान नगरपालिका"
          },
          {
            "en": "Chhatradev Rural Municipality",
            "ne": "छत्रदेव गाउँपालिका"
          },
          {
            "en": "Malarani Rural Municipality",
            "ne": "मालारानी गाउँपालिका"
          },
          {
            "en": "Panini Rural Municipality",
            "ne": "पाणिनी गाउँपालिका"
          },
          {
            "en": "Sandhikharka Municipality",
            "ne": "सन्धिखर्क नगरपालिका"
          },
          {
            "en": "Shitaganga Municipality",
            "ne": "शितगंगा नगरपालिका"
          }
        ]
      },
      {
        "en": "Banke",
        "ne": "बाँके",
        "municipalities": [
          {
            "en": "Baijanath Rural Municipality",
            "ne": "बैजनाथ गाउँपालिका"
          },
          {
            "en": "Duduwa Rural Municipality",
            "ne": "डुडुवा गाउँपालिका"
          },
          {
            "en": "Janaki Rural Municipality",
            "ne": "जानकी गाउँपालिका"
          },
          {
            "en": "Khajura Rural Municipality",
            "ne": "खजुरा गाउँपालिका"
          },
          {
            "en": "Kohalpur Municipality",
            "ne": "कोहलपुर नगरपालिका"
          },
          {
            "en": "Narainapur Rural Municipality",
            "ne": "नरैनापुर गाउँपालिका"
          },
          {
            "en": "Nepalganj Sub-Metropolitan City",
            "ne": "नेपालगञ्ज उपमहानगरपालिका"
          },
          {
            "en": "Rapti Sonari Rural Municipality",
            "ne": "राप्ती सोनारी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Bardiya",
        "ne": "बर्दिया",
        "municipalities": [
          {
            "en": "Badhaiyatal Rural Municipality",
            "ne": "बढैयाताल गाउँपालिका"
          },
          {
            "en": "Bansgadhi Municipality",
            "ne": "बासगढी नगरपालिका"
          },
          {
            "en": "Barbardiya Municipality",
            "ne": "बारबर्दिया नगरपालिका"
          },
          {
            "en": "Geruwa Rural Municipality",
            "ne": "गेरुवा गाउँपालिका"
          },
          {
            "en": "Gulariya Municipality",
            "ne": "गुलरिया नगरपालिका"
          },
          {
            "en": "Madhuwan Municipality",
            "ne": "मधुवन नगरपालिका"
          },
          {
            "en": "Rajapur Municipality",
            "ne": "राजापुर नगरपालिका"
          },
          {
            "en": "Thakurbaba Municipality",
            "ne": "ठाकुरबाबा नगरपालिका"
          }
        ]
      },
      {
        "en": "Dang",
        "ne": "दाङ",
        "municipalities": [
          {
            "en": "Babai Rural Municipality",
            "ne": "बबई गाउँपालिका"
          },
          {
            "en": "Bangalachuli Rural Municipality",
            "ne": "बंगलाचुली गाउँपालिका"
          },
          {
            "en": "Dangisharan Rural Municipality",
            "ne": "दंगीशरण गाउँपालिका"
          },
          {
            "en": "Gadhawa Rural Municipality",
            "ne": "गढवा गाउँपालिका"
          },
          {
            "en": "Ghorahi Sub-Metropolitan City",
            "ne": "घोराही उपमहानगरपालिका"
          },
          {
            "en": "Lamahi Municipality",
            "ne": "लमही नगरपालिका"
          },
          {
            "en": "Rajpur Rural Municipality",
            "ne": "राजपुर गाउँपालिका"
          },
          {
            "en": "Rapti Rural Municipality",
            "ne": "राप्ती गाउँपालिका"
          },
          {
            "en": "Shantinagar Rural Municipality",
            "ne": "शान्तिनगर गाउँपालिका"
          },
          {
            "en": "Tulsipur Sub-Metropolitan City",
            "ne": "तुलसीपुर उपमहानगरपालिका"
          }
        ]
      },
      {
        "en": "Gulmi",
        "ne": "गुल्मी",
        "municipalities": [
          {
            "en": "Chandrakot Rural Municipality",
            "ne": "चन्द्रकोट गाउँपालिका"
          },
          {
            "en": "Chhatrakot Rural Municipality",
            "ne": "छत्रकोट गाउँपालिका"
          },
          {
            "en": "Dhurkot Rural Municipality",
            "ne": "धुर्कोट गाउँपालिका"
          },
          {
            "en": "Gulmi Durbar Rural Municipality",
            "ne": "गुल्मीदरवार गाउँपालिका"
          },
          {
            "en": "Isma Rural Municipality",
            "ne": "ईस्मा गाउँपालिका"
          },
          {
            "en": "Kali Gandaki Rural Municipality",
            "ne": "कालिगण्डकी गाउँपालिका"
          },
          {
            "en": "Madane Rural Municipality",
            "ne": "मदाने गाउँपालिका"
          },
          {
            "en": "Malika Rural Municipality",
            "ne": "मालिका गाउँपालिका"
          },
          {
            "en": "Musikot Municipality",
            "ne": "मुसिकोट नगरपालिका"
          },
          {
            "en": "Resunga Municipality",
            "ne": "रेसुङ्गा नगरपालिका"
          },
          {
            "en": "Ruruchhetra Rural Municipality",
            "ne": "रुरुक्षेत्र गाउँपालिका"
          },
          {
            "en": "Satyawoti Rural Municipality",
            "ne": "सत्यवती गाउँपालिका"
          }
        ]
      },
      {
        "en": "Kapilbastu",
        "ne": "कपिलवस्तु",
        "municipalities": [
          {
            "en": "Banganga Municipality",
            "ne": "बाणगंगा नगरपालिका"
          },
          {
            "en": "Bijayanagar Rural Municipality",
            "ne": "विजयनगर गाउँपालिका"
          },
          {
            "en": "Buddhabhumi Municipality",
            "ne": "बुद्धभूमी नगरपालिका"
          },
          {
            "en": "Kapilbastu Municipality",
            "ne": "कपिलवस्तु नगरपालिका"
          },
          {
            "en": "Krishnanagar Municipality",
            "ne": "कृष्णनगर नगरपालिका"
          },
          {
            "en": "Maharajganj Municipality",
            "ne": "महाराजगंज नगरपालिका"
          },
          {
            "en": "Mayadevi Rural Municipality",
            "ne": "मायादेवी गाउँपालिका"
          },
          {
            "en": "Shivaraj Municipality",
            "ne": "शिवराज नगरपालिका"
          },
          {
            "en": "Shuddhodhan Rural Municipality",
            "ne": "शुद्धोधन गाउँपालिका"
          },
          {
            "en": "Yasodhara Rural Municipality",
            "ne": "यसोधरा गाउँपालिका"
          }
        ]
      },
      {
        "en": "Nawalparasi West",
        "ne": "पश्चिम नवलपरासी",
        "municipalities": [
          {
            "en": "Bardaghat Municipality",
            "ne": "बर्दघाट नगरपालिका"
          },
          {
            "en": "Palhinandan Rural Municipality",
            "ne": "पल्हीनन्दन गाउँपालिका"
          },
          {
            "en": "Pratapapur Rural Municipality",
            "ne": "प्रतापपुर गाउँपालिका"
          },
          {
            "en": "Ramgram Municipality",
            "ne": "रामग्राम नगरपालिका"
          },
          {
            "en": "Sarawal Rural Municipality",
            "ne": "सरावल गाउँपालिका"
          },
          {
            "en": "Sunawal Municipality",
            "ne": "सुनवल नगरपालिका"
          },
          {
            "en": "Susta Rural Municipality",
            "ne": "सुस्ता गाउँपालिका"
          }
        ]
      },
      {
        "en": "Palpa",
        "ne": "पाल्पा",
        "municipalities": [
          {
            "en": "Baganaskali Rural Municipality",
            "ne": "बगनासकाली गाउँपालिका"
          },
          {
            "en": "Mathagadhi Rural Municipality",
            "ne": "माथागढी गाउँपालिका"
          },
          {
            "en": "Nisdi Rural Municipality",
            "ne": "निस्दी गाउँपालिका"
          },
          {
            "en": "Purbakhola Rural Municipality",
            "ne": "पूर्वखोला गाउँपालिका"
          },
          {
            "en": "Rainadevi Chhahara Rural Municipality",
            "ne": "रैनादेवी छहरा गाउँपालिका"
          },
          {
            "en": "Rambha Rural Municipality",
            "ne": "रम्भा गाउँपालिका"
          },
          {
            "en": "Rampur Municipality",
            "ne": "रामपुर नगरपालिका"
          },
          {
            "en": "Ribdikot Rural Municipality",
            "ne": "रिब्दीकोट गाउँपालिका"
          },
          {
            "en": "Tansen Municipality",
            "ne": "तानसेन नगरपालिका"
          },
          {
            "en": "Tinau Rural Municipality",
            "ne": "तिनाउ गाउँपालिका"
          }
        ]
      },
      {
        "en": "Pyuthan",
        "ne": "प्यूठान",
        "municipalities": [
          {
            "en": "Aairawati Rural Municipality",
            "ne": "ऐरावती गाउँपालिका"
          },
          {
            "en": "Gaumukhi Rural Municipality",
            "ne": "गौमुखी गाउँपालिका"
          },
          {
            "en": "Jhimaruk Rural Municipality",
            "ne": "झिमरुक गाउँपालिका"
          },
          {
            "en": "Mallarani Rural Municipality",
            "ne": "मल्लरानी गाउँपालिका"
          },
          {
            "en": "Mandavi Rural Municipality",
            "ne": "माण्डवी गाउँपालिका"
          },
          {
            "en": "Naubahini Rural Municipality",
            "ne": "नौबहिनी गाउँपालिका"
          },
          {
            "en": "Pyuthan Municipality",
            "ne": "प्यूठान नगरपालिका"
          },
          {
            "en": "Sarumarani Rural Municipality",
            "ne": "सरुमारानी गाउँपालिका"
          },
          {
            "en": "Sworgadwari Municipality",
            "ne": "स्वर्गद्वारी नगरपालिका"
          }
        ]
      },
      {
        "en": "Rolpa",
        "ne": "रोल्पा",
        "municipalities": [
          {
            "en": "Gangadev Rural Municipality",
            "ne": "गंगादेव गाउँपालिका"
          },
          {
            "en": "Lungri Rural Municipality",
            "ne": "लुङ्ग्री गाउँपालिका"
          },
          {
            "en": "Madi Rural Municipality",
            "ne": "मादी गाउँपालिका"
          },
          {
            "en": "Pariwartan Rural Municipality",
            "ne": "परिवर्तन गाउँपालिका"
          },
          {
            "en": "Rolpa Municipality",
            "ne": "रोल्पा नगरपालिका"
          },
          {
            "en": "Runtigadhi Rural Municipality",
            "ne": "रुन्टीगढी गाउँपालिका"
          },
          {
            "en": "Sunchhahari Rural Municipality",
            "ne": "सुनछहरी गाउँपालिका"
          },
          {
            "en": "Sunil Smriti Rural Municipality",
            "ne": "सुनिल स्मृति गाउँपालिका"
          },
          {
            "en": "Thawang Rural Municipality",
            "ne": "थवाङ गाउँपालिका"
          },
          {
            "en": "Tribeni Rural Municipality",
            "ne": "त्रिवेणी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Rukum East",
        "ne": "पूर्वी रुकुम",
        "municipalities": [
          {
            "en": "Bhoome Rural Municipality",
            "ne": "भूमे गाउँपालिका"
          },
          {
            "en": "Putha Uttanganga Rural Municipality",
            "ne": "पुथा उत्तरगंगा गाउँपालिका"
          },
          {
            "en": "Sisne Rural Municipality",
            "ne": "सिस्ने गाउँपालिका"
          }
        ]
      },
      {
        "en": "Rupandehi",
        "ne": "रुपन्देही",
        "municipalities": [
          {
            "en": "Butwal Sub-Metropolitan City",
            "ne": "बुटवल उपमहानगरपालिका"
          },
          {
            "en": "Devdaha Municipality",
            "ne": "देवदह नगरपालिका"
          },
          {
            "en": "Gaidahawa Rural Municipality",
            "ne": "गैडहवा गाउँपालिका"
          },
          {
            "en": "Kanchan Rural Municipality",
            "ne": "कञ्चन गाउँपालिका"
          },
          {
            "en": "Kotahimai Rural Municipality",
            "ne": "कोटहीमाई गाउँपालिका"
          },
          {
            "en": "Lumbini Sanskritik Municipality",
            "ne": "लुम्बिनी सांस्कृतिक नगरपालिका"
          },
          {
            "en": "Marchawari Rural Municipality",
            "ne": "मर्चवारी गाउँपालिका"
          },
          {
            "en": "Mayadevi Rural Municipality",
            "ne": "मायादेवी गाउँपालिका"
          },
          {
            "en": "Om Satiya Rural Municipality",
            "ne": "ओमसतीया गाउँपालिका"
          },
          {
            "en": "Rohini Rural Municipality",
            "ne": "रोहिणी गाउँपालिका"
          },
          {
            "en": "Sainamaina Municipality",
            "ne": "सैनामैना नगरपालिका"
          },
          {
            "en": "Sammarimai Rural Municipality",
            "ne": "सम्मरीमाई गाउँपालिका"
          },
          {
            "en": "Siddharthanagar Municipality",
            "ne": "सिद्धार्थनगर नगरपालिका"
          },
          {
            "en": "Siyari Rural Municipality",
            "ne": "सियारी गाउँपालिका"
          },
          {
            "en": "Suddhodhan Rural Municipality",
            "ne": "सुद्धोधन गाउँपालिका"
          },
          {
            "en": "Tilottama Municipality",
            "ne": "तिलोत्तमा नगरपालिका"
          }
        ]
      }
    ]
  },
  {
    "province": "Karnali",
    "provinceNe": "कर्णाली प्रदेश",
    "districts": [
      {
        "en": "Dailekh",
        "ne": "दैलेख",
        "municipalities": [
          {
            "en": "Aathbis Municipality",
            "ne": "आठबीस नगरपालिका"
          },
          {
            "en": "Bhagawatimai Rural Municipality",
            "ne": "भगवतीमाई गाउँपालिका"
          },
          {
            "en": "Bhairabi Rural Municipality",
            "ne": "भैरवी गाउँपालिका"
          },
          {
            "en": "Chamunda Bindrasaini Municipality",
            "ne": "चामुण्डा विन्द्रासैनी नगरपालिका"
          },
          {
            "en": "Dullu Municipality",
            "ne": "दुल्लु नगरपालिका"
          },
          {
            "en": "Dungeshwor Rural Municipality",
            "ne": "डुंगेश्वर गाउँपालिका"
          },
          {
            "en": "Gurans Rural Municipality",
            "ne": "गुराँस गाउँपालिका"
          },
          {
            "en": "Mahabu Rural Municipality",
            "ne": "महावु गाउँपालिका"
          },
          {
            "en": "Narayan Municipality",
            "ne": "नारायण नगरपालिका"
          },
          {
            "en": "Naumule Rural Municipality",
            "ne": "नौमुले गाउँपालिका"
          },
          {
            "en": "Thantikandh Rural Municipality",
            "ne": "ठाँटीकाँध गाउँपालिका"
          }
        ]
      },
      {
        "en": "Dolpa",
        "ne": "डोल्पा",
        "municipalities": [
          {
            "en": "Chharka Tangsong Rural Municipality",
            "ne": "छार्का ताङसोङ गाउँपालिका"
          },
          {
            "en": "Dolpo Buddha Rural Municipality",
            "ne": "डोल्पो बुद्ध गाउँपालिका"
          },
          {
            "en": "Jagadulla Rural Municipality",
            "ne": "जगदुल्ला गाउँपालिका"
          },
          {
            "en": "Kaike Rural Municipality",
            "ne": "काईके गाउँपालिका"
          },
          {
            "en": "Mudkechula Rural Municipality",
            "ne": "मुड्केचुला गाउँपालिका"
          },
          {
            "en": "Shey Phoksundo Rural Municipality",
            "ne": "शे फोक्सुण्डो गाउँपालिका"
          },
          {
            "en": "Thulibheri Municipality",
            "ne": "ठूलीभेरी नगरपालिका"
          },
          {
            "en": "Tripurasundari Municipality",
            "ne": "त्रिपुरासुन्दरी नगरपालिका"
          }
        ]
      },
      {
        "en": "Humla",
        "ne": "हुम्ला",
        "municipalities": [
          {
            "en": "Adanchuli Rural Municipality",
            "ne": "अदानचुली गाउँपालिका"
          },
          {
            "en": "Chankheli Rural Municipality",
            "ne": "चंखेली गाउँपालिका"
          },
          {
            "en": "Kharpunath Rural Municipality",
            "ne": "खार्पुनाथ गाउँपालिका"
          },
          {
            "en": "Namkha Rural Municipality",
            "ne": "नाम्खा गाउँपालिका"
          },
          {
            "en": "Sarkegad Rural Municipality",
            "ne": "सर्केगाड गाउँपालिका"
          },
          {
            "en": "Simkot Rural Municipality",
            "ne": "सिमकोट गाउँपालिका"
          },
          {
            "en": "Tanjakot Rural Municipality",
            "ne": "ताँजाकोट गाउँपालिका"
          }
        ]
      },
      {
        "en": "Jajarkot",
        "ne": "जाजरकोट",
        "municipalities": [
          {
            "en": "Barekot Rural Municipality",
            "ne": "बारेकोट गाउँपालिका"
          },
          {
            "en": "Bheri Malika Municipality",
            "ne": "भेरीमालिका नगरपालिका"
          },
          {
            "en": "Chhedagad Municipality",
            "ne": "छेडागाड नगरपालिका"
          },
          {
            "en": "Junichande Rural Municipality",
            "ne": "जुनीचाँदे गाउँपालिका"
          },
          {
            "en": "Kuse Rural Municipality",
            "ne": "कुसे गाउँपालिका"
          },
          {
            "en": "Nalgad Municipality",
            "ne": "नलगाड नगरपालिका"
          },
          {
            "en": "Shivalaya Rural Municipality",
            "ne": "शिवालय गाउँपालिका"
          }
        ]
      },
      {
        "en": "Jumla",
        "ne": "जुम्ला",
        "municipalities": [
          {
            "en": "Chandannath Municipality",
            "ne": "चन्दननाथ नगरपालिका"
          },
          {
            "en": "Guthichaur Rural Municipality",
            "ne": "गुठिचौर गाउँपालिका"
          },
          {
            "en": "Hima Rural Municipality",
            "ne": "हिमा गाउँपालिका"
          },
          {
            "en": "Kanaka Sundari Rural Municipality",
            "ne": "कनकासुन्दरी गाउँपालिका"
          },
          {
            "en": "Patarasi Rural Municipality",
            "ne": "पातारासी गाउँपालिका"
          },
          {
            "en": "Sinja Rural Municipality",
            "ne": "सिंजा गाउँपालिका"
          },
          {
            "en": "Tatopani Rural Municipality",
            "ne": "तातोपानी गाउँपालिका"
          },
          {
            "en": "Tila Rural Municipality",
            "ne": "तिला गाउँपालिका"
          }
        ]
      },
      {
        "en": "Kalikot",
        "ne": "कालिकोट",
        "municipalities": [
          {
            "en": "Khandachakra Municipality",
            "ne": "खाँडाचक्र नगरपालिका"
          },
          {
            "en": "Mahawai Rural Municipality",
            "ne": "महावै गाउँपालिका"
          },
          {
            "en": "Naraharinath Rural Municipality",
            "ne": "नरहरिनाथ गाउँपालिका"
          },
          {
            "en": "Pachal Jharana Rural Municipality",
            "ne": "पचाल झरना गाउँपालिका"
          },
          {
            "en": "Palata Rural Municipality",
            "ne": "पलाता गाउँपालिका"
          },
          {
            "en": "Raskot Municipality",
            "ne": "रास्कोट नगरपालिका"
          },
          {
            "en": "Sanni Tribeni Rural Municipality",
            "ne": "सान्नी त्रिवेणी गाउँपालिका"
          },
          {
            "en": "Shuva Kalika Rural Municipality",
            "ne": "कालिका गाउँपालिका"
          },
          {
            "en": "Tilagupha Municipality",
            "ne": "तिलागुफा नगरपालिका"
          }
        ]
      },
      {
        "en": "Mugu",
        "ne": "मुगु",
        "municipalities": [
          {
            "en": "Chhayanath Rara Municipality",
            "ne": "छायाँनाथ रारा नगरपालिका"
          },
          {
            "en": "Khatyad Rural Municipality",
            "ne": "खत्याड गाउँपालिका"
          },
          {
            "en": "Mugumakarmarog Rural Municipality",
            "ne": "मुगुमकार्मारोग गाउँपालिका"
          },
          {
            "en": "Soru Rural Municipality",
            "ne": "सोरु गाउँपालिका"
          }
        ]
      },
      {
        "en": "Rukum West",
        "ne": "पश्चिम रुकुम",
        "municipalities": [
          {
            "en": "Aathabisakot Municipality",
            "ne": "आठबिसकोट नगरपालिका"
          },
          {
            "en": "Banphikot Rural Municipality",
            "ne": "बाँफिकोट गाउँपालिका"
          },
          {
            "en": "Chaurjahari Municipality",
            "ne": "चौरजहारी नगरपालिका"
          },
          {
            "en": "Musikot Municipality",
            "ne": "मुसिकोट नगरपालिका"
          },
          {
            "en": "Sanibheri Rural Municipality",
            "ne": "सानीभेरी गाउँपालिका"
          },
          {
            "en": "Tribeni Rural Municipality",
            "ne": "त्रिवेणी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Salyan",
        "ne": "सल्यान",
        "municipalities": [
          {
            "en": "Bagachour Municipality",
            "ne": "बागचौर नगरपालिका"
          },
          {
            "en": "Banagad Kupinde Municipality",
            "ne": "बनगाड कुपिण्डे नगरपालिका"
          },
          {
            "en": "Chhatreshwori Rural Municipality",
            "ne": "छत्रेश्वरी गाउँपालिका"
          },
          {
            "en": "Darma Rural Municipality",
            "ne": "दार्मा गाउँपालिका"
          },
          {
            "en": "Kalimati Rural Municipality",
            "ne": "कालीमाटी गाउँपालिका"
          },
          {
            "en": "Kapurkot Rural Municipality",
            "ne": "कपुरकोट गाउँपालिका"
          },
          {
            "en": "Kumakh Rural Municipality",
            "ne": "कुमाख गाउँपालिका"
          },
          {
            "en": "Sharada Municipality",
            "ne": "शारदा नगरपालिका"
          },
          {
            "en": "Siddha Kumakh Rural Municipality",
            "ne": "सिद्ध कुमाख गाउँपालिका"
          },
          {
            "en": "Tribeni Rural Municipality",
            "ne": "त्रिवेणी गाउँपालिका"
          }
        ]
      },
      {
        "en": "Surkhet",
        "ne": "सुर्खेत",
        "municipalities": [
          {
            "en": "Barahatal Rural Municipality",
            "ne": "बराहताल गाउँपालिका"
          },
          {
            "en": "Bheriganga Municipality",
            "ne": "भेरीगंगा नगरपालिका"
          },
          {
            "en": "Birendranagar Municipality",
            "ne": "बीरेन्द्रनगर नगरपालिका"
          },
          {
            "en": "Chaukune Rural Municipality",
            "ne": "चौकुने गाउँपालिका"
          },
          {
            "en": "Chingad Rural Municipality",
            "ne": "चिङ्गाड गाउँपालिका"
          },
          {
            "en": "Gurbhakot Municipality",
            "ne": "गुर्भाकोट नगरपालिका"
          },
          {
            "en": "Lekabeshi Municipality",
            "ne": "लेकबेशी नगरपालिका"
          },
          {
            "en": "Panchapuri Municipality",
            "ne": "पञ्चपुरी नगरपालिका"
          },
          {
            "en": "Simta Rural Municipality",
            "ne": "सिम्ता गाउँपालिका"
          }
        ]
      }
    ]
  },
  {
    "province": "Sudurpashchim",
    "provinceNe": "सुदूरपश्चिम प्रदेश",
    "districts": [
      {
        "en": "Achham",
        "ne": "अछाम",
        "municipalities": [
          {
            "en": "Bannigadhi Jayagadh Rural Municipality",
            "ne": "बान्नीगढी जयगढ गाउँपालिका"
          },
          {
            "en": "Chaurpati Rural Municipality",
            "ne": "चौरपाटी गाउँपालिका"
          },
          {
            "en": "Dhakari Rural Municipality",
            "ne": "ढकारी गाउँपालिका"
          },
          {
            "en": "Kamal bazar Municipality",
            "ne": "कमलबजार नगरपालिका"
          },
          {
            "en": "Mangalsen Municipality",
            "ne": "मंगलसेन नगरपालिका"
          },
          {
            "en": "Mellekh Rural Municipality",
            "ne": "मेल्लेख गाउँपालिका"
          },
          {
            "en": "Panchdebal Binayak Municipality",
            "ne": "पंचदेवल बिनायक नगरपालिका"
          },
          {
            "en": "Ramaroshan Rural Municipality",
            "ne": "रामारोशन गाउँपालिका"
          },
          {
            "en": "Sanphebagar Municipality",
            "ne": "साफेबगर नगरपालिका"
          },
          {
            "en": "Turmakhand Rural Municipality",
            "ne": "तुर्माखाँद गाउँपालिका"
          }
        ]
      },
      {
        "en": "Baitadi",
        "ne": "बैतडी",
        "municipalities": [
          {
            "en": "Dasharathchand Municipality",
            "ne": "दशरथचन्द नगरपालिका"
          },
          {
            "en": "Dilasaini Rural Municipality",
            "ne": "डिलासैनी गाउँपालिका"
          },
          {
            "en": "Dogada Kedar Rural Municipality",
            "ne": "दोगडाकेदार गाउँपालिका"
          },
          {
            "en": "Melauli Municipality",
            "ne": "मेलौली नगरपालिका"
          },
          {
            "en": "Pancheshwor Rural Municipality",
            "ne": "पञ्चेश्वर गाउँपालिका"
          },
          {
            "en": "Patan Municipality",
            "ne": "पाटन नगरपालिका"
          },
          {
            "en": "Puchaundi Municipality",
            "ne": "पुचौंडी नगरपालिका"
          },
          {
            "en": "Shivanath Rural Municipality",
            "ne": "शिवनाथ गाउँपालिका"
          },
          {
            "en": "Sigas Rural Municipality",
            "ne": "सिगास गाउँपालिका"
          },
          {
            "en": "Surnaya Rural Municipality",
            "ne": "सुर्नया गाउँपालिका"
          }
        ]
      },
      {
        "en": "Bajhang",
        "ne": "बझाङ",
        "municipalities": [
          {
            "en": "Bitthadchir Rural Municipality",
            "ne": "बित्थडचिर गाउँपालिका"
          },
          {
            "en": "Bungal Municipality",
            "ne": "बुंगल नगरपालिका"
          },
          {
            "en": "Chhabis Pathibhara Rural Municipality",
            "ne": "छबिस पाथिभरा गाउँपालिका"
          },
          {
            "en": "Durgathali Rural Municipality",
            "ne": "दुर्गाथली गाउँपालिका"
          },
          {
            "en": "Jayaprithbi Municipality",
            "ne": "जयपृथ्वी नगरपालिका"
          },
          {
            "en": "Kedarsyun Rural Municipality",
            "ne": "केदारस्युँ गाउँपालिका"
          },
          {
            "en": "Khaptad Chhanna Rural Municipality",
            "ne": "खप्तडछान्ना गाउँपालिका"
          },
          {
            "en": "Masta Rural Municipality",
            "ne": "मष्टा गाउँपालिका"
          },
          {
            "en": "Saipal Rural Municipality",
            "ne": "सइपाल गाउँपालिका"
          },
          {
            "en": "Surma Rural Municipality",
            "ne": "सुर्मा गाउँपालिका"
          },
          {
            "en": "Talkot Rural Municipality",
            "ne": "तलकोट गाउँपालिका"
          },
          {
            "en": "Thalara Rural Municipality",
            "ne": "थलारा गाउँपालिका"
          }
        ]
      },
      {
        "en": "Bajura",
        "ne": "बाजुरा",
        "municipalities": [
          {
            "en": "Badimalika Municipality",
            "ne": "बडीमालिका नगरपालिका"
          },
          {
            "en": "Budhiganga Municipality",
            "ne": "बुढीगंगा नगरपालिका"
          },
          {
            "en": "Budhinanda Municipality",
            "ne": "बुढीनन्दा नगरपालिका"
          },
          {
            "en": "Gaumul Rural Municipality",
            "ne": "गौमुल गाउँपालिका"
          },
          {
            "en": "Himali Rural Municipality",
            "ne": "हिमाली गाउँपालिका"
          },
          {
            "en": "Jagannath Rural Municipality",
            "ne": "जगन्नाथ गाउँपालिका"
          },
          {
            "en": "Khaptad Chhededaha Rural Municipality",
            "ne": "खप्तड छेडेदह गाउँपालिका"
          },
          {
            "en": "Swamikartik Khapar Rural Municipality",
            "ne": "स्वामीकार्तिक खापर गाउँपालिका"
          },
          {
            "en": "Tribeni Municipality",
            "ne": "त्रिवेणी नगरपालिका"
          }
        ]
      },
      {
        "en": "Dadeldhura",
        "ne": "डडेलधुरा",
        "municipalities": [
          {
            "en": "Aalital Rural Municipality",
            "ne": "आलिताल गाउँपालिका"
          },
          {
            "en": "Ajayameru Rural Municipality",
            "ne": "अजयमेरु गाउँपालिका"
          },
          {
            "en": "Amargadhi Municipality",
            "ne": "अमरगढी नगरपालिका"
          },
          {
            "en": "Bhageshwor Rural Municipality",
            "ne": "भागेश्वर गाउँपालिका"
          },
          {
            "en": "Ganyapdhura Rural Municipality",
            "ne": "गन्यापधुरा गाउँपालिका"
          },
          {
            "en": "Nawadurga Rural Municipality",
            "ne": "नवदुर्गा गाउँपालिका"
          },
          {
            "en": "Parashuram Municipality",
            "ne": "परशुराम नगरपालिका"
          }
        ]
      },
      {
        "en": "Darchula",
        "ne": "दार्चुला",
        "municipalities": [
          {
            "en": "Apihimal Rural Municipality",
            "ne": "अपिहिमाल गाउँपालिका"
          },
          {
            "en": "Byas Rural Municipality",
            "ne": "व्याँस गाउँपालिका"
          },
          {
            "en": "Duhun Rural Municipality",
            "ne": "दुहुँ गाउँपालिका"
          },
          {
            "en": "Lekam Rural Municipality",
            "ne": "लेकम गाउँपालिका"
          },
          {
            "en": "Mahakali Municipality",
            "ne": "महाकाली नगरपालिका"
          },
          {
            "en": "Malikarjun Rural Municipality",
            "ne": "मालिकार्जुन गाउँपालिका"
          },
          {
            "en": "Marma Rural Municipality",
            "ne": "मार्मा गाउँपालिका"
          },
          {
            "en": "Naugad Rural Municipality",
            "ne": "नौगाड गाउँपालिका"
          },
          {
            "en": "Shailyashikhar Municipality",
            "ne": "शैल्यशिखर नगरपालिका"
          }
        ]
      },
      {
        "en": "Doti",
        "ne": "डोटी",
        "municipalities": [
          {
            "en": "Aadarsha Rural Municipality",
            "ne": "आदर्श गाउँपालिका"
          },
          {
            "en": "Badi Kedar Rural Municipality",
            "ne": "बडीकेदार गाउँपालिका"
          },
          {
            "en": "Bogatan Phudsil Rural Municipality",
            "ne": "बोगटान फुड्सिल गाउँपालिका"
          },
          {
            "en": "Dipayal Silgadhi Municipality",
            "ne": "दिपायल सिलगढी नगरपालिका"
          },
          {
            "en": "Jorayal Rural Municipality",
            "ne": "जोरायल गाउँपालिका"
          },
          {
            "en": "K.I. Singh Rural Municipality",
            "ne": "केआईसिंह गाउँपालिका"
          },
          {
            "en": "Purbichouki Rural Municipality",
            "ne": "पुर्विचौकी गाउँपालिका"
          },
          {
            "en": "Sayal Rural Municipality",
            "ne": "सायल गाउँपालिका"
          },
          {
            "en": "Shikhar Municipality",
            "ne": "शिखर नगरपालिका"
          }
        ]
      },
      {
        "en": "Kailali",
        "ne": "कैलाली",
        "municipalities": [
          {
            "en": "Bardagoriya Rural Municipality",
            "ne": "बर्दगोरिया गाउँपालिका"
          },
          {
            "en": "Bhajani Municipality",
            "ne": "भजनी नगरपालिका"
          },
          {
            "en": "Chure Rural Municipality",
            "ne": "चुरे गाउँपालिका"
          },
          {
            "en": "Dhangadhi Sub-Metropolitan City",
            "ne": "धनगढी उपमहानगरपालिका"
          },
          {
            "en": "Gauriganga Municipality",
            "ne": "गौरीगंगा नगरपालिका"
          },
          {
            "en": "Ghodaghodi Municipality",
            "ne": "घोडाघोडी नगरपालिका"
          },
          {
            "en": "Godawari Municipality",
            "ne": "गोदावरी नगरपालिका"
          },
          {
            "en": "Janaki Rural Municipality",
            "ne": "जानकी गाउँपालिका"
          },
          {
            "en": "Joshipur Rural Municipality",
            "ne": "जोशीपुर गाउँपालिका"
          },
          {
            "en": "Kailari Rural Municipality",
            "ne": "कैलारी गाउँपालिका"
          },
          {
            "en": "Lamki Chuha Municipality",
            "ne": "लम्की चुहा नगरपालिका"
          },
          {
            "en": "Mohanyal Rural Municipality",
            "ne": "मोहन्याल गाउँपालिका"
          },
          {
            "en": "Tikapur Municipality",
            "ne": "टिकापुर नगरपालिका"
          }
        ]
      },
      {
        "en": "Kanchanpur",
        "ne": "कञ्चनपुर",
        "municipalities": [
          {
            "en": "Bedkot Municipality",
            "ne": "वेदकोट नगरपालिका"
          },
          {
            "en": "Beldandi Rural Municipality",
            "ne": "बेलडाँडी गाउँपालिका"
          },
          {
            "en": "Belouri Municipality",
            "ne": "बेलौरी नगरपालिका"
          },
          {
            "en": "Bhimdatta Municipality",
            "ne": "भीमदत्त नगरपालिका"
          },
          {
            "en": "Dodhara Chandani Municipality",
            "ne": "दोधारा चाँदनी नगरपालिका"
          },
          {
            "en": "Krishnapur Municipality",
            "ne": "कृष्णपुर नगरपालिका"
          },
          {
            "en": "Laljhadi Rural Municipality",
            "ne": "लालझाँडी गाउँपालिका"
          },
          {
            "en": "Punarbas Municipality",
            "ne": "पुनर्वास नगरपालिका"
          },
          {
            "en": "Shuklaphanta Municipality",
            "ne": "शुक्लाफाँटा नगरपालिका"
          }
        ]
      }
    ]
  }
];

export function findProvinceDivision(
  provinceInput: string,
): NepalProvinceDivision | undefined {
  const norm = provinceInput.trim().toLowerCase();
  if (!norm) return undefined;
  return NEPAL_PROVINCE_DIVISIONS.find(
    (p) =>
      p.province.toLowerCase() === norm ||
      p.provinceNe.toLowerCase() === norm,
  );
}

export function getDistrictsForProvince(
  provinceInput: string,
): readonly NepalDistrictDivision[] {
  return findProvinceDivision(provinceInput)?.districts ?? [];
}

export function findDistrictDivision(
  provinceInput: string,
  districtInput: string,
): NepalDistrictDivision | undefined {
  const norm = districtInput.trim().toLowerCase();
  if (!norm) return undefined;
  const districts = getDistrictsForProvince(provinceInput);
  const direct = districts.find(
    (d) => d.en.toLowerCase() === norm || d.ne.toLowerCase() === norm,
  );
  if (direct) return direct;
  // Fallback across all provinces if province mismatched
  for (const p of NEPAL_PROVINCE_DIVISIONS) {
    const found = p.districts.find(
      (d) => d.en.toLowerCase() === norm || d.ne.toLowerCase() === norm,
    );
    if (found) return found;
  }
  return undefined;
}

export function getMunicipalitiesForDistrict(
  provinceInput: string,
  districtInput: string,
): readonly NepalLocalUnitOption[] {
  return findDistrictDivision(provinceInput, districtInput)?.municipalities ?? [];
}
