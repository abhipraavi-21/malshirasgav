import {campaignPages,campaignPath} from './campaign-data.js'
export const name=['ग्रामपंचायत माळशिरस','Gram Panchayat Malshiras']
export const location=['माळशिरस · पुरंदर · पुणे','Malshiras · Purandar · Pune']
export const map='https://maps.app.goo.gl/wpSsJtLR3XAcHyvK9'
export const empty=['मंजूर माहिती उपलब्ध झाल्यावर येथे प्रसिद्ध केली जाईल.','Approved information will appear here when available.']
export const provisional=['जनगणना २०११ — प्राथमिक ऐतिहासिक माहिती','Census 2011 — Provisional Historical Data']
export const stats=[
 ['3,571','एकूण लोकसंख्या','Total population'],['720','एकूण कुटुंबे','Households'],
 ['76.40%','साक्षरता दर','Literacy rate'],['34.91 km²','भौगोलिक क्षेत्रफळ','Geographical area']
]
export const pages=Object.fromEntries([
 ['', 'मुखपृष्ठ','Home'],
 ['about-village','गावाची ओळख','Village Profile','माळशिरस हे पुणे जिल्ह्यातील पुरंदर तालुक्यातील कृषिप्रधान गाव आहे. श्री भुलेश्वर मंदिर आणि निसर्गरम्य परिसर ही गावाची विशेष ओळख आहे.','Malshiras is an agricultural village in Purandar Taluka, Pune District. Shri Bhuleshwar Temple and its surrounding landscape are part of the village’s identity.'],
 ['history','इतिहास आणि संस्कृती','History & Culture','गावाची कृषी परंपरा आणि श्री भुलेश्वर मंदिराचा वारसा माळशिरसच्या सांस्कृतिक जीवनाशी जोडलेले आहेत.','Malshiras’s agricultural traditions and Shri Bhuleshwar Temple are closely tied to its cultural identity.'],
 ['vision-mission','दृष्टी आणि ध्येय','Vision & Mission','प्रस्तावित दृष्टी: स्वच्छ, सुंदर, सक्षम, डिजिटल आणि स्वयंपूर्ण माळशिरस घडवणे. लोकसहभाग आणि पारदर्शक प्रशासनाद्वारे प्रत्येक ग्रामस्थाचे जीवनमान उंचावणे.','Proposed vision: Build a clean, green, digitally connected and self-reliant Malshiras. Improve quality of life through public participation and transparent governance.'],
 ['village-statistics','गावाची आकडेवारी','Village Statistics','२०११ च्या प्राथमिक आकडेवारीत लोकसंख्या, कुटुंबे, साक्षरता आणि क्षेत्रफळाचा समावेश आहे.','Provisional figures cover population, households, literacy and area.'],
 ['gram-panchayat','ग्रामपंचायत','Gram Panchayat','स्थानिक पायाभूत सुविधा, नागरी सेवा आणि ग्रामसभेच्या कामकाजाची माहिती येथे मिळेल.','Explore local infrastructure, citizen information and Gram Sabha records.'],
 ['representatives','लोकप्रतिनिधी','Representatives','ग्रामपंचायतीच्या पदांची जबाबदारी आणि मंजूर प्रतिनिधी नोंदी.','Panchayat roles and published representative records.'],
 ['gram-sabha','ग्रामसभा','Gram Sabha','ग्रामसभेचे वेळापत्रक, कार्यसूची आणि मंजूर ठराव येथे प्रसिद्ध होतील.','Meeting schedules, agendas and approved resolutions will be published here.'],
 ['citizen-services','नागरिक सेवा','Citizen Services','दाखले, कर आणि अर्जांसाठी योग्य सेवा शोधा.','Find guidance for certificates, local taxes and applications.'],
 ['government-schemes','शासकीय योजना','Government Schemes','योजनांची माहिती आणि अधिकृत अर्ज पोर्टल शोधा.','Browse programme information and find official application channels.'],
 ['development-works','विकासकामे','Development Works','रस्ते, पाणीपुरवठा, स्वच्छता, ऊर्जा आणि सार्वजनिक सुविधांसाठी मंजूर प्रकल्पांची माहिती.','Review approved projects covering roads, water, sanitation, energy and public facilities.'],
 ['transparency','पारदर्शकता','Transparency','मंजूर अंदाजपत्रके, लेखापरीक्षण अहवाल आणि खर्चाची कागदपत्रे.','Find approved budgets, audit reports and expenditure documents.'],
 ['rti','माहितीचा अधिकार','Right to Information','अर्ज सादर करण्यापूर्वी संबंधित जनमाहिती अधिकारी आणि अर्ज स्वीकारण्याची पद्धत कार्यालयाकडून तपासा.','Confirm the designated Public Information Officer and submission process with the office.'],
 ['education','शिक्षण','Education','शाळांची प्राथमिक निर्देशिका, २०११ ची शैक्षणिक आकडेवारी आणि विद्यार्थ्यांसाठी साधने.','Explore a provisional school directory, 2011 education data and student resources.'],
 ['healthcare','आरोग्य','Healthcare','स्थानिक आरोग्य केंद्रे, सेवा आणि शिबिरांची मंजूर माहिती येथे उपलब्ध होईल.','Approved details for local health facilities, services and camps will appear here.'],
 ['agriculture','शेती','Agriculture','जलसंधारण, मृदा आरोग्य आणि शाश्वत शेतीसाठी शासकीय साधनांचा वापर करा.','Find public resources for water conservation, soil health and sustainable farming.'],
 ['village-facilities','गावातील सुविधा','Village Facilities','पाणी, स्वच्छता, सार्वजनिक जागा आणि वाहतूक सुविधांची नोंद पडताळणीनंतर प्रसिद्ध होईल.','Water, sanitation, public space and transport listings will appear after verification.'],
 ['tourism','पर्यटन आणि वारसा','Tourism & Heritage','श्री भुलेश्वर मंदिर हे माळशिरस येथील शिवमंदिर आहे. त्याचे दगडी बांधकाम आणि शिल्पपट या वारशाची ओळख आहेत.','Shri Bhuleshwar Temple is a Shiva temple in Malshiras. Its stone construction and sculptured panels are features of the site.'],
 ['notices','सूचना आणि बातम्या','Notices & News','मंजूर कार्यालयीन सूचना आणि सार्वजनिक घोषणांसाठी हे पृष्ठ वापरा.','Find published Panchayat notices and public announcements here.'],
 ['events','कार्यक्रम','Events','मंजूर सामुदायिक कार्यक्रमांची दिनदर्शिका पहा.','Browse the calendar of approved community events.'],
 ['gallery','छायाचित्र दालन','Gallery','श्री भुलेश्वर मंदिर आणि परिसराची छायाचित्रे.','Photographs of Shri Bhuleshwar Temple and its surroundings.'],
 ['downloads','डाउनलोड','Downloads','प्रसिद्ध केलेले अर्ज आणि सार्वजनिक दस्तऐवज शोधा.','Search published forms and public documents.'],
 ['grievances','तक्रार निवारण','Grievance Support','ऑनलाइन तक्रार नोंदणी सध्या बंद आहे. कार्यालयाची पडताळलेली संपर्क माहिती मंजुरीनंतर प्रसिद्ध होईल.','Online grievance submission is disabled. Verified office contact details will be published after approval.'],
 ['contact','संपर्क','Contact Us','ग्रामपंचायत माळशिरस, तालुका पुरंदर, जिल्हा पुणे, महाराष्ट्र, पिनकोड ४१२१०४.','Gram Panchayat Malshiras, Purandar Taluka, Pune District, Maharashtra, PIN 412104.'],
 ['privacy','गोपनीयता धोरण','Privacy Policy','सार्वजनिक पोर्टलवर वैयक्तिक माहिती स्वीकारणारे फॉर्म बंद आहेत. भाषा आणि वाचनाच्या पसंती ब्राउझरमध्ये साठवल्या जातात.','Public forms that collect personal information are disabled. Language and reading preferences are stored in your browser.'],
 ['policies','संकेतस्थळ धोरणे','Website Policies','हे पोर्टल सादरीकरणासाठी आहे. प्राथमिक नोंदी वापरण्यापूर्वी संबंधित कार्यालयाकडून पडताळा.','This portal is a prototype. Check provisional records with the relevant office before relying on them.'],
 ['accessibility','सुलभता','Accessibility Statement','मजकूराचा आकार, उच्च विरोधाभास आणि कीबोर्ड नेव्हिगेशन उपलब्ध आहे. औपचारिक सुलभता तपासणी प्रलंबित आहे.','Text resizing, high contrast and keyboard navigation are available. A formal accessibility audit is pending.'],
 ['faq','मदत आणि प्रश्न','Help & FAQs','अर्ज, ऐतिहासिक आकडे आणि कार्यालयीन मार्गदर्शनाबद्दल नेहमी विचारले जाणारे प्रश्न.','Common questions about applications, historical data and visiting the office.'],['sitemap','संकेतस्थळ नकाशा','Sitemap','गाव, प्रशासन, सार्वजनिक सेवा आणि मदत पृष्ठांचे थेट दुवे.','Browse direct links to village information, administration, public services and help.'],['search','शोध निकाल','Search Results','गाव, सेवा, योजना आणि प्रसिद्ध नोंदी मराठी किंवा इंग्रजीत शोधा.','Search village information, services, schemes and published records in Marathi or English.'],['government-portals','शासकीय संकेतस्थळे','Government Portals','अर्ज, पंचायत नोंदी, जमीन अभिलेख व योजनांसाठी अधिकृत दुवे.','Official links for applications, Panchayat records, land records and schemes.'],
 ...campaignPages
].map(([id,m,e,...body])=>[id,{id,title:[m,e],body:body.length?body:empty}]))
export const groups=[
 ['गावाविषयी','About Village',['about-village','history','vision-mission','village-statistics','tourism']],
 ['प्रशासन','Administration',['gram-panchayat','representatives','gram-sabha','awards-visits']],
 ['अभियान २०२६–२७','Campaign 2026–27',[campaignPath,'campaign-evidence','campaign-summary']],
 ['नागरिक सेवा','Citizen Services',['citizen-services','downloads','grievances']],
 ['विकासकामे','Development Works',['development-works','village-initiatives','public-participation','infrastructure-register','education','healthcare','agriculture','village-facilities','social-development']],
 ['शासकीय योजना','Government Schemes',['government-schemes']],
 ['पारदर्शकता','Transparency',['transparency','rti']],
 ['माध्यम केंद्र','Media Centre',['media-centre','notices','events','gallery']]
]
const serviceSite='https://aaplesarkar.mahaonline.gov.in/'
const serviceListing=serviceSite+'en/CommonForm/CitizenServices_RTS'
const entry=([id,m,e,category,url,mb,eb])=>({slug:id,title:[m,e],category,url,body:[mb,eb]})
export const services=[
 ['birth-certificate','जन्म दाखला','Birth Certificate','certificates',serviceListing,'जन्म नोंदीचा उतारा मिळवण्यासाठी संबंधित जन्म-मृत्यू नोंदणी कार्यालयाशी संपर्क साधा.','Contact the registrar for the place of birth to request an extract of the birth record.'],
 ['death-certificate','मृत्यू दाखला','Death Certificate','certificates',serviceListing,'मृत्यू नोंदीच्या प्रतीसाठी संबंधित नोंदणी कार्यालयाकडे चौकशी करा.','Ask the relevant registration office for a copy of the death record.'],
 ['residence-certificate','रहिवासी दाखला','Residence Certificate','certificates',serviceListing,'रहिवासी दाखल्यासाठी पत्त्याचा पुरावा आणि पात्रता अधिकृत पोर्टलवर तपासा.','Check address evidence and eligibility on the official service portal.'],
 ['marriage-registration','विवाह नोंदणी','Marriage Registration','certificates',serviceListing,'विवाह नोंदणीसाठी संबंधित निबंधकाकडून कागदपत्रे आणि कार्यक्षेत्र तपासा.','Confirm the documents and jurisdiction with the relevant marriage registrar.'],
 ['bpl-certificate','दारिद्र्यरेषेखालील दाखला','BPL Certificate','certificates',serviceListing,'दारिद्र्यरेषेखालील अधिकृत नोंदीतील समावेशाचा दाखला.','Evidence of inclusion in the relevant Below Poverty Line record.'],
 ['no-dues-certificate','थकबाकी नसल्याचा दाखला','No Dues Certificate','certificates',serviceListing,'ग्रामपंचायत खात्यातील थकबाकीची स्थिती तपासा.','Confirm whether Panchayat dues are outstanding.'],
 ['assessment-extract','कर आकारणी उतारा / नमुना ८','Assessment Extract / Form 8','certificates',serviceListing,'मालमत्ता कर आकारणी नोंदीचा उतारा.','An extract of the Panchayat property assessment record.'],
 ['property-tax','मालमत्ता कर','Property Tax','tax',null,'मालमत्ता क्रमांक आणि मागील पावतीसह कर खात्याची माहिती कार्यालयात तपासा.','Ask the Panchayat office to check your account using the property number and previous receipt.'],
 ['water-tax','पाणीपट्टी','Water Tax','tax',null,'पाणी जोडणी क्रमांक आणि मागील पावतीसह शुल्काची चौकशी करा.','Ask the Panchayat office about charges using your connection number and prior receipt.'],
 ['schemes','शासकीय योजना','Government Schemes','support','/government-schemes','पात्रता आणि अर्जासाठी अधिकृत दुवे पाहा.','Find eligibility guidance and official application links.'],
 ['grievance-support','तक्रार निवारण','Grievance Support','support','/grievances','तक्रार प्रक्रियेची सद्यस्थिती पाहा.','Check the current grievance submission arrangements.'],
 ['digital-8a','डिजिटल स्वाक्षरीत ८अ','Digitally Signed 8A','land','https://digitalsatbara.mahabhumi.gov.in/DSLR/Login/Login/','महाभूमीच्या अधिकृत पोर्टलवर महसूल खात्याचा डिजिटल स्वाक्षरीत ८अ उतारा मिळवा. हा ग्रामपंचायतीचा मालमत्ता आकारणी नमुना ८ यापेक्षा वेगळा आहे.','Get a digitally signed revenue account extract from MahaBhumi. Digital 8A is separate from the Panchayat’s property assessment Form 8.'],
 ['self-declaration','स्वयंघोषणापत्र मार्गदर्शन','Self-declaration Guidance','support',serviceSite,'निवडलेल्या सेवेसाठी संबंधित विभागाने दिलेला स्वयंघोषणापत्राचा नमुना आणि कागदपत्रांची यादी तपासा.','Check the prescribed self-declaration format and document checklist for your chosen service.'],
 ['emergency-helplines','आपत्कालीन मदत','Emergency Helplines','support','https://www.mha.gov.in/emergency-response-support-system-erss','पोलीस, अग्निशमन किंवा वैद्यकीय आपत्कालीन मदतीसाठी ११२ वर संपर्क करा.','Call 112 for urgent police, fire or medical emergency assistance.'],
 ['application-downloads','अर्ज डाउनलोड','Application Downloads','support','/downloads','मंजूर अर्ज आणि दस्तऐवज शोधा.','Find approved forms and documents.']
].map(entry)
export const schemes=[
 ['pmay-g','प्रधानमंत्री आवास योजना – ग्रामीण','PM Awas Yojana – Gramin','housing','https://pmayg.nic.in/','पात्र ग्रामीण कुटुंबांसाठी घरकुल सहाय्य.','Housing assistance for eligible rural households.'],
 ['pm-kisan','पीएम किसान सन्मान निधी','PM Kisan Samman Nidhi','farming','https://pmkisan.gov.in/','पात्र शेतकरी कुटुंबांसाठी उत्पन्न सहाय्य.','Income support for eligible farming families.'],
 ['pmfby','प्रधानमंत्री पीक विमा योजना','PM Fasal Bima Yojana','farming','https://pmfby.gov.in/','अधिसूचित पिकांसाठी हंगामी विमा संरक्षण.','Seasonal insurance for notified crops.'],
 ['lek-ladki','लेक लाडकी योजना','Lek Ladki Yojana','support','https://www.zpbeed.gov.in/en/scheme/lek-ladki-yojana/','पात्र मुलींच्या शिक्षण आणि विकासासाठी टप्प्यांनुसार सहाय्य.','Milestone-based support for eligible girls’ education and development.'],
 ['vishwakarma','पीएम विश्वकर्मा','PM Vishwakarma','employment','https://pmvishwakarma.gov.in/','पारंपरिक कारागिरांसाठी प्रशिक्षण आणि व्यवसाय सहाय्य.','Training and livelihood support for traditional artisans.'],
 ['jal-jeevan','जल जीवन मिशन','Jal Jeevan Mission','infrastructure','https://jaljeevanmission.gov.in/','ग्रामीण घरांसाठी नळाद्वारे पाणीपुरवठा.','Rural household tap water connections.'],
 ['swachh-bharat','स्वच्छ भारत मिशन – ग्रामीण','Swachh Bharat Mission – Gramin','infrastructure','https://swachhbharatmission.ddws.gov.in/','ग्रामीण स्वच्छता आणि कचरा व्यवस्थापन.','Rural sanitation and waste management.'],
 ['mgnrega','महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार हमी योजना','MGNREGA','employment','https://nrega.nic.in/','ग्रामीण कुटुंबांसाठी मजुरी रोजगाराची हमी.','Guaranteed wage employment for rural households under the Act.'],
 ['ayushman','आयुष्मान भारत','Ayushman Bharat','health','https://pmjay.gov.in/','पात्र कुटुंबांसाठी रुग्णालयीन उपचार संरक्षण.','Hospitalisation coverage for eligible households.'],
 ['umed','उमेद महाराष्ट्र','UMED Maharashtra','employment','https://umed.in/','महिला बचत गट आणि ग्रामीण उपजीविकेसाठी सहाय्य.','Supports women’s self-help groups and rural livelihoods.'],
 ['ujjwala','प्रधानमंत्री उज्ज्वला योजना','PM Ujjwala Yojana','housing','https://www.pmuy.gov.in/','पात्र कुटुंबांसाठी एलपीजी जोडणी सहाय्य.','LPG connection support for eligible households.'],
 ['mahadbt','महाडीबीटी','MahaDBT','farming','https://mahadbt.maharashtra.gov.in/','महाराष्ट्रातील विविध लाभ योजनांसाठी अर्ज पोर्टल.','Maharashtra portal for applications to various benefit schemes.']
].map(entry)
export const labels={land:['भूमी अभिलेख','Land records'],certificates:['दाखले','Certificates'],tax:['कर','Taxes'],support:['सहाय्य','Support'],housing:['घर व कुटुंब','Housing & households'],farming:['शेती','Agriculture'],infrastructure:['पायाभूत सुविधा','Infrastructure'],employment:['रोजगार','Employment'],health:['आरोग्य','Health']}
export const portals=[
 ['आपले सरकार','Aaple Sarkar',serviceSite],['ई-ग्रामस्वराज','eGramSwaraj','https://egramswaraj.gov.in/'],
 ['मेरी पंचायत','Meri Panchayat','https://meripanchayat.gov.in/'],['महाडीबीटी','MahaDBT','https://mahadbt.maharashtra.gov.in/'],
 ['महाभूलेख','MahaBhulekh','https://bhulekh.mahabhumi.gov.in/'],['डिजिलॉकर','DigiLocker','https://www.digilocker.gov.in/'],
 ['पीएम किसान','PM Kisan','https://pmkisan.gov.in/'],['मनरेगा','MGNREGA','https://nrega.nic.in/'],
 ['महाराष्ट्र शासन','Maharashtra Government','https://www.maharashtra.gov.in/'],['भारत सरकार','India Government Portal','https://www.india.gov.in/'],
 ['पुणे जिल्हा परिषद','Pune Zilla Parishad','https://www.punezp.gov.in/'],['ग्रामविकास विभाग','Maharashtra Rural Development Department','https://rdd.maharashtra.gov.in/']
]
export const photos=[
 ['temple','श्री भुलेश्वर मंदिराचे बाह्य दृश्य','Exterior of Shri Bhuleshwar Temple','Exterior'],
 ['carvings','मंदिरातील दगडी शिल्पे','Temple stone carvings','Interior_01'],
 ['landscape','गावाकडून दिसणारी मंदिराची टेकडी','Temple hill seen from the village','longShot']
]
export const photoSource=(suffix)=>'https://commons.wikimedia.org/wiki/File:Bhuleshwar_Temple_Malsiras_Pune_'+suffix+'.jpg'
export const recordPages={'notices':'notices','events':'events','development-works':'projects','downloads':'documents','transparency':'finances','gram-sabha':'meetings','representatives':'representatives','village-facilities':'facilities','education':'education','healthcare':'healthcare','gallery':'gallery','citizen-services':'services','government-schemes':'schemes'}
