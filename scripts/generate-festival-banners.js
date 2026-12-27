const fs = require('fs');
const path = require('path');
const { getPanchangam, Observer } = require('@ishubhamx/panchangam-js');

const timezone = 'Asia/Kolkata';
const timezoneOffset = 330;
const calendarType = 'amanta';
const observer = new Observer(18.5204, 73.8567, 10);
const definitionsPath = path.join(__dirname, '..', 'src', 'data', 'festivalBanners.json');
const outputPath = path.join(__dirname, '..', 'src', 'data', 'festivalBannerDates.json');
const definitions = JSON.parse(fs.readFileSync(definitionsPath, 'utf8'));
const panchangCache = new Map();

const pakshaTithis = {
  Shukla: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'],
  Krishna: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'],
};

const marathiEvents = {
  'Dhanteras (Dhanatrayodashi)': { title: 'धनत्रयोदशी', detail: 'धन्वंतरी पूजा, लक्ष्मी पूजन व धातूखरेदी', href: '/deepavali' },
  'Naraka Chaturdashi (Choti Diwali)': { title: 'नरक चतुर्दशी', detail: 'अभ्यंग स्नान, दिव्यांची प्रज्वलना व दीपावलीपूर्व कृत्ये', href: '/deepavali' },
  'Diwali (Lakshmi Puja)': { title: 'दिवाळी / लक्ष्मीपूजन', detail: 'लक्ष्मी-गणेश पूजन, दिवे व मिठाईचे आदानप्रदान', href: '/deepavali' },
  'Bali Pratipada': { title: 'बलिप्रतिपदा', detail: 'राजा बलीची पूजा व पाडवा नववर्षाचा उत्सव', href: '/deepavali' },
  'Bhai Dooj (Yama Dwitiya)': { title: 'भाऊबीज', detail: 'भाऊ-बहिणीचा प्रेम दिवस व यम द्वितीयाची पूजा', href: '/deepavali' },
  'Raksha Bandhan': { title: 'रक्षाबंधन', detail: 'बहिणीची राखी व भावाचे संरक्षणासाठी संकल्प', href: '/raksha-bandhan' },
  'Makar Sankranti': { title: 'मकर संक्रांति', detail: 'सूर्याचे उत्तरायण आणि तिळगुळदानाची संक्रांति', href: '/category/शास्त्रार्थ' },
  'Aja Ekadashi': { title: 'अजा एकादशी', detail: 'विष्णूंचे स्मरण व उपवासाचे व्रत', href: '/aja-ekadashi' },
  'Amalaki Ekadashi': { title: 'आमलकी एकादशी', detail: 'आमलकी वृक्षपूजन व विष्णू पूजा', href: '/amalaki-ekadashi' },
  'Apara Ekadashi': { title: 'अपरा एकादशी', detail: 'पापक्षालनार्थ विष्णू उपवास', href: '/apara-ekadashi' },
  'Devshayani Ekadashi': { title: 'देवशयनी एकादशी', detail: 'चातुर्मास्याची सुरुवात आणि विष्णू उपवास', href: '/devshayani-ekadashi' },
  'Indira Ekadashi': { title: 'इंदिरा एकादशी', detail: 'पितरांची शांति व विष्णू उपवास', href: '/indira-ekadashi' },
  'Jaya Ekadashi': { title: 'जय एकादशी', detail: 'विष्णू पूजन व एकादशी उपवास', href: '/jaya-ekadashi' },
  'Kamika Ekadashi': { title: 'कामिका एकादशी', detail: 'तुलसी पूजन व विष्णू उपवास', href: '/kamika-ekadashi' },
  'Mokshada Ekadashi': { title: 'मोक्षदा एकादशी', detail: 'गीता जयंतीच्या निमित्ताने विष्णू उपवास', href: '/mokshada-ekadashi' },
  'Mohini Ekadashi': { title: 'मोहिनी एकादशी', detail: 'विष्णूच्या मोहीनी रूपाची पूजा व उपवास', href: '/mohini-ekadashi' },
  'Nirjala Ekadashi': { title: 'निर्जला एकादशी', detail: 'जलमात्राविरहित कठोर विष्णू व्रत', href: '/nirjala-ekadashi' },
  'Papamochani Ekadashi': { title: 'पापमोचनी एकादशी', detail: 'पापमोचनासाठी विष्णू उपवास', href: '/papamochani-ekadashi' },
  'Papankusha Ekadashi': { title: 'पापांकुशा एकादशी', detail: 'पापांपासून मुक्तीसाठी विष्णू पूजन', href: '/papankusha-ekadashi' },
  'Parivartini Ekadashi': { title: 'परिवर्तिनी एकादशी', detail: 'विष्णूंच्या योगनिद्रा व वामन स्वरूपाची पूजा', href: '/parivartini-ekadashi' },
  'Prabodhini Ekadashi': { title: 'प्रबोधिनी एकादशी', detail: 'तुलसी विवाहापूर्वी विष्णू जागरण व्रत', href: '/prabodhini-ekadashi' },
  'Putrada Ekadashi': { title: 'पुत्रदा एकादशी', detail: 'संततीसौख्य व विष्णू उपवास', href: '/putrada-ekadashi' },
  'Rama Ekadashi': { title: 'रमा एकादशी', detail: 'विष्णू पूजन व एकादशी उपवास', href: '/rama-ekadashi' },
  'Saphala Ekadashi': { title: 'सफला एकादशी', detail: 'सफलतेकरिता विष्णू पूजन व उपवास', href: '/saphala-ekadashi' },
  'Shattila Ekadashi': { title: 'षट्तिला एकादशी', detail: 'तिळदान व विष्णू उपवास', href: '/shattila-ekadashi' },
  'Utpanna Ekadashi': { title: 'उत्पन्ना एकादशी', detail: 'एकादशी व्रताची सुरुवात व विष्णू पूजन', href: '/utpanna-ekadashi' },
  'Varuthini Ekadashi': { title: 'वरूथिनी एकादशी', detail: 'विष्णू व्रत आणि संरक्षणासाठी पूजा', href: '/varuthini-ekadashi' },
  'Vijaya Ekadashi': { title: 'विजया एकादशी', detail: 'विजयप्राप्तीसाठी विष्णू उपवास', href: '/vijaya-ekadashi' },
  'Yogini Ekadashi': { title: 'योगिनी एकादशी', detail: 'योगिनी व्रत व विष्णू उपवास', href: '/yogini-ekadashi' },
  'Parama Ekadashi': { title: 'परमा एकादशी', detail: 'अधिक मासात विष्णू पूजन व एकादशी उपवास', href: '/parama-ekadashi' },
  'Padmini Ekadashi': { title: 'पद्मिनी एकादशी', detail: 'अधिक मासात विष्णू पूजन व पद्मिनी व्रत', href: '/padmini-ekadashi' },
  'Rishi Panchami': { title: 'ऋषि पंचमी', detail: 'सप्तऋषींची पूजा व पंचमी स्नानव्रत', href: '/rishi-panchami' },
  'Nag Panchami': { title: 'नागपंचमी', detail: 'नागदेवतेची पूजा आणि क्षीर-फुले अर्पण', href: '/nag-panchami' },
  'Mahashivratri': { title: 'महाशिवरात्रि', detail: 'रात्रभर शिवपूजन, बिल्वपत्र अर्पण व उपवास', href: '/maha-shivaratri' },
  'Maha Shivaratri': { title: 'महाशिवरात्रि', detail: 'रात्रभर शिवपूजन, बिल्वपत्र अर्पण व उपवास', href: '/maha-shivaratri' },
  'Ram Navami': { title: 'राम नवमी', detail: 'श्रीराम जन्मोत्सव आणि मध्याह्न पूजा', href: '/ram-navami' },
  'Rama Navami': { title: 'राम नवमी', detail: 'श्रीराम जन्मोत्सव आणि मध्याह्न पूजा', href: '/ram-navami' },
  'Janmashtami': { title: 'जन्माष्टमी', detail: 'मध्यरात्रि कृष्ण जन्मपूजन व उपवास', href: '/janmashtami' },
  'Ganesh Chaturthi': { title: 'गणेश चतुर्थी', detail: 'श्रीगणेश स्थापना, पूजा आणि नैवैद्य', href: '/ganesh-chaturthi' },
  'Ganesha Chaturthi': { title: 'गणेश चतुर्थी', detail: 'श्रीगणेश स्थापना, पूजा आणि नैवैद्य', href: '/ganesh-chaturthi' },
  'Anant Chaturdashi': { title: 'अनंत चतुर्दशी', detail: 'अनंतसूत्र बांधणे आणि विष्णू पूजा', href: '/anant-chaturdashi' },
  'Buddha Jayanti': { title: 'बुद्ध जयंती', detail: 'भगवान बुद्धांची जयंती आणि ध्यान-धम्म वाचन', href: '/buddha-jayanti' },
  'Kojagiri Purnima': { title: 'कोजागिरी पौर्णिमा', detail: 'शरद पौर्णिमा लक्ष्मी पूजन व दूधखीर दर्शन', href: '/kojagiri-purnima' },
  'Tripuri Purnima': { title: 'त्रिपुरी पौर्णिमा', detail: 'कार्तिक पौर्णिमा दिव्यांचे दर्शन व स्नानदान', href: '/tripuri-purnima' },
  'Kartika Purnima': { title: 'कार्तिक पौर्णिमा', detail: 'दिव्यांचे दर्शन, गंगा स्नान व दानधर्म', href: '/tripuri-purnima' },
  'Vasant Panchami': { title: 'वसंत पंचमी', detail: 'सरस्वती पूजन, विद्याभ्यास व पीत वस्त्र', href: '/vasant-panchami' },
  'Sankashti Chaturthi': { title: 'संकष्टी चतुर्थी', detail: 'गणेश उपवास व चंद्रदर्शनपूर्व पूजन', href: '/Sankashti-Chaturthi' },
  'Karva Chauth': { title: 'करवा चौथ', detail: 'चंद्रदर्शनपूर्व पतिपुत्रासाठी निर्जला व्रत', href: '/karaka-chaturthi' },
  'Karaka Chaturthi': { title: 'करवा चौथ', detail: 'चंद्रदर्शनपूर्व पतिपुत्रासाठी निर्जला व्रत', href: '/karaka-chaturthi' },
  'Naga Panchami': { title: 'नागपंचमी', detail: 'नागदेवतेची पूजा आणि क्षीर-फुले अर्पण', href: '/nag-panchami' },
  'Nag Panchami': { title: 'नागपंचमी', detail: 'नागदेवतेची पूजा आणि क्षीर-फुले अर्पण', href: '/nag-panchami' },
  'Ganga Dashahara': { title: 'गंगा दशहरा', detail: 'गंगास्नान, तर्पण आणि दानधर्म', href: '/ganga-dashahara' },
  'Vat Savitri': { title: 'वट सावित्री', detail: 'वटवृक्ष पूजा आणि सावित्री-सत्यवान व्रत', href: '/vat-savitri' },
  'Haritalika': { title: 'हरितालिका तीज', detail: 'पार्वती पूजा, स्त्रीसौभाग्य व्रत आणि तीज कथा', href: '/haritalika' },
  'Tulsi Vivah': { title: 'तुलसी विवाह', detail: 'तुलसी-विष्णू विवाहपूजा आणि प्रदक्षिणा', href: '/tulsi-vivah' },
  'Tulasi Vivah': { title: 'तुलसी विवाह', detail: 'तुलसी-विष्णू विवाहपूजा आणि प्रदक्षिणा', href: '/tulsi-vivah' },
  'Devutthana Ekadashi (Prabodhini)': { title: 'प्रबोधिनी एकादशी', detail: 'विष्णू जागरण आणि तुलसीविवाह पूर्वव्रत', href: '/prabodhini-ekadashi' },
  'Devutthana Ekadashi': { title: 'देवउठनी एकादशी', detail: 'विष्णू जागरण आणि प्रबोधिनी व्रत', href: '/prabodhini-ekadashi' },
  'Parsva Ekadashi (Parivartini)': { title: 'परिवर्तिनी एकादशी', detail: 'वामन/विष्णू योगनिद्रा पूजा आणि व्रत', href: '/parivartini-ekadashi' },
  'Papmochani Ekadashi': { title: 'पापमोचनी एकादशी', detail: 'पापक्षालनार्थ विष्णू पूजन आणि उपवास', href: '/papamochani-ekadashi' },
  'Ganga Dussehra': { title: 'गंगा दशहरा', detail: 'गंगास्नान, तर्पण आणि दानधर्म', href: '/ganga-dashahara' },
  'Hartalika Teej': { title: 'हरितालिका तीज', detail: 'पार्वती पूजा, स्त्रीसौभाग्य व्रत आणि कथा', href: '/haritalika-vrat' },
  'Pradosham (Shukla)': { title: 'शुक्ल प्रदोष व्रत', detail: 'सायंकाळी शिवपूजन व प्रदोष व्रत', href: '/category/शास्त्रार्थ' },
  'Pradosham (Krishna)': { title: 'कृष्ण प्रदोष व्रत', detail: 'सायंकाळी शिवपूजन व प्रदोष व्रत', href: '/category/शास्त्रार्थ' },
  'Pitrupaksha': { title: 'पितृपक्ष', detail: 'पितृतर्पण, श्राद्ध आणि पूर्वजांसाठी दानधर्म', href: '/pitrupaksha' },
  'Pitru Paksha': { title: 'पितृपक्ष', detail: 'पितृतर्पण, श्राद्ध आणि पूर्वजांसाठी दानधर्म', href: '/pitrupaksha' },
  'Sharad Navratri': { title: 'शारदीय नवरात्र', detail: 'नऊ दिवस देवी पूजन, घटस्थापना व कुमारी पूजन', href: '/sharad-navaratri' },
  'Navaratri Ghatasthapana': { title: 'शारदीय नवरात्र', detail: 'घटस्थापना, देवी पूजन आणि नवरात्र आरंभ', href: '/sharad-navaratri' },
  'Datta Jayanti': { title: 'दत्त जयंती', detail: 'दत्तात्रेय जयंती पूजन, स्तोत्र व उपवास', href: '/datta-jayanti' },
  'Vamana Jayanti': { title: 'वामन जयंती', detail: 'भगवान वामन अवताराचा जन्मोत्सव', href: '/vamana-jayanti' },
  'Varaha Jayanti': { title: 'वराह जयंती', detail: 'भगवान वराह अवताराचा स्मरणोत्सव', href: '/varaha-jayanti' },
  'Narasimha Jayanti': { title: 'नृसिंह जयंती', detail: 'भगवान नरसिंह अवताराची जयंती पूजा', href: '/narasimha-jayanti' },
  'Parashurama Jayanti': { title: 'परशुराम जयंती', detail: 'भगवान परशुराम जन्मोत्सव व विष्णू पूजन', href: '/parashurama-jayanti' },
  'Matsya Jayanti': { title: 'मत्स्य जयंती', detail: 'भगवान मत्स्य अवताराची स्मरण पूजा', href: '/matsya-jayanti' },
  'Kurma Jayanti': { title: 'कूर्म जयंती', detail: 'भगवान कूर्म अवताराचा स्मरणोत्सव', href: '/kurma-jayanti' },
  'Kalki Jayanti': { title: 'कल्कि जयंती', detail: 'भगवान कल्कि अवताराची स्मरण पूजा', href: '/kalki-jayanti' },
};

const shastrarthFolderEvents = {
  'Aja Ekadashi': { title: 'अजा एकादशी', detail: 'विष्णू स्मरण आणि उपवासव्रत', href: '/aja-ekadashi' },
  'Amalaki Ekadashi': { title: 'आमलकी एकादशी', detail: 'आमलकी वृक्षपूजन आणि विष्णू पूजा', href: '/amalaki-ekadashi' },
  'Ananga Vrata': { title: 'अनंग व्रत', detail: 'कामदेव आणि रती देवीची व्रतपूजा', href: '/ananga-vrata' },
  'Anant Chaturdashi': { title: 'अनंत चतुर्दशी', detail: 'अनंत सूत्र बांधणे आणि विष्णू पूजा', href: '/anant-chaturdashi' },
  'Apara Ekadashi': { title: 'अपरा एकादशी', detail: 'विष्णू उपवास आणि पापमोचन प्रार्थना', href: '/apara-ekadashi' },
  'Balipratipada': { title: 'बलिप्रतिपदा', detail: 'राजा बलीची पूजा आणि पाडवा उत्सव', href: '/balipratipada' },
  'Bhishma Ashtami': { title: 'भीष्माष्टमी', detail: 'भीष्मांचे तर्पण आणि जलदान', href: '/bhishma-ashtami' },
  'Bhishma Panchaka': { title: 'भीष्म पंचक', detail: 'पाच दिवसांचा भीष्म व्रतविशेष विधी', href: '/bhishma-panchaka' },
  'Buddha Jayanti': { title: 'बुद्ध जयंती', detail: 'भगवान बुद्ध स्मरण, ध्यान आणि धम्मवाचन', href: '/buddha-jayanti' },
  'Chaitra Dola Utsava': { title: 'चैत्र डोल उत्सव', detail: 'होळी, राधा-कृष्ण डोलोत्सव आणि रंगपंचमी', href: '/chaitra-dola-utsava' },
  'Champa Shashthi': { title: 'चंपा षष्ठी', detail: 'खांडोबा/मार्तंडभैरव षष्ठी पूजा', href: '/champa-shashthi' },
  'Chaturmasya Vrata': { title: 'चातुर्मास्य व्रत', detail: 'चातुर्मासात तप, जप आणि परिमित आहार', href: '/chaturmasya-vrata' },
  'Damana Utsava': { title: 'दमनक उत्सव', detail: 'दमनक/दुव्यामध्ये राधा-कृष्ण पूजन', href: '/damana-utsava' },
  'Datta Jayanti': { title: 'दत्त जयंती', detail: 'दत्तात्रेय पूजन, स्तोत्र आणि उपवास', href: '/datta-jayanti' },
  'Deepavali': { title: 'दीपावली', detail: 'धनत्रयोदशी ते भाऊबीज पर्यंत पाच दिवसी उत्सव', href: '/deepavali' },
  'Devshayani Ekadashi': { title: 'देवशयनी एकादशी', detail: 'चातुर्मास्य आरंभ आणि विष्णू उपवास', href: '/devshayani-ekadashi' },
  'Dhatri Puja': { title: 'धात्री पूजा', detail: 'आंवळा वृक्षपूजन आणि दत्तात्रेय स्मरण', href: '/dhatri-puja' },
  'Dhundhiraj Chaturthi': { title: 'ढुंढिराज चतुर्थी', detail: 'गणेश पूजन आणि चतुर्थी व्रत', href: '/dhundhiraj-chaturthi' },
  'Ganesh Chaturthi': { title: 'गणेश चतुर्थी', detail: 'गणेश स्थापना, पूजा आणि नैवैद्य', href: '/ganesh-chaturthi' },
  'Ganga Dashahara': { title: 'गंगा दशहरा', detail: 'गंगास्नान, तर्पण आणि दानधर्म', href: '/ganga-dashahara' },
  'Gopashtami': { title: 'गोपाष्टमी', detail: 'गाय-गोपाल पूजन आणि गोसेवा', href: '/gopashtami' },
  'Govardhan Puja': { title: 'गोवर्धन पूजा', detail: 'गोवर्धन महाराज आणि अन्नकूट पूजा', href: '/govardhan-puja' },
  'Govatsa Dwadashi': { title: 'गोवत्स द्वादशी', detail: 'गाय-बछडा पूजन आणि धेनू व्रत', href: '/govatsa-dwadashi' },
  'Haritalika': { title: 'हरितालिका तीज', detail: 'पार्वती पूजा, स्त्रीसौभाग्य व्रत आणि कथा', href: '/haritalika-vrat' },
  'Indira Ekadashi': { title: 'इंदिरा एकादशी', detail: 'पितरांची शांति आणि विष्णू उपवास', href: '/indira-ekadashi' },
  'Janmashtami': { title: 'जन्माष्टमी', detail: 'श्रीकृष्ण जन्मोत्सव आणि मध्यरात्रि पूजन', href: '/janmashtami' },
  'Jaya Ekadashi': { title: 'जय एकादशी', detail: 'विष्णू पूजन आणि एकादशी उपवास', href: '/jaya-ekadashi' },
  'Jestha Gauri Mahalaxmi': { title: 'ज्येष्ठ गौरी-श्री महालक्ष्मी', detail: 'गौरीमाता स्थापना आणि महालक्ष्मी पूजन', href: '/jestha-gauri-mahalaxmi' },
  'Kalashtami': { title: 'कालाष्टमी', detail: 'भगवान कालभैरव/शिव स्मरण आणि अष्टमी व्रत', href: '/kalashtami' },
  'Kalki Jayanti': { title: 'कल्कि जयंती', detail: 'कल्कि अवतार स्मरण आणि विष्णू पूजा', href: '/kalki-jayanti' },
  'Kamada Ekadashi': { title: 'कामदा एकादशी', detail: 'कामनापूर्ति व विष्णू उपवासव्रत', href: '/kamada-ekadashi' },
  'Kamika Ekadashi': { title: 'कामिका एकादशी', detail: 'तुलसी पूजन आणि विष्णू उपवास', href: '/kamika-ekadashi' },
  'Kapila Shashthi': { title: 'कपिला षष्ठी', detail: 'कपिला गायपूजन आणि षष्ठी व्रत', href: '/kapila-shashthi' },
  'Karaka Chaturthi': { title: 'करक चतुर्थी / करवाचौथ', detail: 'चंद्रदर्शन, पतिपुत्रसौभाग्य व्रत आणि पूजा', href: '/karaka-chaturthi' },
  'Kojagiri Purnima': { title: 'कोजागिरी पौर्णिमा', detail: 'शरद पौर्णिमा, लक्ष्मीपूजन आणि दूधखीर उत्सव', href: '/kojagiri-purnima' },
  'Krishna Andolanotsava': { title: 'कृष्ण आंदोलनोत्सव', detail: 'झुला/पालखी उत्सव आणि कृष्णलीला पूजन', href: '/krishna-andolanotsava' },
  'Kurma Jayanti': { title: 'कूर्म जयंती', detail: 'भगवान कूर्म अवतार स्मरण आणि विष्णू पूजा', href: '/kurma-jayanti' },
  'Maha Shivaratri': { title: 'महाशिवरात्रि', detail: 'रात्रभर शिवपूजन, बिल्वपत्र अर्पण आणि उपवास', href: '/maha-shivaratri' },
  'Margashirsha Nag Puja': { title: 'मार्गशीर्ष नाग पूजा', detail: 'नागदेवता स्मरण आणि मार्गशीर्ष विशेष पूजा', href: '/margashirsha-nag-puja' },
  'Matsya Jayanti': { title: 'मत्स्य जयंती', detail: 'भगवान मत्स्य अवतार स्मरण आणि विष्णू पूजा', href: '/matsya-jayanti' },
  'Mohini Ekadashi': { title: 'मोहीनी एकादशी', detail: 'विष्णूच्या मोहिनी स्वरूपाची पूजा व उपवास', href: '/mohini-ekadashi' },
  'Mokshada Ekadashi': { title: 'मोक्षदा एकादशी', detail: 'विष्णू उपवास आणि गीता जयंती स्मरण', href: '/mokshada-ekadashi' },
  'Nag Panchami': { title: 'नागपंचमी', detail: 'नागदेवतेची पूजा आणि क्षीर-फुले अर्पण', href: '/nag-panchami' },
  'Naraka Chaturdashi': { title: 'नरक चतुर्दशी', detail: 'अभ्यंग स्नान, यमपूजन आणि दीपप्रज्वलन', href: '/naraka-chaturdashi' },
  'Narasimha Jayanti': { title: 'नृसिंह जयंती', detail: 'भगवान नरसिंह अवतार जयंती पूजा', href: '/narasimha-jayanti' },
  'Nirjala Ekadashi': { title: 'निर्जला एकादशी', detail: 'निर्जल कठोर विष्णू व्रत आणि उपवास', href: '/nirjala-ekadashi' },
  'Padmini Ekadashi': { title: 'पद्मिनी एकादशी', detail: 'अधिकमासी विष्णू पूजन आणि पद्मिनी व्रत', href: '/padmini-ekadashi' },
  'Papamochani Ekadashi': { title: 'पापमोचनी एकादशी', detail: 'पापक्षालनार्थ विष्णू पूजन आणि उपवास', href: '/papamochani-ekadashi' },
  'Papankusha Ekadashi': { title: 'पापांकुशा एकादशी', detail: 'विष्णू पूजन आणि पापमोचन व्रत', href: '/papankusha-ekadashi' },
  'Parama Ekadashi': { title: 'परमा एकादशी', detail: 'अधिकमासी विष्णू पूजन आणि उपवास', href: '/parama-ekadashi' },
  'Parashurama Jayanti': { title: 'परशुराम जयंती', detail: 'भगवान परशुराम जन्मोत्सव आणि विष्णू पूजा', href: '/parashurama-jayanti' },
  'Parivartini Ekadashi': { title: 'परिवर्तिनी एकादशी', detail: 'वामन/विष्णू योगनिद्रा पूजा आणि व्रत', href: '/parivartini-ekadashi' },
  'Pitrupaksha': { title: 'पितृपक्ष', detail: 'पितृतर्पण, श्राद्ध आणि दानधर्म', href: '/pitrupaksha' },
  'Prabodhini Ekadashi': { title: 'प्रबोधिनी एकादशी', detail: 'विष्णू जागरण आणि तुलसीविवाह पूर्वव्रत', href: '/prabodhini-ekadashi' },
  'Putrada Ekadashi Pausha': { title: 'पौष पुत्रदा एकादशी', detail: 'संततीसौख्य आणि विष्णू उपवास', href: '/pausha-putrada-ekadashi' },
  'Putrada Ekadashi Shravana': { title: 'श्रावण पुत्रदा एकादशी', detail: 'संततीसौख्य आणि विष्णू उपवास', href: '/shravana-putrada-ekadashi' },
  'Raksha Bandhan': { title: 'रक्षाबंधन', detail: 'राखी पूजन आणि भावाभगिनीचा स्नेहबंध', href: '/raksha-bandhan' },
  'Rama Ekadashi': { title: 'रमा एकादशी', detail: 'विष्णू पूजन आणि एकादशी उपवास', href: '/rama-ekadashi' },
  'Ram Navami': { title: 'राम नवमी', detail: 'श्रीराम जन्मोत्सव आणि मध्याह्न पूजा', href: '/ram-navami' },
  'Ratha Saptami': { title: 'रथसप्तमी', detail: 'सूर्यपूजन, स्नानदान आणि रथारूढ सूर्य स्मरण', href: '/ratha-saptami' },
  'Rishi Panchami': { title: 'ऋषिपंचमी', detail: 'सप्तऋषी पूजा आणि पंचमी स्नानव्रत', href: '/rishi-panchami' },
  'Sankashti Chaturthi': { title: 'संकष्टी चतुर्थी', detail: 'गणेश उपवास आणि चंद्रदर्शन पूजा', href: '/sankashti-chaturthi' },
  'Saphala Ekadashi': { title: 'सफला एकादशी', detail: 'सफलतेकरिता विष्णू पूजन आणि उपवास', href: '/saphala-ekadashi' },
  'Sharad Navaratri': { title: 'शारदीय नवरात्र', detail: 'घटस्थापना, देवी पूजन आणि नवरात्र उत्सव', href: '/sharad-navaratri' },
  'Shattila Ekadashi': { title: 'षट्तिला एकादशी', detail: 'तिळदान आणि विष्णू उपवास', href: '/shattila-ekadashi' },
  'Tripuri Purnima': { title: 'त्रिपुरी पौर्णिमा', detail: 'कार्तिक पौर्णिमा स्नानदान आणि दिव्यांचे दर्शन', href: '/tripuri-purnima' },
  'Tulsi Vivah': { title: 'तुलसी विवाह', detail: 'तुलसी-विष्णू विवाहपूजा आणि प्रदक्षिणा', href: '/tulsi-vivah' },
  'Upanga Lalita Vrata': { title: 'उपांगललिता व्रत', detail: 'ललिता देवी पूजन आणि विशेष व्रत विधी', href: '/upanga-lalita-vrata' },
  'Utpanna Ekadashi': { title: 'उत्पन्ना एकादशी', detail: 'एकादशी व्रत आरंभ आणि विष्णू पूजन', href: '/utpanna-ekadashi' },
  'Vaikuntha Chaturdashi': { title: 'वैशाख/वैद्यनाथ चतुर्दशी', detail: 'शिव आणि विष्णू पूजनाचे संयुक्त व्रत', href: '/vaikuntha-chaturdashi' },
  'Vamana Jayanti': { title: 'वामन जयंती', detail: 'भगवान वामन अवतार जन्मोत्सव', href: '/vamana-jayanti' },
  'Varaha Jayanti': { title: 'वराह जयंती', detail: 'भगवान वराह अवतार स्मरण पूजा', href: '/varaha-jayanti' },
  'Varuthini Ekadashi': { title: 'वरूथिनी एकादशी', detail: 'विष्णू व्रत आणि संरक्षणार्थ पूजा', href: '/varuthini-ekadashi' },
  'Vasant Panchami': { title: 'वसंत पंचमी', detail: 'सरस्वती पूजन, विद्याभ्यास आणि पीत वस्त्र', href: '/vasant-panchami' },
  'Vat Savitri': { title: 'वट सावित्री व्रत', detail: 'वटवृक्ष पूजा आणि सावित्री-सत्यवान कथा', href: '/vat-savitri-vrat' },
  'Vijaya Ekadashi': { title: 'विजया एकादशी', detail: 'विजयप्राप्ती आणि विष्णू उपवास', href: '/vijaya-ekadashi' },
  'Vijayadashami': { title: 'विजयादशमी', detail: 'शस्त्रपूजन, सीमोल्लंघन आणि विजय उत्सव', href: '/vijayadashami' },
  'Vishnu Parivartana Utsav': { title: 'विष्णू परिवर्तनोत्सव', detail: 'विष्णूंची शयनावस्था बदलणारी पर्वपूजा', href: '/vishnu-parivartana-utsav' },
  'Yama Dvitiya': { title: 'यम द्वितीया', detail: 'यमराज स्मरण आणि भावाबहिणीचे भोजन', href: '/yama-dvitiya' },
  'Yogini Ekadashi': { title: 'योगिनी एकादशी', detail: 'विष्णू पूजन आणि योगिनी व्रत उपवास', href: '/yogini-ekadashi' },
};

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(value, days) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return dateKey(date);
}

function getPanchang(date) {
  if (!panchangCache.has(date)) {
    const [year, month, day] = date.split('-').map(Number);
    const localNoon = new Date(Date.UTC(year, month - 1, day, 12));
    panchangCache.set(date, getPanchangam(localNoon, observer, { timezoneOffset, calendarType }));
  }
  return panchangCache.get(date);
}

function matchesRule(date, rule) {
  const panchang = getPanchang(date);
  if (rule.festival) {
    return panchang.festivals?.some((festival) => festival.name === rule.festival) || false;
  }
  if (rule.tithiKind) {
    const expectedIndex = rule.tithiKind === 'Ekadashi'
      ? (rule.paksha === 'Krishna' ? 26 : 11)
      : rule.tithiKind === 'Pratipada'
        ? (rule.paksha === 'Krishna' ? 16 : 1)
        : rule.tithiKind === 'Chaturthi'
          ? (rule.paksha === 'Krishna' ? 19 : 4)
          : rule.tithiKind === 'Trayodashi'
            ? (rule.paksha === 'Krishna' ? 28 : 13)
            : rule.tithiKind === 'Purnima'
              ? 15
              : rule.tithiKind === 'Amavasya'
                ? 30
                : null;

    return expectedIndex !== null
      && panchang.tithi === expectedIndex
      && (!rule.paksha || panchang.paksha === rule.paksha);
  }

  const tithiIndex = pakshaTithis[rule.paksha]?.indexOf(rule.tithi);

  return panchang.masa?.name === rule.masa
    && Boolean(panchang.masa?.isAdhika) === Boolean(rule.isAdhika)
    && panchang.paksha === rule.paksha
    && tithiIndex >= 0
    && panchang.tithi === tithiIndex + (rule.paksha === 'Krishna' ? 15 : 0);
}

function findDate(rule, from, to) {
  for (let cursor = new Date(`${from}T00:00:00Z`); cursor <= new Date(`${to}T00:00:00Z`); cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const date = dateKey(cursor);
    if (matchesRule(date, rule)) return date;
  }
  return null;
}

const yearInPune = Number(new Intl.DateTimeFormat('en', { timeZone: timezone, year: 'numeric' }).format(new Date()));
const occurrences = [];

for (const definition of definitions) {
  for (const year of [yearInPune - 1, yearInPune, yearInPune + 1]) {
    const startDate = findDate(definition.startRule, `${year}-01-01`, `${year}-12-31`);
    if (!startDate) {
      throw new Error(`Could not resolve ${definition.id} start rule for ${year} in Pune.`);
    }

    const endDate = findDate(definition.endRule, startDate, addDays(startDate, 60));
    if (!endDate) {
      throw new Error(`Could not resolve ${definition.id} end rule for ${year} in Pune.`);
    }

    occurrences.push({
      ...definition,
      key: `${definition.id}-${year}`,
      year,
      startDate,
      endDate,
      showFromDate: addDays(startDate, -2),
    });
  }
}

const dynamicKeys = new Set(occurrences.map((item) => item.key));

function pushDynamicOccurrence(id, year, date, title, detail, href) {
  const key = `${id}-${year}-${date}`;
  if (dynamicKeys.has(key)) return;
  dynamicKeys.add(key);
  occurrences.push({
    id,
    key,
    year,
    title: { mr: title },
    message: { mr: detail },
    linkLabel: { mr: 'माहिती पहा' },
    href,
    startDate: date,
    endDate: date,
    showFromDate: addDays(date, -2),
  });
}

function festivalMarathi(festival) {
  const name = festival.name || '';
  if (marathiEvents[name]) return marathiEvents[name];

  const normalizedName = name
    .replace(/\([^)]*\)/g, '')
    .replace(/[^a-z0-9]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const folderEvent = Object.entries(shastrarthFolderEvents).find(([folderName]) => {
    const normalizedFolder = folderName
      .replace(/[^a-z0-9]+/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return normalizedName === normalizedFolder
      || normalizedName.includes(normalizedFolder)
      || normalizedFolder.includes(normalizedName);
  })?.[1];
  if (folderEvent) return folderEvent;

  if (name.includes('Ekadashi')) {
    return {
      title: 'एकादशी व्रत',
      detail: 'विष्णू पूजन व एकादशी उपवास',
      href: '/category/एकादशी-व्रते-व-संबंधित-उत्सव',
    };
  }
  if (name.includes('Chaturthi')) {
    return { title: 'चतुर्थी व्रत', detail: 'गणेश पूजन व चतुर्थी व्रत', href: '/category/चतुर्थी-व्रते' };
  }
  if (name.includes('Pradosh')) {
    return { title: 'प्रदोष व्रत', detail: 'सायंकाळी शिव पूजन व प्रदोष व्रत', href: '/category/शास्त्रार्थ' };
  }
  return { title: 'शास्त्रीय उत्सव', detail: 'शास्त्रीय विधी व विशेष पूजा', href: '/category/शास्त्रार्थ' };
}

for (const year of [yearInPune - 1, yearInPune, yearInPune + 1]) {
  let previousSunRashi = null;
  for (let cursor = new Date(`${year}-01-01T00:00:00Z`); cursor <= new Date(`${year}-12-31T00:00:00Z`); cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const date = dateKey(cursor);
    const panchang = getPanchang(date);
    const sunRashi = panchang.planetaryPositions?.Sun?.rashi;

    if (previousSunRashi === 8 && sunRashi === 9) {
      pushDynamicOccurrence('makar-sankranti', year, date, 'मकर संक्रांति', 'सूर्याचे उत्तरायण आणि तिळगुळदानाची संक्रांति', '/category/शास्त्रार्थ');
    }

    for (const festival of panchang.festivals || []) {
      if (festival.category === 'solar' && (festival.dailyNames || []).includes('Makar Sankranti (Thai Pongal)')) {
        pushDynamicOccurrence('makar-sankranti', year, date, 'मकर संक्रांति', 'सूर्याचे उत्तरायण आणि तिळगुळदानाची संक्रांति', '/category/शास्त्रार्थ');
      }
      if (['ekadashi', 'pradosham', 'chaturthi', 'tithi', 'vrat', 'major', 'jayanti', 'utsava', 'festival', 'seasonal'].includes(festival.category)) {
        const event = festivalMarathi(festival);
        if (event) {
          const id = (festival.name || 'tithi-festival').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          pushDynamicOccurrence(id, year, date, event.title, event.detail, event.href);
        }
      }
    }

    if (panchang.tithi === 4) {
      pushDynamicOccurrence('shukla-chaturthi', year, date, 'शुक्ल चतुर्थी', 'गणेश पूजन व चतुर्थी व्रत', '/category/चतुर्थी-व्रते');
    }
    if (panchang.tithi === 19) {
      pushDynamicOccurrence('sankashti-chaturthi', year, date, 'संकष्टी चतुर्थी', 'चंद्रदर्शनपूर्वी गणेश उपवास व व्रत', '/Sankashti-Chaturthi');
    }
    if (panchang.tithi === 11) {
      pushDynamicOccurrence('shukla-ekadashi', year, date, 'शुक्ल पक्ष एकादशी', 'विष्णू पूजन व एकादशी उपवास', '/category/एकादशी-व्रते-व-संबंधित-उत्सव');
    }
    if (panchang.tithi === 26) {
      pushDynamicOccurrence('krishna-ekadashi', year, date, 'कृष्ण पक्ष एकादशी', 'विष्णू पूजन व एकादशी उपवास', '/category/एकादशी-व्रते-व-संबंधित-उत्सव');
    }
    if (panchang.tithi === 15) {
      pushDynamicOccurrence('purnima', year, date, 'पौर्णिमा', 'पौर्णिमा उत्सव व विशेष पूजा', '/category/शास्त्रार्थ');
    }
    if (panchang.tithi === 30) {
      pushDynamicOccurrence('amavasya', year, date, 'अमावस्या', 'अमावस्या श्राद्ध / पूजा', '/category/शास्त्रार्थ');
    }

    previousSunRashi = sunRashi ?? previousSunRashi;
  }
}

const familyName = (banner) => {
  const title = banner.title?.mr || '';
  if (title.includes('चतुर्थी')) return 'चतुर्थी';
  if (title.includes('एकादशी')) return 'एकादशी';
  if (title.includes('पौर्णिमा')) return 'पौर्णिमा';
  if (title.includes('अमावस्या')) return 'अमावस्या';
  if (title.includes('प्रदोष')) return 'प्रदोष';
  if (title.includes('संक्रांति')) return 'संक्रांति';
  return banner.id;
};

occurrences.sort((left, right) => left.startDate.localeCompare(right.startDate));
const uniqueOccurrences = [];
for (const occurrence of occurrences) {
  const family = familyName(occurrence);
  const duplicate = uniqueOccurrences.find((existing) => {
    if (familyName(existing) !== family) return false;
    const difference = (new Date(`${occurrence.startDate}T00:00:00Z`) - new Date(`${existing.startDate}T00:00:00Z`)) / 86400000;
    return difference >= 0 && difference <= 1;
  });
  if (!duplicate) uniqueOccurrences.push(occurrence);
}
occurrences.length = 0;
occurrences.push(...uniqueOccurrences);

occurrences.sort((left, right) => left.showFromDate.localeCompare(right.showFromDate));
fs.writeFileSync(outputPath, `${JSON.stringify(occurrences, null, 2)}\n`);