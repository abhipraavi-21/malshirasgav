export const recordFields={
 projects:[
  ['location',['ठिकाण','Location'],'text','pair'],
  ['budget',['मंजूर अंदाजपत्रक (₹)','Approved budget (₹)'],'number'],
  ['startDate',['सुरुवात','Start date'],'date'],
  ['endDate',['पूर्णत्वाची तारीख','Completion date'],'date'],
  ['projectStatus',['प्रकल्पाची स्थिती','Project status'],'text','pair'],
  ['progress',['पडताळलेली प्रगती (%)','Verified progress (%)'],'number']
 ],
 representatives:[
  ['designation',['पद','Designation'],'text','pair'],
  ['tenure',['कार्यकाळ','Tenure'],'text','pair'],
  ['contact',['मंजूर सार्वजनिक संपर्क','Approved public contact'],'text','pair']
 ],
 schemes:[
  ['eligibility',['पात्रता','Eligibility'],'text','pair'],
  ['documents',['आवश्यक कागदपत्रे','Required documents'],'text','pair'],
  ['steps',['अर्ज प्रक्रिया','Application guidance'],'text','pair'],
  ['verifiedDate',['पडताळणीची तारीख','Last verified'],'date']
 ],
 services:[
  ['documents',['आवश्यक कागदपत्रे','Required documents'],'text','pair'],
  ['steps',['अर्ज प्रक्रिया','Application guidance'],'text','pair']
 ],
 finances:[['financialYear',['आर्थिक वर्ष','Financial year'],'text','pair']],
 events:[['location',['ठिकाण','Location'],'text','pair']],
 meetings:[['location',['ठिकाण','Venue'],'text','pair']],
}

const pair=(key,mr,en)=>[key,[mr,en],'text','pair']
const field=(key,mr,en,type='text')=>[key,[mr,en],type]
const reporting=[
 field('financialYear','आर्थिक वर्ष (YYYY–YY)','Financial year (YYYY-YY)'),
 field('periodStart','अहवाल प्रारंभ','Reporting start','date'),
 field('periodEnd','अहवाल समाप्ती','Reporting end','date')
]
const criterion=field('criterion','निकष क्रमांक (उदा. 1.4)','Criterion number (e.g. 1.4)')
const place=pair('location','ठिकाण','Location')
const outcome=pair('outcome','पडताळलेला परिणाम','Verified outcome')
Object.assign(recordFields,{
 'campaign-settings':[
  field('start','प्रारंभ','Start date','date'),field('end','समाप्ती','End date','date'),
  field('version','प्रश्नावली आवृत्ती','Questionnaire version','date'),pair('participation','मंजूर सहभाग स्थिती','Approved participation status'),
  pair('populationGroup','मंजूर लोकसंख्या गट','Approved population category')
 ],
 'campaign-criteria':[
  criterion,field('version','प्रश्नावली आवृत्ती','Questionnaire version','date'),...reporting,
  pair('department','जबाबदार विभाग','Department'),pair('unit','मोजमापाचे एकक','Unit'),
  field('activityStatus','कामाची स्थिती (in-progress किंवा completed)','Activity status (in-progress or completed)'),
  field('target','मंजूर लक्ष्य','Approved target','number'),field('achieved','मंजूर साध्य मूल्य','Approved achieved value','number')
 ],
 'campaign-evidence':[criterion,...reporting,pair('documentType','दस्तऐवज प्रकार','Document type')],
 'internal-evidence':[criterion,...reporting,pair('documentType','दस्तऐवज प्रकार','Document type')],
 initiatives:[criterion,place,pair('problem','समस्या','Problem'),pair('solution','उपाय','Solution'),pair('involvement','लोकसहभाग','Community involvement'),outcome],
 participation:[criterion,place,field('participants','प्रत्यक्ष सहभागी','Actual participants','number'),outcome],
 infrastructure:[place,field('quantity','पडताळलेले मोजमाप','Verified quantity','number'),pair('unit','एकक','Unit'),field('latitude','अक्षांश','Latitude','coordinate'),field('longitude','रेखांश','Longitude','coordinate')],
 awards:[pair('authority','पुरस्कार देणारे प्राधिकरण','Awarding authority'),outcome],
 'official-visits':[place,pair('authority','भेट देणारे प्राधिकरण','Visiting authority'),outcome],
 press:[pair('outlet','माध्यम','Publication')]
})
recordFields.projects.push(criterion,pair('department','विभाग','Department'),pair('funding','निधी स्रोत','Funding source'),field('expenditure','प्रत्यक्ष खर्च (₹)','Actual expenditure (₹)','number'),field('beforeDate','पूर्वीच्या छायाचित्राची तारीख','Before photo date','date'),field('afterDate','नंतरच्या छायाचित्राची तारीख','After photo date','date'),outcome)
recordFields.pages=[
 field('officePhone','मंजूर कार्यालयीन दूरध्वनी','Approved office phone'),
 field('officeEmail','मंजूर कार्यालयीन ईमेल','Approved office email'),
 pair('officeHours','मंजूर कार्यालयीन वेळ','Approved office hours')
]
recordFields.services.push(pair('fees','पडताळलेले शुल्क','Verified fees'),pair('servicePeriod','लागू सेवा कालावधी','Service period'),pair('authority','जबाबदार कार्यालय','Responsible authority'))
