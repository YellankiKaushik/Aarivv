// Initial locale navigation and primary action labels. Detailed instructions remain English.
const hi={Today:'आज',Capture:'विचार लिखें', 'Goals & plans':'लक्ष्य और योजना',Focus:'ध्यान',Knowledge:'ज्ञान',Learning:'सीखना',Family:'परिवार',Expenses:'खर्च', 'Settings & data':'सेटिंग्स और डेटा','Capture thought':'विचार दर्ज करें','Capture now':'विचार दर्ज करें','Start focus':'ध्यान शुरू करें','Complete task':'कार्य पूरा करें','Preview schedule':'समय-सारणी देखें','Reject draft':'मसौदा अस्वीकार करें','Add task':'कार्य जोड़ें','Save preferences':'पसंद सहेजें','Listen':'सुनें','Record':'रिकॉर्ड करें','Pause':'रोकें','Export JSON':'JSON निर्यात करें','Review your proposal':'प्रस्ताव की समीक्षा करें','Your next action':'अगला कार्य','Local workspace':'स्थानीय कार्यस्थल'};
const te={Today:'ఈ రోజు',Capture:'ఆలోచన నమోదు','Goals & plans':'లక్ష్యాలు మరియు ప్రణాళికలు',Focus:'ఏకాగ్రత',Knowledge:'జ్ఞానం',Learning:'అభ్యాసం',Family:'కుటుంబం',Expenses:'ఖర్చులు','Settings & data':'సెట్టింగ్‌లు మరియు డేటా','Capture thought':'ఆలోచన నమోదు','Capture now':'ఆలోచన నమోదు','Start focus':'ఏకాగ్రత ప్రారంభించు','Complete task':'పని పూర్తి చేయండి','Preview schedule':'ప్రణాళిక చూడండి','Reject draft':'ముసాయిదా తిరస్కరించండి','Add task':'పని జోడించండి','Save preferences':'ప్రాధాన్యతలు సేవ్ చేయండి','Listen':'వినండి','Record':'రికార్డు చేయండి','Pause':'ఆపండి','Export JSON':'JSON ఎగుమతి','Review your proposal':'ప్రతిపాదనను సమీక్షించండి','Your next action':'తదుపరి పని','Local workspace':'స్థానిక కార్యస్థలం'};
// Common controls, headings and release-critical guidance. User text, source
// quotes, IDs and provider model names are intentionally never translated.
const rows=`Microphone request cancelled.|माइक्रोफ़ोन का अनुरोध रद्द किया गया।|మైక్రోఫోన్ అభ్యర్థన రద్దయింది.
Recording discarded.|रिकॉर्डिंग हटा दी गई।|రికార్డింగ్ తొలగించబడింది.
Private reviewer mode (live services disabled)|निजी समीक्षक मोड (लाइव सेवाएँ बंद)|ప్రైవేట్ సమీక్షక మోడ్ (లైవ్ సేవలు నిలిపివేయబడ్డాయి)
Planning strategy|योजना की रणनीति|ప్రణాళిక వ్యూహం
Deadline first|समय-सीमा पहले|గడువు ముందు
Priority first|प्राथमिकता पहले|ప్రాధాన్యత ముందు
Quick wins first|छोटे काम पहले|చిన్న పనులు ముందు
Compare strategies|रणनीतियों की तुलना|వ్యూహాలను పోల్చండి
scheduled|निर्धारित|నిర్ణయించినవి
unscheduled|अनिर्धारित|నిర్ణయించనివి
Not feasible with fixed commitments|तय प्रतिबद्धताओं के साथ संभव नहीं|నిర్ణయించిన కట్టుబాట్లతో సాధ్యం కాదు
Install Aariv|आरिव इंस्टॉल करें|ఆరివ్ ఇన్‌స్టాల్ చేయండి
Install app|ऐप इंस्टॉल करें|యాప్ ఇన్‌స్టాల్ చేయండి
Add Aariv to your home screen. You can also use your browser menu to install it.|आरिव को होम स्क्रीन पर जोड़ें। आप ब्राउज़र मेन्यू से भी इंस्टॉल कर सकते हैं।|ఆరివ్‌ను హోమ్ స్క్రీన్‌కు జోడించండి. బ్రౌజర్ మెనూ నుంచీ ఇన్‌స్టాల్ చేయవచ్చు.
Use the browser menu to add Aariv to your home screen.|आरिव को होम स्क्रीन पर जोड़ने के लिए ब्राउज़र मेन्यू खोलें।|ఆరివ్‌ను హోమ్ స్క్రీన్‌కు జోడించడానికి బ్రౌజర్ మెనూను ఉపయోగించండి.
Speak|बोलें|మాట్లాడండి
Plan|योजना|ప్రణాళిక
Inbox|समीक्षा सूची|సమీక్షల జాబితా
You|आप|మీరు
Your workspaces|आपके कार्यक्षेत्र|మీ కార్యస్థలాలు
Ready to make your next move?|अगला कदम उठाने के लिए तैयार हैं?|తదుపరి అడుగు వేయడానికి సిద్ధమా?
Speak freely. Review your next steps, then make a plan.|खुलकर बोलें। अगले कदमों की समीक्षा करके योजना बनाएँ।|స్వేచ్ఛగా మాట్లాడండి. తదుపరి అడుగులను సమీక్షించి ప్రణాళిక చేయండి.
Speak your thoughts|अपने विचार बोलें|మీ ఆలోచనలను చెప్పండి
Tap to start recording|रिकॉर्डिंग शुरू करने के लिए टैप करें|రికార్డింగ్ ప్రారంభించడానికి తాకండి
Type instead|इसके बजाय लिखें|బదులుగా టైప్ చేయండి
Start with one thought|एक विचार से शुरू करें|ఒక ఆలోచనతో ప్రారంభించండి
No scheduled action yet.|अभी कोई निर्धारित काम नहीं है।|ఇంకా నిర్ణయించిన పని లేదు.
Approved actions|स्वीकृत कार्य|ఆమోదించిన పనులు
Suggestions waiting for review|समीक्षा के लिए प्रतीक्षारत सुझाव|సమీక్ష కోసం ఎదురుచూస్తున్న సూచనలు
Open inbox|समीक्षा सूची खोलें|సమీక్షల జాబితా తెరవండి
Synthetic demo is isolated from your personal workspace.|कृत्रिम डेमो आपके निजी कार्यक्षेत्र से अलग है।|నమూనా డెమో మీ వ్యక్తిగత కార్యస్థలం నుండి వేరు.
Start microphone|माइक्रोफ़ोन शुरू करें|మైక్రోఫోన్ ప్రారంభించండి
editable actions|संपादन योग्य कार्य|సవరించగల పనులు
Line|पंक्ति|పంక్తి
Confirmed entries only|केवल पुष्ट प्रविष्टियाँ|నిర్ధారించిన నమోదులు మాత్రమే
Reviewed receipt source|समीक्षित रसीद स्रोत|సమీక్షించిన రసీదు మూలం
Suggest receipt amount|रसीद की राशि सुझाएँ|రసీదు మొత్తాన్ని సూచించండి
Review receipt evidence|रसीद के प्रमाण की समीक्षा करें|రసీదు ఆధారాన్ని సమీక్షించండి
No unambiguous explicit INR receipt total.|रसीद में स्पष्ट INR कुल राशि नहीं मिली।|రసీదులో స్పష్టమైన INR మొత్తం లేదు.
Check the amount and category before confirming.|पुष्टि से पहले राशि और श्रेणी जाँचें।|నిర్ధారించే ముందు మొత్తం మరియు వర్గాన్ని తనిఖీ చేయండి.
Review external tasks and events|बाहरी कार्यों और कार्यक्रमों की समीक्षा करें|బాహ్య పనులు, ఈవెంట్‌లను సమీక్షించండి
First page only|केवल पहला पृष्ठ|మొదటి పేజీ మాత్రమే
Separate voice and browser runtime|अलग वॉइस और ब्राउज़र रनटाइम|ప్రత్యేక వాయిస్, బ్రౌజర్ రన్‌టైమ్
Worker type|वर्कर प्रकार|వర్కర్ రకం
Voice capture|वॉइस कैप्चर|వాయిస్ క్యాప్చర్
Reviewed browser snapshot|समीक्षित ब्राउज़र स्नैपशॉट|సమీక్షించిన బ్రౌజర్ స్నాప్‌షాట్
Allow one spoken review prompt (voice only)|एक बोला गया समीक्षा संदेश अनुमत करें (केवल वॉइस)|ఒక వాయిస్ సమీక్ష సందేశాన్ని అనుమతించండి
I authorize one bounded worker turn with the selected inputs.|मैं चुने गए इनपुट के साथ एक सीमित वर्कर टर्न अधिकृत करता हूँ।|ఎంచుకున్న ఇన్‌పుట్‌లతో ఒక పరిమిత వర్కర్ టర్న్‌కు అనుమతి ఇస్తున్నాను.
Arm one worker turn|एक वर्कर टर्न अधिकृत करें|ఒక వర్కర్ టర్న్‌ను అనుమతించండి
Revoke worker grant|वर्कर अनुमति रद्द करें|వర్కర్ అనుమతిని రద్దు చేయండి
Private grant expires in four minutes. Copy into the authorized worker only.|निजी अनुमति चार मिनट में समाप्त होगी। केवल अधिकृत वर्कर में कॉपी करें।|వ్యక్తిగత అనుమతి నాలుగు నిమిషాల్లో ముగుస్తుంది. అనుమతించిన వర్కర్‌లో మాత్రమే కాపీ చేయండి.
Assess meaning with AI|AI से अर्थ का आकलन करें|AI తో అర్థాన్ని అంచనా వేయండి
Review assessment|आकलन की समीक्षा|అంచనాను సమీక్షించండి
Apply reviewed assessment|समीक्षित आकलन लागू करें|సమీక్షించిన అంచనాను వర్తింపజేయండి
Uncertain assessment — use local practice.|अनिश्चित आकलन — स्थानीय अभ्यास करें।|అనిశ్చిత అంచనా — స్థానిక అభ్యాసం చేయండి.
Review extracted pages|निकाले गए पृष्ठों की समीक्षा करें|సేకరించిన పేజీలను సమీక్షించండి
Save selected pages|चुने गए पृष्ठ सहेजें|ఎంచుకున్న పేజీలను సేవ్ చేయండి
Page|पृष्ठ|పేజీ
Store only authorized text. Document AI supports PNG or static PDF up to five pages.|केवल अधिकृत टेक्स्ट रखें। PNG या पाँच पृष्ठ तक के स्थिर PDF समर्थित हैं।|అనుమతించిన పాఠ్యాన్ని మాత్రమే నిల్వ చేయండి. PNG లేదా ఐదు పేజీల వరకు స్థిర PDF మద్దతు ఉంది.
PNG or static PDF (1–5 pages), maximum 1 MB|PNG या स्थिर PDF (1–5 पृष्ठ), अधिकतम 1 MB|PNG లేదా స్థిర PDF (1–5 పేజీలు), గరిష్ఠం 1 MB
Stored in your private account.|आपके निजी खाते में संग्रहीत है।|మీ వ్యక్తిగత ఖాతాలో నిల్వ చేయబడింది.
Your private account stores confirmed workspace data. Sign out on shared devices.|आपके निजी खाते में कार्यक्षेत्र डेटा संग्रहीत है। साझा डिवाइस पर साइन आउट करें।|మీ వ్యక్తిగత ఖాతాలో కార్యస్థల డేటా నిల్వ ఉంటుంది. పంచుకున్న పరికరాలలో సైన్ అవుట్ చేయండి.
Choose your language. Your private account stores your workspace; AI requests require consent.|अपनी भाषा चुनें। निजी खाते में कार्यक्षेत्र संग्रहीत है; AI के लिए सहमति चाहिए।|మీ భాషను ఎంచుకోండి. వ్యక్తిగత ఖాతాలో కార్యస్థలం నిల్వ ఉంటుంది; AI కోసం సమ్మతి అవసరం.
Saved to your account|आपके खाते में सहेजा गया|మీ ఖాతాలో సేవ్ అయింది
Saving to your account…|आपके खाते में सहेजा जा रहा है…|మీ ఖాతాలో సేవ్ అవుతోంది…
Save failed. Export your changes and reload; no automatic retry.|सहेजना विफल। परिवर्तन निर्यात करें और फिर लोड करें।|సేవ్ విఫలమైంది. మార్పులను ఎగుమతి చేసి మళ్లీ లోడ్ చేయండి.
Store only authorized text. Document AI supports a single PNG or restricted static PDF.|केवल अधिकृत टेक्स्ट रखें। एक PNG या सीमित स्थिर PDF समर्थित है।|అనుమతించిన పాఠ్యాన్ని మాత్రమే నిల్వ చేయండి. ఒక PNG లేదా పరిమిత స్థిర PDF మద్దతు ఉంది.
Update preference|पसंद अपडेट करें|ప్రాధాన్యతను నవీకరించండి
Preference updated for future drafts.|आगामी मसौदों के लिए पसंद अपडेट की गई।|తదుపరి చిత్తుప్రతుల కోసం ప్రాధాన్యత నవీకరించబడింది.
Action inbox|स्वीकृत कार्य|ఆమోదించిన పనులు
Add a source|स्रोत जोड़ें|మూలాన్ని జోడించండి
Ask Sarvam for steps|Sarvam से चरण पूछें|Sarvam ను దశలు అడగండి
Availability date (IST)|उपलब्धता की तारीख (IST)|అందుబాటు తేదీ (IST)
Available from|कब से उपलब्ध|అందుబాటు ప్రారంభం
Available until|कब तक उपलब्ध|అందుబాటు ముగింపు
Build goal draft|लक्ष्य का मसौदा बनाएँ|లక్ష్య ముసాయిదా రూపొందించండి
Cancel|रद्द करें|రద్దు చేయండి
Cancel request|अनुरोध रद्द करें|అభ్యర్థన రద్దు చేయండి
Capture a thought ↗|विचार दर्ज करें ↗|ఆలోచన నమోదు చేయండి ↗
Capture → Review → Act|दर्ज करें → जाँचें → करें|నమోదు → పరిశీలన → అమలు
Category|श्रेणी|వర్గం
Check in|स्थिति बताएँ|స్థితిని తెలియజేయండి
Check job|कार्य की स्थिति जाँचें|ప్రక్రియ స్థితి చూడండి
Check-in / reason|स्थिति / कारण|స్థితి / కారణం
Choose your source|स्रोत चुनें|మూలాన్ని ఎంచుకోండి
Classify with Prism|Prism से वर्गीकृत करें|Prism తో వర్గీకరించండి
Clean with Dictate|Dictate से सुधारें|Dictate తో సరిచేయండి
Confirm expense|खर्च की पुष्टि करें|ఖర్చును నిర్ధారించండి
Confirm plan|योजना की पुष्टि करें|ప్రణాళికను నిర్ధారించండి
Contact alias (local only)|संपर्क का उपनाम (स्थानीय)|పరిచయ మారుపేరు (స్థానికం)
Copy reviewed draft|जाँचा हुआ मसौदा कॉपी करें|పరిశీలించిన ముసాయిదాను కాపీ చేయండి
Create action from quote|उद्धरण से कार्य बनाएँ|ఉల్లేఖనం నుంచి పని సృష్టించండి
Create manual draft|स्वयं मसौदा बनाएँ|స్వయంగా ముసాయిదా చేయండి
Create recall card|पुनरावृत्ति कार्ड बनाएँ|జ్ఞాపక సాధన కార్డు చేయండి
Create reminder proposal|स्मरण प्रस्ताव बनाएँ|గుర్తు చేసే ప్రతిపాదన చేయండి
Current schedule|वर्तमान समय-सारणी|ప్రస్తుత షెడ్యూల్
Delay from availability start (minutes)|उपलब्धता शुरू होने से देरी (मिनट)|అందుబాటు ప్రారంభం నుంచి ఆలస్యం (నిమిషాలు)
Delete|हटाएँ|తొలగించండి
Description|विवरण|వివరణ
Desired outcome|वांछित परिणाम|కోరుకున్న ఫలితం
Diagnostics|निदान|సాంకేతిక నిర్ధారణలు
Discard|त्यागें|విస్మరించండి
Dismiss|खारिज करें|తిరస్కరించండి
Done|पूरा|పూర్తయింది
Due date|अंतिम तिथि|గడువు తేదీ
Edit before copying|कॉपी से पहले संपादित करें|కాపీ ముందు సవరించండి
End|समाप्ति|ముగింపు
Export calendar .ics|कैलेंडर .ics निर्यात|క్యాలెండర్ .ics ఎగుమతి
Find evidence|प्रमाण खोजें|ఆధారాలు వెతకండి
From|से|నుంచి
Get started|शुरू करें|ప్రారంభించండి
INR amount|राशि (INR)|మొత్తం (INR)
Import voice review|आवाज़ का समीक्षा मसौदा आयात करें|వాయిస్ సమీక్షను దిగుమతి చేయండి
Input / output language|इनपुट / आउटपुट भाषा|ఇన్‌పుట్ / అవుట్‌పుట్ భాష
Input language|इनपुट भाषा|ఇన్‌పుట్ భాష
Known prerequisites (one per line)|ज्ञात पूर्वापेक्षाएँ (प्रति पंक्ति एक)|తెలిసిన ముందస్తు పనులు (వరుసకు ఒకటి)
Learning objective|अध्ययन उद्देश्य|అభ్యాస లక్ష్యం
Ledger|खर्च बही|ఖర్చుల లెక్క
Message draft|संदेश का मसौदा|సందేశ ముసాయిదా
Minutes (blank if unknown)|मिनट (अज्ञात हो तो खाली)|నిమిషాలు (తెలియకపోతే ఖాళీగా)
Navigate by transcript|आवाज़ के पाठ से नेविगेट करें|మాటల పాఠ్యంతో వెళ్లండి
Need to adjust?|बदलाव चाहिए?|మార్చాలా?
Optional memory|वैकल्पिक स्मृति|ఐచ్ఛిక జ్ఞాపకం
Plan backwards from your goal|लक्ष्य से पीछे की योजना बनाएँ|లక్ష్యం నుంచి వెనుకకు ప్రణాళిక చేయండి
Plan date (IST)|योजना की तारीख (IST)|ప్రణాళిక తేదీ (IST)
Practice question|अभ्यास प्रश्न|సాధన ప్రశ్న
Preference or context|पसंद या संदर्भ|అభిరుచి లేదా సందర్భం
Preferences|पसंद|అభిరుచులు
Preferred language|पसंदीदा भाषा|ఇష్టమైన భాష
Prepare a family check-in|परिवार से संपर्क तैयार करें|కుటుంబ సంప్రదింపును సిద్ధం చేయండి
Preview revised plan|संशोधित योजना देखें|సవరించిన ప్రణాళికను చూడండి
Priority|प्राथमिकता|ప్రాధాన్యం
Privacy|गोपनीयता|గోప్యత
Ready actions|तैयार कार्य|సిద్ధమైన పనులు
Recall queue|पुनरावृत्ति सूची|పునశ్చరణ జాబితా
Record an expense|खर्च दर्ज करें|ఖర్చును నమోదు చేయండి
Reference answer or rubric|संदर्भ उत्तर या मानदंड|సూచన సమాధానం లేదా ప్రమాణం
Refresh health|सेवा स्थिति ताज़ा करें|సేవ స్థితిని నవీకరించండి
Remove|हटाएँ|తీసివేయండి
Remove from draft|मसौदे से हटाएँ|ముసాయిదా నుంచి తీసివేయండి
Reset workspace|कार्यस्थान रीसेट करें|కార్యస్థలాన్ని రీసెట్ చేయండి
Review a change to your day|दिन के बदलाव की समीक्षा करें|రోజులో మార్పును సమీక్షించండి
Review and import|जाँचें और आयात करें|పరిశీలించి దిగుమతి చేయండి
Review expense|खर्च की समीक्षा करें|ఖర్చును సమీక్షించండి
Review or replan|जाँचें या फिर योजना बनाएँ|సమీక్షించండి లేదా మళ్లీ ప్రణాళిక చేయండి
Review selected actions|चुने हुए कार्य जाँचें|ఎంచుకున్న పనులను సమీక్షించండి
Reviewed translation|जाँचा हुआ अनुवाद|పరిశీలించిన అనువాదం
Save preference locally|पसंद स्थानीय रूप से सहेजें|అభిరుచిని స్థానికంగా భద్రపరచండి
Save source locally|स्रोत स्थानीय रूप से सहेजें|మూలాన్ని స్థానికంగా భద్రపరచండి
Schedule revision|समय-सारणी संशोधन|షెడ్యూల్ సవరణ
Search words|खोज शब्द|శోధన పదాలు
Search your sources|अपने स्रोत खोजें|మీ మూలాలను వెతకండి
Select|चुनें|ఎంచుకోండి
Source|स्रोत|మూలం
Source text|स्रोत का पाठ|మూల పాఠ్యం
Source title|स्रोत का शीर्षक|మూల శీర్షిక
Source-linked practice|स्रोत आधारित अभ्यास|మూల ఆధారిత సాధన
Start|शुरू|ప్రారంభం
Start extraction|निष्कर्षण शुरू करें|వెలికితీత ప్రారంభించండి
Stop|रोकें|ఆపండి
Stop polling|स्थिति जाँचना रोकें|స్థితి తనిఖీ ఆపండి
Suggested actions|सुझाए गए कार्य|సూచించిన పనులు
Task|कार्य|పని
To|तक|వరకు
Today’s plan|आज की योजना|నేటి ప్రణాళిక
Today's plan|आज की योजना|నేటి ప్రణాళిక
Transcribe with Saaras|Saaras से लिप्यंतरण|Saaras తో మాటలను పాఠ్యంగా మార్చండి
Translate draft|मसौदे का अनुवाद करें|ముసాయిదాను అనువదించండి
Translation model|अनुवाद मॉडल|అనువాద నమూనా
Type or edit your transcript|लिप्यंतरण लिखें या संपादित करें|మాటల పాఠ్యాన్ని వ్రాయండి లేదా సవరించండి
Use Sarvam AI|Sarvam AI का प्रयोग करें|Sarvam AI ఉపయోగించండి
Version history|संस्करण इतिहास|సంస్కరణ చరిత్ర
Welcome to Aariv|Aariv में आपका स्वागत है|Aariv కు స్వాగతం
What’s on your mind?|आपके मन में क्या है?|మీ మనసులో ఏముంది?
What's on your mind?|आपके मन में क्या है?|మీ మనసులో ఏముంది?
Your data|आपका डेटा|మీ డేటా
Your sources|आपके स्रोत|మీ మూలాలు
Accepted task|स्वीकृत कार्य|ఆమోదించిన పని
Adaptive study & audio|अनुकूल अध्ययन और ऑडियो|అనుకూల అభ్యాసం మరియు ఆడియో
Approve creation|बनाने की स्वीकृति दें|సృష్టించడానికి ఆమోదించండి
Ask conversational coach|संवादी प्रशिक्षक से पूछें|సంభాషణ మార్గదర్శిని అడగండి
Ask for a small next step|अगला छोटा कदम पूछें|తదుపరి చిన్న అడుగు అడగండి
Ask your sources|अपने स्रोतों से पूछें|మీ మూలాలను అడగండి
Assess & reschedule|आकलन और पुनर्निर्धारण|అంచనా మరియు మళ్లీ షెడ్యూల్
Build source practice|स्रोत आधारित अभ्यास बनाएँ|మూల ఆధారిత సాధన చేయండి
Correct INR amount|INR राशि सुधारें|INR మొత్తాన్ని సవరించండి
Correct category|श्रेणी सुधारें|వర్గాన్ని సవరించండి
Correct description|विवरण सुधारें|వివరణ సవరించండి
Create quoted audio script|उद्धृत ऑडियो स्क्रिप्ट बनाएँ|ఉల్లేఖించిన ఆడియో పాఠ్యం చేయండి
Download reviewed text|जाँचा पाठ डाउनलोड करें|పరిశీలించిన పాఠ్యాన్ని డౌన్‌లోడ్ చేయండి
Export Actual Budget CSV|Actual Budget CSV निर्यात|Actual Budget CSV ఎగుమతి
Export reviewed share|जाँचा साझा मसौदा निर्यात|పరిశీలించిన షేర్ ఎగుమతి
Find local evidence|स्थानीय प्रमाण खोजें|స్థానిక ఆధారాలు వెతకండి
Generate Bulbul audio|Bulbul ऑडियो बनाएँ|Bulbul ఆడియో సృష్టించండి
Import reviewed share|जाँचा साझा मसौदा आयात|పరిశీలించిన షేర్ దిగుమతి
Language|भाषा|భాష
Longer voice note (batch)|लंबा आवाज़ नोट (बैच)|పొడవైన వాయిస్ నోట్ (బ్యాచ్)
Month|महीना|నెల
Monthly INR limit|मासिक INR सीमा|నెలవారీ INR పరిమితి
Monthly limits & portable ledger|मासिक सीमाएँ और खर्च बही|నెలవారీ పరిమితులు మరియు ఖర్చుల లెక్క
Original language|मूल भाषा|మూల భాష
Personalization & reviewed integrations|वैयक्तिकरण और जाँचे एकीकरण|వ్యక్తిగతీకరణ మరియు పరిశీలించిన అనుసంధానాలు
Preference description|पसंद का विवरण|అభిరుచి వివరణ
Preview exact external action|बाहरी कार्य का पूर्वावलोकन|బాహ్య చర్యను ముందుగా చూడండి
Preview selected tasks|चुने कार्य देखें|ఎంచుకున్న పనులను చూడండి
Question|प्रश्न|ప్రశ్న
Read configured account totals|कॉन्फ़िगर खाते का कुल पढ़ें|కాన్ఫిగర్ చేసిన ఖాతా మొత్తాలను చదవండి
Read guidance aloud|मार्गदर्शन सुनें|మార్గదర్శకత్వాన్ని వినండి
Ready action|तैयार कार्य|సిద్ధమైన పని
Recipient alias (local label only)|प्राप्तकर्ता का उपनाम (स्थानीय)|గ్రహీత మారుపేరు (స్థానికం)
Reject|अस्वीकार करें|తిరస్కరించండి
Request text export|पाठ निर्यात माँगें|పాఠ్య ఎగుమతి అడగండి
Review & correct|जाँचें और सुधारें|పరిశీలించి సరిచేయండి
Review a private action share|निजी कार्य साझा मसौदा जाँचें|వ్యక్తిగత పని షేర్‌ను సమీక్షించండి
Save duration preference|अवधि की पसंद सहेजें|వ్యవధి అభిరుచిని భద్రపరచండి
Save limit|सीमा सहेजें|పరిమితిని భద్రపరచండి
Schedule audio review|ऑडियो समीक्षा तय करें|ఆడియో సమీక్ష షెడ్యూల్ చేయండి
Search RAGFlow dataset|RAGFlow डेटा खोजें|RAGFlow డేటాను వెతకండి
Select evidence with 105B|105B से प्रमाण चुनें|105B తో ఆధారాలు ఎంచుకోండి
Start bounded batch transcription|सीमित बैच लिप्यंतरण शुरू करें|పరిమిత బ్యాచ్ లిప్యంతరీకరణ ప్రారంభించండి
Start document translation|दस्तावेज़ अनुवाद शुरू करें|పత్ర అనువాదం ప్రారంభించండి
Stop / clear|रोकें / साफ़ करें|ఆపండి / తొలగించండి
Stored source|सहेजा स्रोत|భద్రపరచిన మూలం
Suggest budget review|बजट समीक्षा सुझाएँ|బడ్జెట్ సమీక్ష సూచించండి
Suggest follow-up|अगला कार्य सुझाएँ|తదుపరి పనిని సూచించండి
Suggest receipt review|रसीद समीक्षा सुझाएँ|రసీదు సమీక్ష సూచించండి
Suggest review|समीक्षा सुझाएँ|సమీక్ష సూచించండి
Suggested duration for new General tasks (minutes)|नए सामान्य कार्यों की सुझाई अवधि (मिनट)|కొత్త సాధారణ పనులకు సూచించిన వ్యవధి (నిమిషాలు)
Target|लक्ष्य|గమ్యం
Target language|लक्ष्य भाषा|లక్ష్య భాష
Translate a short text document|छोटा पाठ दस्तावेज़ अनुवाद करें|చిన్న పాఠ్య పత్రాన్ని అనువదించండి
Use transcript in capture|लिप्यंतरण को दर्ज करें|లిప్యంతరీకరణను నమోదులో ఉపయోగించండి
What is getting in your way?|आपको क्या रोक रहा है?|మీకు అడ్డంకి ఏమిటి?
Your response|आपका उत्तर|మీ సమాధానం
Choose your language. Your workspace stays on this device; AI requests are optional and require consent.|अपनी भाषा चुनें। कार्यस्थान इस उपकरण पर रहेगा; AI अनुरोध वैकल्पिक हैं और सहमति ज़रूरी है।|మీ భాష ఎంచుకోండి. కార్యస్థలం ఈ పరికరంలోనే ఉంటుంది; AI అభ్యర్థనలు ఐచ్ఛికం మరియు సమ్మతి అవసరం.
Select suggestions from across your workspaces and review them together.|अलग-अलग कार्यस्थानों से सुझाव चुनकर साथ में जाँचें।|వేర్వేరు కార్యస్థలాల సూచనలను ఎంచుకొని కలిపి సమీక్షించండి.
Suggestions from other workspaces appear here for review.|दूसरे कार्यस्थानों के सुझाव यहाँ समीक्षा के लिए दिखेंगे।|ఇతర కార్యస్థలాల సూచనలు ఇక్కడ సమీక్ష కోసం కనిపిస్తాయి.
I agree to send this selected input to Sarvam for processing. No background recordings or automatic AI calls.|मैं चुना हुआ इनपुट Sarvam को भेजने की सहमति देता/देती हूँ। पृष्ठभूमि रिकॉर्डिंग या स्वचालित AI कॉल नहीं होंगे।|ఎంచుకున్న ఇన్‌పుట్‌ను Sarvam కి పంపడానికి నేను అంగీకరిస్తున్నాను. నేపథ్య రికార్డింగ్ లేదా స్వయంచాలక AI కాల్‌లు లేవు.
Approve sending the selected input to the named provider.|चुने हुए इनपुट को प्रदाता को भेजने की सहमति दें।|ఎంచుకున్న ఇన్‌పుట్‌ను పేర్కొన్న ప్రదాతకు పంపడానికి ఆమోదించండి.
Try synthetic demo|परीक्षण डेमो देखें|కృత్రిమ డెమో చూడండి
Exit demo|डेमो से बाहर निकलें|డెమో నుంచి నిష్క్రమించండి
Resume|फिर शुरू करें|కొనసాగించండి
Local / manual mode|स्थानीय / मैनुअल मोड|స్థానిక / మాన్యువల్ మోడ్
Controlled Sarvam access|नियंत्रित Sarvam पहुँच|నియంత్రిత Sarvam ప్రాప్యత
Synthetic demo|परीक्षण डेमो|కృత్రిమ డెమో
YOUR PERSONAL WORKSPACE|आपका निजी कार्यस्थान|మీ వ్యక్తిగత కార్యస్థలం
SYNTHETIC DEMO — ISOLATED|परीक्षण डेमो — अलग|కృత్రిమ డెమో — వేరు
Ready|तैयार|సిద్ధం
Waiting|प्रतीक्षा|వేచి ఉంది
Completed|पूरा|పూర్తయింది
Duration unknown|अवधि अज्ञात|వ్యవధి తెలియదు
Choose source|स्रोत चुनें|మూలాన్ని ఎంచుకోండి
Choose action|कार्य चुनें|పనిని ఎంచుకోండి
Choose task|कार्य चुनें|పనిని ఎంచుకోండి
Choose record|रिकॉर्ड चुनें|రికార్డును ఎంచుకోండి
Food|भोजन|ఆహారం
Travel|यात्रा|ప్రయాణం
Education|शिक्षा|విద్య
Home|घर|ఇల్లు
Other|अन्य|ఇతర
General|सामान्य|సాధారణ
Finance|वित्त|ఆర్థికం
Workspace|कार्यस्थान|కార్యస్థలం
Your context|आपका संदर्भ|మీ సందర్భం
Skip to content|मुख्य सामग्री पर जाएँ|ప్రధాన విషయానికి వెళ్లండి
Stored in this browser.|इस ब्राउज़र में सहेजा गया।|ఈ బ్రౌజర్‌లో భద్రపరచబడింది.
Live AI only with consent.|लाइव AI केवल सहमति से।|లైవ్ AI సమ్మతితో మాత్రమే.
Supporting source (AI only)|सहायक स्रोत (केवल AI)|సహాయక మూలం (AI మాత్రమే)
No supporting source|कोई सहायक स्रोत नहीं|సహాయక మూలం లేదు
Only the explicitly selected source and transcript are sent for AI extraction.|AI निष्कर्षण के लिए केवल चुना हुआ स्रोत और लिप्यंतरण भेजा जाता है।|AI వెలికితీత కోసం స్పష్టంగా ఎంచుకున్న మూలం మరియు లిప్యంతరీకరణ మాత్రమే పంపబడతాయి.
No scheduled work yet. Capture a thought or set your availability.|अभी कोई निर्धारित कार्य नहीं है। विचार दर्ज करें या उपलब्धता तय करें।|ఇంకా షెడ్యూల్ చేసిన పని లేదు. ఆలోచన నమోదు చేయండి లేదా అందుబాటు సెట్ చేయండి.
FROM THOUGHT TO ACTION|विचार से कार्य तक|ఆలోచన నుంచి చర్య వరకు
Make your|अपना|మీ
next move.|अगला कदम लें।|తదుపరి అడుగు వేయండి.
Say what’s on your mind. Turn scattered thoughts into a clear, realistic plan — one step at a time.|अपने मन की बात कहें। बिखरे विचारों को स्पष्ट, यथार्थवादी योजना में बदलें — एक बार में एक कदम।|మీ మనసులో మాట చెప్పండి. చెదిరిన ఆలోచనలను స్పష్టమైన, ఆచరణీయ ప్రణాళికగా మార్చండి — ఒక్కో అడుగు చొప్పున.
One step at a time|एक बार में एक कदम|ఒక్కో అడుగు చొప్పున
READY NOW|अभी तैयार|ఇప్పుడు సిద్ధం
Available actions|उपलब्ध कार्य|అందుబాటులోని పనులు
SCHEDULED|निर्धारित|షెడ్యూల్ చేయబడినవి
COMPLETED|पूर्ण|పూర్తయినవి
Confirmed tasks|पुष्टि किए गए कार्य|నిర్ధారించిన పనులు
YOUR NEXT ACTION|आपका अगला कार्य|మీ తదుపరి పని
Your approved actions will appear here.|आपके स्वीकृत कार्य यहाँ दिखेंगे।|మీ ఆమోదించిన పనులు ఇక్కడ కనిపిస్తాయి.
If the day changes, preview a revised schedule without changing completed work.|दिन में बदलाव हो तो पूरा काम बदले बिना संशोधित समय-सारणी देखें।|రోజులో మార్పు జరిగితే పూర్తయిన పనిని మార్చకుండా సవరించిన షెడ్యూల్ చూడండి.
Up to 30 seconds · tap to start|30 सेकंड तक · शुरू करने के लिए टैप करें|30 సెకన్ల వరకు · ప్రారంభించడానికి నొక్కండి
Original Dictate transcript|मूल Dictate लिप्यंतरण|అసలు Dictate లిప్యంతరీకరణ
Manual draft splits explicit lines and punctuation; it does not claim AI understanding. Review every task.|मैनुअल मसौदा पंक्तियों और विराम चिह्नों को विभाजित करता है; यह AI समझ का दावा नहीं करता। हर कार्य जाँचें।|మాన్యువల్ ముసాయిదా వరుసలు, విరామ చిహ్నాలు విడగొడుతుంది; AI అవగాహనను ప్రకటించదు. ప్రతి పనినీ చూడండి.
Your input stays editable. A proposal will never create a task until you confirm it.|आपका इनपुट संपादन योग्य रहेगा। पुष्टि के बिना प्रस्ताव कार्य नहीं बनाएगा।|మీ ఇన్‌పుట్ సవరించవచ్చు. నిర్ధారించే వరకు ప్రతిపాదన పని సృష్టించదు.
Live services|लाइव सेवाएँ|లైవ్ సేవలు
Manual prerequisites are linked in order. Edit them before confirming.|मैनुअल पूर्वापेक्षाएँ क्रम में जुड़ी हैं। पुष्टि से पहले संपादित करें।|మాన్యువల్ ముందస్తు పనులు క్రమంలో అనుసంధానించబడ్డాయి. నిర్ధారణ ముందు సవరించండి.
The accepted plan stays unchanged until you approve the revision.|संशोधन स्वीकार करने तक मौजूदा योजना अपरिवर्तित रहती है।|సవరణ ఆమోదించే వరకు ప్రస్తుత ప్రణాళిక మారదు.
Previous schedule|पिछली समय-सारणी|మునుపటి షెడ్యూల్
No historical versions yet.|अभी कोई पुराना संस्करण नहीं।|ఇంకా మునుపటి సంస్కరణలు లేవు.
Unscheduled|अनिर्धारित|షెడ్యూల్ కానివి
Draft|मसौदा|ముసాయిదా
Prerequisite(s)|पूर्वापेक्षाएँ|ముందస్తు పనులు
Fixed start (optional)|निश्चित शुरुआत (वैकल्पिक)|నిర్దిష్ట ప్రారంభం (ఐచ్ఛికం)
Candidate timeline|प्रस्तावित समय-सारणी|ప్రతిపాదిత కాలక్రమం
ONE THING AT A TIME|एक बार में एक कार्य|ఒకేసారి ఒక పని
No ready actions.|कोई तैयार कार्य नहीं।|సిద్ధమైన పనులు లేవు.
Store only authorized text locally. Document AI accepts a single PNG in this prototype; PDF remains disabled.|केवल अधिकृत पाठ स्थानीय रूप से सहेजें। इस संस्करण में Document AI एक PNG स्वीकार करता है; PDF बंद है।|అధికారం ఉన్న పాఠ్యాన్ని మాత్రమే స్థానికంగా భద్రపరచండి. ఈ నమూనాలో Document AI ఒక PNG మాత్రమే స్వీకరిస్తుంది; PDF నిలిపివేయబడింది.
Or choose a .txt file (up to 50 KB)|या .txt फ़ाइल चुनें (50 KB तक)|లేదా .txt ఫైల్ ఎంచుకోండి (50 KB వరకు)
Sarvam Document AI · PNG|Sarvam Document AI · PNG|Sarvam Document AI · PNG
Single-page PNG or static PDF, maximum 1 MB|एक पृष्ठ PNG या स्थिर PDF, अधिकतम 1 MB|ఒక పేజీ PNG లేదా స్థిర PDF, గరిష్ఠం 1 MB
Search uses exact matching words, not generated answers. No relevant source means no answer.|खोज सटीक मेल वाले शब्दों पर आधारित है, उत्पन्न उत्तरों पर नहीं। प्रासंगिक स्रोत नहीं तो उत्तर नहीं।|శోధన ఖచ్చితంగా సరిపోలే పదాలను ఉపయోగిస్తుంది, తయారుచేసిన సమాధానాలను కాదు. సంబంధిత మూలం లేకపోతే సమాధానం లేదు.
No sources yet.|अभी कोई स्रोत नहीं।|ఇంకా మూలాలు లేవు.
Self-assessment only. Aariv does not assign unverified grades or AI feedback.|केवल स्व-मूल्यांकन। Aariv अप्रमाणित अंक या AI प्रतिक्रिया नहीं देता।|స్వీయ అంచనా మాత్రమే. Aariv నిర్ధారించని మార్కులు లేదా AI అభిప్రాయం ఇవ్వదు.
Reveal reference answer|संदर्भ उत्तर दिखाएँ|సూచన సమాధానం చూపండి
No recall cards yet.|अभी कोई पुनरावृत्ति कार्ड नहीं।|ఇంకా పునశ్చరణ కార్డులు లేవు.
No contacts are accessed and no calls or messages are sent.|किसी संपर्क को नहीं पढ़ा जाता और कॉल या संदेश नहीं भेजे जाते।|పరిచయాలను యాక్సెస్ చేయదు, కాల్‌లు లేదా సందేశాలు పంపదు.
Translation appears here after an authorized request.|अधिकृत अनुरोध के बाद अनुवाद यहाँ दिखेगा।|అధికారిక అభ్యర్థన తర్వాత అనువాదం ఇక్కడ కనిపిస్తుంది.
CONFIRMED EXPENSES|पुष्ट खर्च|నిర్ధారించిన ఖర్చులు
Local entries only|केवल स्थानीय प्रविष्टियाँ|స్థానిక నమోదులు మాత్రమే
ENTRIES|प्रविष्टियाँ|నమోదులు
CATEGORIES|श्रेणियाँ|వర్గాలు
Only your confirmed entries are included. No payments, bank connection or investment advice.|केवल आपकी पुष्ट प्रविष्टियाँ शामिल हैं। भुगतान, बैंक कनेक्शन या निवेश सलाह नहीं।|మీ నిర్ధారించిన నమోదులు మాత్రమే ఉన్నాయి. చెల్లింపులు, బ్యాంక్ అనుసంధానం లేదా పెట్టుబడి సలహా లేదు.
Item|मद|అంశం
Amount|राशि|మొత్తం
No expenses recorded.|कोई खर्च दर्ज नहीं।|ఖర్చులు నమోదు కాలేదు.
Restore exported JSON|निर्यातित JSON पुनर्स्थापित करें|ఎగుమతి చేసిన JSON పునరుద్ధరించండి
Duration preferences can suggest minutes for new General tasks. Memory is never automatically sent to providers.|अवधि की पसंद नए सामान्य कार्यों के मिनट सुझा सकती है। स्मृति स्वतः प्रदाताओं को नहीं भेजी जाती।|వ్యవధి అభిరుచులు కొత్త సాధారణ పనులకు నిమిషాలు సూచించవచ్చు. జ్ఞాపకం ప్రదాతలకు స్వయంచాలకంగా పంపబడదు.
Microphone is requested only after you start recording. Local audio is temporary. Sarvam receives selected content only after consent. Provider retention has not been verified. External connectors require private setup and explicit approval.|रिकॉर्डिंग शुरू होने के बाद ही माइक्रोफ़ोन की अनुमति माँगी जाती है। स्थानीय ऑडियो अस्थायी है। Sarvam को चुना हुआ कंटेंट सहमति के बाद ही मिलता है। प्रदाता की डेटा अवधारण नीति सत्यापित नहीं है। बाहरी कनेक्टर को निजी सेटअप और स्पष्ट स्वीकृति चाहिए।|రికార్డింగ్ ప్రారంభించిన తర్వాత మాత్రమే మైక్రోఫోన్ అనుమతి కోరబడుతుంది. స్థానిక ఆడియో తాత్కాలికం. సమ్మతి తర్వాత మాత్రమే Sarvam ఎంపిక చేసిన విషయాన్ని అందుకుంటుంది. ప్రదాత డేటా నిల్వ నిర్ధారించబడలేదు. బాహ్య అనుసంధానాలకు వ్యక్తిగత సెటప్, స్పష్టమైన ఆమోదం అవసరం.
No supporting evidence found.|कोई सहायक प्रमाण नहीं मिला।|సహాయక ఆధారం కనుగొనబడలేదు.
31-60 second mono 16 kHz PCM WAV, maximum 2 MB|31-60 सेकंड मोनो 16 kHz PCM WAV, अधिकतम 2 MB|31-60 సెకన్ల మోనో 16 kHz PCM WAV, గరిష్ఠం 2 MB
No automatic polling or task mutation; review the transcript before generating a plan.|स्वचालित स्थिति जाँच या कार्य बदलाव नहीं; योजना से पहले लिप्यंतरण जाँचें।|స్వయంచాలక స్థితి తనిఖీ లేదా పని మార్పు లేదు; ప్రణాళిక ముందు లిప్యంతరీకరణ పరిశీలించండి.
Advice only; no tool actions or automatic changes.|केवल सलाह; कोई टूल कार्रवाई या स्वचालित बदलाव नहीं।|సలహా మాత్రమే; సాధన చర్యలు లేదా స్వయంచాలక మార్పులు లేవు.
Approve sending one selected text source (up to 1000 characters) to Document Translation.|Document Translation को चुना हुआ एक पाठ स्रोत (1000 अक्षर तक) भेजने की सहमति दें।|ఎంచుకున్న ఒక పాఠ్య మూలాన్ని (1000 అక్షరాల వరకు) Document Translation కు పంపడానికి ఆమోదించండి.
Original text|मूल पाठ|అసలు పాఠ్యం
A separate asynchronous document translation job, not short-message translation. No automatic poll, save or upload without consent. Supported here: bounded plain text only.|यह अलग असमकालिक दस्तावेज़ अनुवाद है, छोटा संदेश अनुवाद नहीं। सहमति के बिना स्वचालित जाँच, सहेजना या अपलोड नहीं। केवल सीमित साधारण पाठ समर्थित है।|ఇది వేరే అసమకాలిక పత్ర అనువాద ప్రక్రియ, చిన్న సందేశ అనువాదం కాదు. సమ్మతి లేకుండా స్వయంచాలక తనిఖీ, భద్రపరచడం లేదా అప్‌లోడ్ లేదు. పరిమిత సాధారణ పాఠ్యం మాత్రమే.
Keyword coverage is a transparent practice signal, not a semantic grade. Check the reference answer above.|मुख्य शब्दों का मेल अभ्यास संकेत है, अर्थ आधारित अंक नहीं। ऊपर संदर्भ उत्तर देखें।|కీలక పదాల సరిపోలిక సాధన సూచన, అర్థ ఆధారిత మార్కు కాదు. పైన సూచన సమాధానం చూడండి.
Include schedule times|निर्धारित समय शामिल करें|షెడ్యూల్ సమయాలను చేర్చండి
Only selected titles and optional schedule times. No messages are sent.|केवल चुने हुए शीर्षक और वैकल्पिक समय। कोई संदेश नहीं भेजा जाता।|ఎంచుకున్న శీర్షికలు మరియు ఐచ్ఛిక సమయాలు మాత్రమే. సందేశాలు పంపబడవు.
Correct an expense|खर्च सुधारें|ఖర్చును సరిచేయండి
Manual CSV compatibility (no account connection required).|मैनुअल CSV संगतता (खाता कनेक्शन आवश्यक नहीं)।|మాన్యువల్ CSV అనుకూలత (ఖాతా అనుసంధానం అవసరం లేదు).
Actual Budget account snapshot|Actual Budget खाते का सार|Actual Budget ఖాతా సారాంశం
Applies only to editable new-task proposals; delete from Optional memory to stop using it.|केवल संपादन योग्य नए कार्य प्रस्तावों पर लागू; बंद करने के लिए वैकल्पिक स्मृति से हटाएँ।|సవరించగల కొత్త పని ప్రతిపాదనలకు మాత్రమే వర్తిస్తుంది; ఆపడానికి ఐచ్ఛిక జ్ఞాపకం నుంచి తొలగించండి.
No writes before explicit approval; no automatic retries.|स्पष्ट स्वीकृति से पहले कोई बदलाव नहीं; स्वचालित पुनः प्रयास नहीं।|స్పష్టమైన ఆమోదం ముందు మార్పులు లేవు; స్వయంచాలక పునఃప్రయత్నాలు లేవు.
Recovery required|पुनर्प्राप्ति आवश्यक|పునరుద్ధరణ అవసరం
Your saved workspace cannot be read. Export the original or import a valid backup in Settings. No data has been overwritten.|सहेजा कार्यस्थान पढ़ा नहीं जा सका। मूल डेटा निर्यात करें या सेटिंग्स में मान्य बैकअप आयात करें। कोई डेटा बदला नहीं गया।|భద్రపరచిన కార్యస్థలాన్ని చదవడం సాధ్యం కాలేదు. అసలు డేటాను ఎగుమతి చేయండి లేదా సెట్టింగ్స్‌లో చెల్లుబాటు అయ్యే బ్యాకప్ దిగుమతి చేయండి. డేటా మార్చబడలేదు.
Export original data|मूल डेटा निर्यात करें|అసలు డేటా ఎగుమతి చేయండి
Open settings|सेटिंग्स खोलें|సెట్టింగ్స్ తెరవండి
Clear knowledge and memory|ज्ञान और स्मृति साफ़ करें|జ్ఞానం మరియు జ్ఞాపకాన్ని తొలగించండి
Goal dependencies|लक्ष्य निर्भरताएँ|లక్ష్య ఆధారిత పనులు
Stage|चरण|దశ
Requires|आवश्यक|అవసరం
No approved dependencies yet.|अभी कोई स्वीकृत निर्भरता नहीं।|ఇంకా ఆమోదించిన ఆధారిత పనులు లేవు.
Accepted goals|स्वीकृत लक्ष्य|ఆమోదించిన లక్ష్యాలు
No approved goals yet.|अभी कोई स्वीकृत लक्ष्य नहीं।|ఇంకా ఆమోదించిన లక్ష్యాలు లేవు.
Content Studio audio dubbing|Content Studio ऑडियो डबिंग|Content Studio ఆడియో డబ్బింగ్
Original single-speaker WAV (1–10 seconds)|मूल एक-वक्ता WAV (1–10 सेकंड)|అసలు ఒకే వక్త WAV (1–10 సెకన్లు)
I own or have permission to use this recording and approve one paid dubbing job. No voice cloning.|यह रिकॉर्डिंग मेरी है या मेरे पास अनुमति है और मैं एक सशुल्क डबिंग कार्य स्वीकार करता/करती हूँ। आवाज़ की नकल नहीं होगी।|ఈ రికార్డింగ్ నాది లేదా ఉపయోగించడానికి అనుమతి ఉంది, ఒక చెల్లింపు డబ్బింగ్ ప్రక్రియను ఆమోదిస్తున్నాను. స్వర క్లోనింగ్ లేదు.
Start audio dubbing|ऑडियो डबिंग शुरू करें|ఆడియో డబ్బింగ్ ప్రారంభించండి
Download reviewed audio|जाँचा ऑडियो डाउनलोड करें|పరిశీలించిన ఆడియో డౌన్‌లోడ్ చేయండి
Dubbing uses a separate Content Studio job, a preset voice, one target language and a strict 10-second cap. Check the result before using it.|डबिंग अलग Content Studio कार्य, पूर्वनिर्धारित आवाज़, एक लक्ष्य भाषा और अधिकतम 10 सेकंड का उपयोग करती है। उपयोग से पहले परिणाम जाँचें।|డబ్బింగ్ వేరే Content Studio ప్రక్రియ, ముందే నిర్ణయించిన స్వరం, ఒక లక్ష్య భాష మరియు 10 సెకన్ల పరిమితిని ఉపయోగిస్తుంది. ఉపయోగించే ముందు ఫలితాన్ని చూడండి.
Token Factory model catalog|Token Factory मॉडल सूची|Token Factory నమూనాల జాబితా
Check available model roles|उपलब्ध मॉडल भूमिकाएँ जाँचें|అందుబాటులోని నమూనా పాత్రలు చూడండి
Listed|सूचीबद्ध|జాబితాలో ఉంది
Not listed|सूची में नहीं|జాబితాలో లేదు
Catalog check is explicit and does not prove live inference entitlement.|सूची की जाँच स्पष्ट अनुरोध पर है और लाइव उपयोग की पात्रता सिद्ध नहीं करती।|జాబితా తనిఖీ స్పష్టమైన అభ్యర్థనపై జరుగుతుంది; లైవ్ ఉపయోగ అర్హతను నిర్ధారించదు.
Managed Voice Agents|प्रबंधित Voice Agents|నిర్వహిత Voice Agents
Read configured deployment status|कॉन्फ़िगर किए गए डिप्लॉयमेंट की स्थिति पढ़ें|కాన్ఫిగర్ చేసిన డిప్లాయ్‌మెంట్ స్థితిని చదవండి
Suggest deployment review|डिप्लॉयमेंट समीक्षा सुझाएँ|డిప్లాయ్‌మెంట్ సమీక్ష సూచించండి
Read-only check of one configured deployment. No call, campaign or status change.|एक कॉन्फ़िगर किए गए डिप्लॉयमेंट की केवल-पढ़ने वाली जाँच। कोई कॉल, अभियान या स्थिति बदलाव नहीं।|ఒక కాన్ఫిగర్ చేసిన డిప్లాయ్‌మెంట్‌కు చదవడం మాత్రమే. కాల్, ప్రచారం లేదా స్థితి మార్పు లేదు.
dependent actions|निर्भर कार्य|ఆధారిత పనులు
More options|अधिक विकल्प|మరిన్ని ఎంపికలు
Clip ready|रिकॉर्डिंग तैयार|రికార్డింగ్ సిద్ధం
Record a voice note|वॉइस नोट रिकॉर्ड करें|వాయిస్ నోట్ రికార్డ్ చేయండి
Clip ready for review/transcription|समीक्षा और प्रतिलेखन के लिए रिकॉर्डिंग तैयार|సమీక్ష, లిప్యంతరీకరణకు రికార్డింగ్ సిద్ధం
Recording|रिकॉर्ड हो रहा है|రికార్డ్ అవుతోంది
Completed work is preserved. Preview and approve to update the rest of your schedule.|पूरा काम सुरक्षित है। बाकी समय-सारणी बदलने से पहले देखें और स्वीकार करें।|పూర్తయిన పని అలాగే ఉంటుంది. మిగతా షెడ్యూల్‌ను మార్చే ముందు చూసి ఆమోదించండి.
Day ended. Choose a new availability window.|दिन समाप्त हो गया। उपलब्धता का नया समय चुनें।|రోజు ముగిసింది. కొత్త అందుబాటు సమయాన్ని ఎంచుకోండి.
A fixed commitment needs your review before replanning.|दोबारा योजना बनाने से पहले तय प्रतिबद्धता की समीक्षा करें।|మళ్లీ ప్లాన్ చేయడానికి ముందు నిర్ణీత పనిని సమీక్షించండి.
Review your availability and fixed commitments before replanning.|दोबारा योजना बनाने से पहले उपलब्धता और तय प्रतिबद्धताएँ देखें।|మళ్లీ ప్లాన్ చేసే ముందు అందుబాటు సమయం, నిర్ణీత పనులను పరిశీలించండి.
Save WAV locally|WAV को डिवाइस पर सहेजें|WAVను పరికరంలో సేవ్ చేయండి
Choose a WAV recording|WAV रिकॉर्डिंग चुनें|WAV రికార్డింగ్ ఎంచుకోండి
Source audio segments|स्रोत के ऑडियो खंड|మూల ఆడియో భాగాలు
Each segment uses one explicit Bulbul request, alternating two preset voices. Assemble locally after listening.|हर खंड के लिए एक स्पष्ट Bulbul अनुरोध है, दो पूर्वनिर्धारित आवाज़ें बारी-बारी से। सुनकर स्थानीय रूप से जोड़ें।|ప్రతి భాగానికి ఒక స్పష్టమైన Bulbul అభ్యర్థన, రెండు ముందే నిర్ణయించిన స్వరాలు మారుస్తూ. విన్న తర్వాత స్థానికంగా కలపండి.
Generate next audio segment|अगला ऑडियो खंड बनाएँ|తదుపరి ఆడియో భాగాన్ని రూపొందించండి
Assemble audio|ऑडियो जोड़ें|ఆడియోను కలపండి
Clear audio segments|ऑडियो खंड हटाएँ|ఆడియో భాగాలను తొలగించండి
Open-source licenses|ओपन-सोर्स लाइसेंस|ఓపెన్ సోర్స్ లైసెన్సులు
Action changes|कार्य परिवर्तन|పని మార్పులు
Added|जोड़ा गया|జోడించబడింది
Modified|बदला गया|మార్చబడింది
Removed|हटाया गया|తొలగించబడింది
Minutes|मिनट|నిమిషాలు
Microphone permission denied. Allow microphone access or type instead.|माइक्रोफ़ोन की अनुमति नहीं मिली। अनुमति दें या टाइप करें।|మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. అనుమతించండి లేదా టైప్ చేయండి.
No microphone found. Check your device microphone or type instead.|माइक्रोफ़ोन नहीं मिला। उपकरण जाँचें या टाइप करें।|మైక్రోఫోన్ కనబడలేదు. పరికరాన్ని తనిఖీ చేయండి లేదా టైప్ చేయండి.
Microphone unavailable. Close other recording apps or type instead.|माइक्रोफ़ोन उपलब्ध नहीं है। अन्य रिकॉर्डिंग ऐप बंद करें या टाइप करें।|మైక్రోఫోన్ అందుబాటులో లేదు. ఇతర రికార్డింగ్ యాప్‌లను మూసివేయండి లేదా టైప్ చేయండి.
Voice recording stopped unexpectedly. Try again or type instead.|वॉइस रिकॉर्डिंग अचानक रुकी। फिर कोशिश करें या टाइप करें।|వాయిస్ రికార్డింగ్ అనుకోకుండా ఆగింది. మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.
Requesting microphone permission|माइक्रोफ़ोन की अनुमति माँगी जा रही है|మైక్రోఫోన్ అనుమతి కోరుతోంది
Stop microphone|माइक्रोफ़ोन बंद करें|మైక్రోఫోన్ ఆపండి
Preparing recording|रिकॉर्डिंग तैयार हो रही है|రికార్డింగ్ సిద్ధమవుతోంది
Processing with Sarvam.|Sarvam से प्रक्रिया जारी है।|Sarvam ద్వారా ప్రాసెస్ అవుతోంది.
Sarvam response received. Review before using it.|Sarvam का उत्तर मिला। उपयोग करने से पहले जाँचें।|Sarvam స్పందన వచ్చింది. ఉపయోగించే ముందు పరిశీలించండి.
Transcript received. Edit before drafting.|प्रतिलेखन मिला। योजना का मसौदा बनाने से पहले संपादित करें।|లిప్యంతరీకరణ వచ్చింది. డ్రాఫ్ట్ చేయడానికి ముందు సవరించండి.
Plan confirmed and saved locally.|योजना स्वीकार कर स्थानीय रूप से सहेजी गई।|ప్లాన్ ఆమోదించబడింది, స్థానికంగా సేవ్ అయింది.
Task completed. Review a revised plan for remaining work.|कार्य पूरा हुआ। बाकी काम की बदली हुई योजना की समीक्षा करें।|పని పూర్తయింది. మిగిలిన పనుల కోసం సవరించిన ప్లాన్‌ను సమీక్షించండి.
Request canceled.|अनुरोध रद्द किया गया।|అభ్యర్థన రద్దు చేయబడింది.
Live Sarvam is locked. Use the local/manual option.|लाइव Sarvam बंद है। स्थानीय या मैन्युअल विकल्प इस्तेमाल करें।|లైవ్ Sarvam లాక్ అయింది. స్థానిక లేదా మాన్యువల్ ఎంపిక ఉపయోగించండి.
Confirm processing consent first.|पहले प्रक्रिया की सहमति दें।|ముందుగా ప్రాసెసింగ్‌కు సమ్మతి ఇవ్వండి.
An operation is already running.|एक प्रक्रिया पहले से जारी है।|ఒక ప్రక్రియ ఇప్పటికే కొనసాగుతోంది.
Wait for the current request or cancel it.|वर्तमान अनुरोध का इंतज़ार करें या उसे रद्द करें।|ప్రస్తుత అభ్యర్థన పూర్తయ్యే వరకు వేచి ఉండండి లేదా రద్దు చేయండి.
Select a current source.|वर्तमान स्रोत चुनें।|ప్రస్తుత మూలాన్ని ఎంచుకోండి.
Stop the current recording first.|पहले वर्तमान रिकॉर्डिंग रोकें।|ముందుగా ప్రస్తుత రికార్డింగ్ ఆపండి.
Choose a WAV clip up to 2 MB.|2 MB तक की WAV रिकॉर्डिंग चुनें।|2 MB వరకు ఉన్న WAV రికార్డింగ్‌ను ఎంచుకోండి.
Audio must be at most 30 seconds.|ऑडियो अधिकतम 30 सेकंड का होना चाहिए।|ఆడియో గరిష్ఠంగా 30 సెకన్లు ఉండాలి.
Sarvam configured; consent required|Sarvam कॉन्फ़िगर है; सहमति चाहिए|Sarvam కాన్ఫిగర్ అయింది; సమ్మతి అవసరం
Send this task title to Sarvam to generate audio?|ऑडियो के लिए इस कार्य का शीर्षक Sarvam को भेजें?|ఆడియో రూపొందించడానికి ఈ పని శీర్షికను Sarvam కు పంపాలా?
Download reviewed audio?|जाँचा ऑडियो डाउनलोड करें?|పరిశీలించిన ఆడియోను డౌన్‌లోడ్ చేయాలా?
Capture a thought|एक विचार लिखें या बोलें|ఒక ఆలోచనను నమోదు చేయండి
Add something without changing your plan.|अपनी योजना बदले बिना कुछ जोड़ें।|మీ ప్లాన్‌ను మార్చకుండా కొత్త ఆలోచన జోడించండి.`;
for(const line of rows.split('\n')){const [key,h,t]=line.split('|');if(key&&h&&t){hi[key]=h;te[key]=t;}}
Object.assign(hi,{'Reminders':'याद दिलाने वाली सूचनाएँ','Recall due':'अभ्यास का समय','Deadline':'समय सीमा','Scheduled action':'निर्धारित कार्य','Open':'खोलें','Dismiss':'हटाएँ','More reminders':'और अनुस्मारक','Reminder is no longer active':'यह अनुस्मारक अब सक्रिय नहीं है','Update private calendar event':'निजी कैलेंडर ईवेंट बदलें','Preview calendar update':'कैलेंडर बदलाव की समीक्षा करें','Approve reviewed action':'समीक्षित कार्रवाई स्वीकार करें'});
Object.assign(te,{'Reminders':'రిమైండర్లు','Recall due':'అభ్యాస సమయం','Deadline':'గడువు','Scheduled action':'షెడ్యూల్ చేసిన పని','Open':'తెరవండి','Dismiss':'దాచండి','More reminders':'మరిన్ని రిమైండర్లు','Reminder is no longer active':'ఈ రిమైండర్ ఇప్పుడు సక్రియంగా లేదు','Update private calendar event':'ప్రైవేట్ క్యాలెండర్ ఈవెంట్ మార్చండి','Preview calendar update':'క్యాలెండర్ మార్పును సమీక్షించండి','Approve reviewed action':'సమీక్షించిన చర్యను ఆమోదించండి'});
Object.assign(hi,{'Transliterate draft':'लिपि बदलें','Detect input language':'इनपुट की भाषा पहचानें','Semantic search source':'अर्थ-आधारित खोज का स्रोत','Rank selected passages by meaning':'चुने हुए अंशों को अर्थ से क्रम दें','Check pronunciation, names, and numbers. Transliteration does not translate meaning.':'उच्चारण, नाम और संख्याएँ जाँचें। लिप्यंतरण अर्थ का अनुवाद नहीं करता।','Language detection is a suggestion. Review mixed-language text and override if needed.':'भाषा की पहचान केवल सुझाव है। मिश्रित भाषा जाँचें और जरूरत हो तो बदलें।','Similarity is a ranking signal, not evidence of correctness. Review the exact source before acting.':'समानता केवल क्रम तय करती है, सत्यता सिद्ध नहीं करती। कार्रवाई से पहले मूल स्रोत जाँचें।'});
Object.assign(te,{'Transliterate draft':'లిపి మార్చండి','Detect input language':'ఇన్‌పుట్ భాషను గుర్తించండి','Semantic search source':'అర్థ ఆధారిత శోధన మూలం','Rank selected passages by meaning':'ఎంచుకున్న భాగాలను అర్థం ఆధారంగా క్రమబద్ధీకరించండి','Check pronunciation, names, and numbers. Transliteration does not translate meaning.':'ఉచ్చారణ, పేర్లు, సంఖ్యలను పరిశీలించండి. లిప్యంతరీకరణ అర్థాన్ని అనువదించదు.','Language detection is a suggestion. Review mixed-language text and override if needed.':'భాష గుర్తింపు ఒక సూచన మాత్రమే. మిశ్రమ భాషను పరిశీలించి అవసరమైతే మార్చండి.','Similarity is a ranking signal, not evidence of correctness. Review the exact source before acting.':'సారూప్యత క్రమానికి సూచన మాత్రమే, నిజానికి రుజువు కాదు. చర్య ముందు మూలాన్ని పరిశీలించండి.'});
Object.assign(hi,{'Save reviewed draft':'समीक्षित मसौदा सहेजें','Saved drafts':'सहेजे गए मसौदे','Reviewed draft saved. Nothing sent.':'समीक्षित मसौदा सहेजा गया। कुछ नहीं भेजा गया।','Source changed. Generate a new draft before saving.':'स्रोत बदल गया है। सहेजने से पहले नया मसौदा बनाएँ।','Saved draft no longer exists.':'सहेजा गया मसौदा अब मौजूद नहीं है।'});
Object.assign(te,{'Save reviewed draft':'సమీక్షించిన డ్రాఫ్ట్ సేవ్ చేయండి','Saved drafts':'సేవ్ చేసిన డ్రాఫ్ట్‌లు','Reviewed draft saved. Nothing sent.':'సమీక్షించిన డ్రాఫ్ట్ సేవ్ అయింది. ఏమీ పంపలేదు.','Source changed. Generate a new draft before saving.':'మూలం మారింది. సేవ్ చేయడానికి ముందు కొత్త డ్రాఫ్ట్ రూపొందించండి.','Saved draft no longer exists.':'సేవ్ చేసిన డ్రాఫ్ట్ ఇక లేదు.'});
hi.Unknown='अज्ञात';te.Unknown='తెలియదు';hi['Review remote change']='बाहरी बदलाव की समीक्षा करें';te['Review remote change']='బాహ్య మార్పును సమీక్షించండి';
Object.assign(hi,{'Preview manual Cowork handoff':'Cowork को मैन्युअल हस्तांतरण की समीक्षा','Export reviewed handoff':'समीक्षित हस्तांतरण निर्यात करें','Manual export only. No external request sent.':'केवल मैन्युअल निर्यात। कोई बाहरी अनुरोध नहीं भेजा गया।','Select an unfinished accepted task':'स्वीकार किया हुआ अधूरा कार्य चुनें'});
Object.assign(te,{'Preview manual Cowork handoff':'Cowork మాన్యువల్ హ్యాండాఫ్‌ను పరిశీలించండి','Export reviewed handoff':'పరిశీలించిన హ్యాండాఫ్ ఎగుమతి చేయండి','Manual export only. No external request sent.':'మాన్యువల్ ఎగుమతి మాత్రమే. బాహ్య అభ్యర్థన పంపలేదు.','Select an unfinished accepted task':'ఆమోదించిన అసంపూర్తి పనిని ఎంచుకోండి'});
Object.assign(hi,{'Translate a document':'दस्तावेज़ का अनुवाद करें','Or select a static PDF (1-5 pages, up to 1 MB)':'या स्थिर PDF चुनें (1–5 पृष्ठ, अधिकतम 1 MB)','Approve sending one selected text source or static PDF to Document Translation.':'चुने हुए पाठ या स्थिर PDF को दस्तावेज़ अनुवाद सेवा में भेजने की अनुमति दें।','Translated PDF ready for private comparison':'अनुवादित PDF निजी तुलना के लिए तैयार है','Download reviewed PDF':'समीक्षित PDF डाउनलोड करें','Request reviewed export':'निर्यात का अनुरोध करें'});
Object.assign(te,{'Translate a document':'పత్రాన్ని అనువదించండి','Or select a static PDF (1-5 pages, up to 1 MB)':'లేదా స్థిర PDF ఎంచుకోండి (1–5 పేజీలు, 1 MB వరకు)','Approve sending one selected text source or static PDF to Document Translation.':'ఎంచుకున్న పాఠ్య మూలాన్ని లేదా స్థిర PDFని పత్ర అనువాద సేవకు పంపడానికి అనుమతించండి.','Translated PDF ready for private comparison':'అనువదించిన PDF వ్యక్తిగత పోలిక కోసం సిద్ధంగా ఉంది','Download reviewed PDF':'పరిశీలించిన PDF డౌన్‌లోడ్ చేయండి','Request reviewed export':'పరిశీలించిన ఎగుమతిని అభ్యర్థించండి'});
// Closure sprint: fixed system labels, validation and status messages.
// Never apply these dictionaries to user-supplied titles or document excerpts.
const closureRows=`RAGFlow documents|RAGFlow दस्तावेज़|RAGFlow పత్రాలు
Approve the selected remote document action.|चुने हुए दूरस्थ दस्तावेज़ की कार्रवाई को मंज़ूरी दें।|ఎంచుకున్న దూరస్థ పత్ర చర్యను ఆమోదించండి.
Upload reviewed source|समीक्षित स्रोत अपलोड करें|సమీక్షించిన మూలాన్ని అప్‌లోడ్ చేయండి
List Aariv uploads|Aariv के अपलोड दिखाएँ|Aariv అప్‌లోడ్‌లను చూపించండి
Start indexing|इंडेक्स बनाना शुरू करें|సూచీకరణ ప్రారంభించండి
Check indexing|इंडेक्सिंग की स्थिति देखें|సూచీకరణ స్థితిని చూడండి
Delete remote copy|दूरस्थ प्रति हटाएँ|దూరస్థ ప్రతిని తొలగించండి
Remote copies remain on the selected service until separately deleted. Indexing may use service credits.|दूरस्थ प्रतियाँ सेवा में अलग से हटाने तक रहेंगी। इंडेक्सिंग में सेवा क्रेडिट लग सकते हैं।|దూరస్థ ప్రతులు విడిగా తొలగించే వరకు సేవలో ఉంటాయి. సూచీకరణకు సేవా క్రెడిట్‌లు ఖర్చవవచ్చు.
Uploaded|अपलोड हुआ|అప్‌లోడ్ అయింది
uploaded|अपलोड हुआ|అప్‌లోడ్ అయింది
submitted|भेजा गया|సమర్పించబడింది
UNSTART|शुरू नहीं हुआ|ప్రారంభం కాలేదు
RUNNING|चल रहा है|కొనసాగుతోంది
CANCEL|रद्द|రద్దయింది
DONE|पूरा हुआ|పూర్తయింది
FAIL|विफल|విఫలమైంది
SCHEDULE|निर्धारित|షెడ్యూల్ చేయబడింది
Review transaction imports|लेन-देन आयात की समीक्षा करें|లావాదేవీల దిగుమతిని సమీక్షించండి
Review imports|आयात की समीक्षा|దిగుమతుల సమీక్ష
Excluded income, transfer and split rows|आय, हस्तांतरण और विभाजित लेन-देन शामिल नहीं हैं|ఆదాయం, బదిలీలు, విభజించిన లావాదేవీలు మినహాయించబడ్డాయి
Import selected new expenses|चुने हुए नए खर्च आयात करें|ఎంచుకున్న కొత్త ఖర్చులను దిగుమతి చేయండి
Reviewed expenses imported.|समीक्षित खर्च आयात किए गए।|సమీక్షించిన ఖర్చులు దిగుమతి అయ్యాయి.
new|नया|కొత్తది
duplicate|पहले से मौजूद|ఇప్పటికే ఉన్నది
conflict|अंतर है|వ్యత్యాసం ఉంది
possible duplicate|संभावित डुप्लिकेट|నకిలీ అయ్యే అవకాశం
Preview Notion title update|Notion शीर्षक बदलाव की समीक्षा|Notion శీర్షిక మార్పును సమీక్షించండి
Update Notion task title|Notion कार्य का शीर्षक बदलें|Notion పని శీర్షిక మార్చండి
Select an accepted task and reviewed remote item.|स्वीकृत कार्य और समीक्षित दूरस्थ आइटम चुनें।|ఆమోదించిన పని, సమీక్షించిన దూరస్థ అంశాన్ని ఎంచుకోండి.
Private family shares|निजी परिवार साझाकरण|కుటుంబంతో వ్యక్తిగత భాగస్వామ్యం
Your sharing account ID|आपकी साझाकरण खाता आईडी|మీ భాగస్వామ్య ఖాతా ఐడీ
Recipient sharing account ID|प्राप्तकर्ता की साझाकरण खाता आईडी|స్వీకర్త భాగస్వామ్య ఖాతా ఐడీ
Give your account ID privately to the intended sender. Shares expire after seven days. Revocation removes the hosted copy, not copies already imported.|अपनी खाता आईडी भेजने वाले को निजी रूप से दें। साझा सामग्री सात दिन में समाप्त होती है। रद्द करने से होस्ट की गई प्रति हटती है, पहले से आयात की गई प्रतियाँ नहीं।|మీ ఖాతా ఐడీని పంపే వ్యక్తికి వ్యక్తిగతంగా ఇవ్వండి. భాగస్వామ్యాలు ఏడు రోజులకు ముగుస్తాయి. రద్దు చేస్తే హోస్ట్ చేసిన ప్రతి మాత్రమే తొలగుతుంది, ముందే దిగుమతి చేసినవి కాదు.
Send reviewed selected tasks|समीक्षित चुने हुए कार्य साझा करें|సమీక్షించిన ఎంపిక చేసిన పనులను పంచుకోండి
Refresh private shares|निजी साझाकरण रीफ़्रेश करें|వ్యక్తిగత భాగస్వామ్యాలను నవీకరించండి
Review shared actions|साझा कार्यों की समीक्षा|పంచుకున్న పనులను సమీక్షించండి
Revoke hosted share|होस्ट किया साझाकरण रद्द करें|హోస్ట్ చేసిన భాగస్వామ్యాన్ని రద్దు చేయండి
sent|भेजा गया|పంపబడింది
received|प्राप्त हुआ|అందింది
Private share created.|निजी साझाकरण बनाया गया।|వ్యక్తిగత భాగస్వామ్యం సృష్టించబడింది.
Hosted share revoked. Imported copies remain.|होस्ट किया साझाकरण रद्द हुआ। आयातित प्रतियाँ बनी रहेंगी।|హోస్ట్ చేసిన భాగస్వామ్యం రద్దయింది. దిగుమతి చేసిన ప్రతులు అలాగే ఉంటాయి.
Enter a valid recipient sharing account ID.|प्राप्तकर्ता की मान्य साझाकरण आईडी दर्ज करें।|చెల్లుబాటు అయ్యే స్వీకర్త భాగస్వామ్య ఐడీని నమోదు చేయండి.
Revoke Calendar authorization|Calendar की अनुमति रद्द करें|Calendar అనుమతిని రద్దు చేయండి
Revoke Google project authorization? This may revoke all scopes granted to this project.|Google प्रोजेक्ट की अनुमति रद्द करें? इससे प्रोजेक्ट को दी गई सभी अनुमतियाँ रद्द हो सकती हैं।|Google ప్రాజెక్ట్ అనుమతిని రద్దు చేయాలా? దీనివల్ల ప్రాజెక్ట్‌కు ఇచ్చిన అన్ని అనుమతులు రద్దవవచ్చు.
Calendar authorization revoked. Remove private credentials.|Calendar की अनुमति रद्द हुई। निजी क्रेडेंशियल हटाएँ।|Calendar అనుమతి రద్దయింది. వ్యక్తిగత క్రెడెన్షియల్‌లను తొలగించండి.
Realtime operator capture|ऑपरेटर का लाइव वॉइस कैप्चर|ఆపరేటర్ ప్రత్యక్ష వాయిస్ క్యాప్చర్
Start an authorized local Pipecat or LiveKit realtime session, then watch the transcript here. No paid request is made by this monitor.|अनुमोदित स्थानीय Pipecat या LiveKit लाइव सत्र शुरू करें, फिर प्रतिलेख यहाँ देखें। यह मॉनिटर कोई सशुल्क अनुरोध नहीं भेजता।|అనుమతించిన స్థానిక Pipecat లేదా LiveKit ప్రత్యక్ష సెషన్ ప్రారంభించి ఇక్కడ వచనాన్ని చూడండి. ఈ మానిటర్ చెల్లింపు అభ్యర్థన చేయదు.
Realtime status|लाइव स्थिति|ప్రత్యక్ష స్థితి
Watch transcript|प्रतिलेख देखें|వచనాన్ని చూడండి
Cancel realtime capture|लाइव कैप्चर रद्द करें|ప్రత్యక్ష క్యాప్చర్ రద్దు చేయండి
Use final transcript|अंतिम प्रतिलेख इस्तेमाल करें|తుది వచనాన్ని ఉపయోగించండి
Clear realtime transcript|लाइव प्रतिलेख मिटाएँ|ప్రత్యక్ష వచనాన్ని తొలగించండి
No final transcript available.|अंतिम प्रतिलेख उपलब्ध नहीं है।|తుది వచనం అందుబాటులో లేదు.
idle|निष्क्रिय|నిష్క్రియ
connecting|कनेक्ट हो रहा है|కనెక్ట్ అవుతోంది
listening|सुन रहा है|వింటోంది
ready|तैयार|సిద్ధంగా ఉంది
failed|विफल|విఫలమైంది
cancelled|रद्द|రద్దయింది
cancelling|रद्द हो रहा है|రద్దు అవుతోంది
expired|समय समाप्त|గడువు ముగిసింది
configured|कॉन्फ़िगर किया गया|కాన్ఫిగర్ అయింది
locked|बंद|లాక్ అయింది
processing|प्रक्रिया चल रही है|ప్రాసెసింగ్ జరుగుతోంది
exporting|निर्यात हो रहा है|ఎగుమతి అవుతోంది
created|बनाया गया|సృష్టించబడింది
updated|अपडेट हुआ|నవీకరించబడింది
deleted|हटाया गया|తొలగించబడింది
Added to the action review inbox. No task created.|कार्रवाई समीक्षा इनबॉक्स में जोड़ा गया। कोई कार्य नहीं बनाया गया।|చర్య సమీక్ష ఇన్‌బాక్స్‌కు జోడించబడింది. పని సృష్టించబడలేదు.
All segments generated.|सभी ऑडियो भाग बन गए।|అన్ని ఆడియో భాగాలు సిద్ధమయ్యాయి.
Another tab changed your workspace. Reload before resetting.|दूसरे टैब में कार्यक्षेत्र बदल गया। रीसेट से पहले फिर लोड करें।|మరో ట్యాబ్‌లో కార్యస్థలం మారింది. రీసెట్ చేసే ముందు మళ్లీ లోడ్ చేయండి.
Another tab changed your workspace. Reload before saving.|दूसरे टैब में कार्यक्षेत्र बदल गया। सहेजने से पहले फिर लोड करें।|మరో ట్యాబ్‌లో కార్యస్థలం మారింది. సేవ్ చేసే ముందు మళ్లీ లోడ్ చేయండి.
Approve reading the configured external workspace first.|पहले कॉन्फ़िगर किए बाहरी कार्यक्षेत्र को पढ़ने की अनुमति दें।|ముందుగా కాన్ఫిగర్ చేసిన బాహ్య కార్యస్థలాన్ని చదవడానికి అనుమతించండి.
Approve sending the selected input first.|पहले चुने हुए इनपुट को भेजने की अनुमति दें।|ముందుగా ఎంచుకున్న ఇన్‌పుట్ పంపడానికి అనుమతించండి.
Approve sending this answer first.|पहले इस उत्तर को भेजने की अनुमति दें।|ముందుగా ఈ సమాధానం పంపడానికి అనుమతించండి.
Approve the selected document first.|पहले चुने हुए दस्तावेज़ की अनुमति दें।|ముందుగా ఎంచుకున్న పత్రాన్ని ఆమోదించండి.
Ask for guidance first.|पहले मार्गदर्शन पूछें।|ముందుగా మార్గదర్శనం అడగండి.
Ask for guidance first|पहले मार्गदर्शन पूछें|ముందుగా మార్గదర్శనం అడగండి
Assemble audio first.|पहले ऑडियो जोड़ें।|ముందుగా ఆడియో భాగాలను కలపండి.
Assessment is stale. Review again.|आकलन पुराना है। फिर समीक्षा करें।|మూల్యాంకనం పాతది. మళ్లీ సమీక్షించండి.
Assessment received. Review the evidence before applying.|आकलन मिला। लागू करने से पहले प्रमाण देखें।|మూల్యాంకనం అందింది. వర్తింపజేయడానికి ముందు ఆధారాలను చూడండి.
Audio exceeds 30 seconds.|ऑडियो 30 सेकंड से अधिक है।|ఆడియో 30 సెకన్లకు మించింది.
Availability changed. Preview again.|उपलब्धता बदल गई। फिर पूर्वावलोकन करें।|అందుబాటు మారింది. మళ్లీ సమీక్షించండి.
Availability must end after it begins|उपलब्धता का अंत शुरुआत के बाद होना चाहिए|అందుబాటు ముగింపు ప్రారంభం తర్వాత ఉండాలి
Build a script first.|पहले स्क्रिप्ट तैयार करें।|ముందుగా స్క్రిప్ట్ సిద్ధం చేయండి.
Build a script first|पहले स्क्रिप्ट तैयार करें|ముందుగా స్క్రిప్ట్ సిద్ధం చేయండి
Check completion first.|पहले पूरा होने की स्थिति जाँचें।|ముందుగా పూర్తయిందో లేదో చూడండి.
Choose a JSON review bundle up to 200 KB.|200 KB तक का JSON समीक्षा बंडल चुनें।|200 KB వరకు JSON సమీక్ష బండిల్ ఎంచుకోండి.
Choose a WAV file no larger than 2 MB.|2 MB तक की WAV फ़ाइल चुनें।|2 MB వరకు WAV ఫైల్ ఎంచుకోండి.
Choose a current source.|वर्तमान स्रोत चुनें।|ప్రస్తుత మూలాన్ని ఎంచుకోండి.
Choose a static PDF up to 1 MB.|1 MB तक का स्थिर PDF चुनें।|1 MB వరకు స్థిర PDF ఎంచుకోండి.
Choose a text source of at most 1000 characters.|1000 अक्षरों तक का टेक्स्ट स्रोत चुनें।|1000 అక్షరాల వరకు వచన మూలాన్ని ఎంచుకోండి.
Choose an Aariv JSON export up to 2 MB.|2 MB तक का Aariv JSON निर्यात चुनें।|2 MB వరకు Aariv JSON ఎగుమతిని ఎంచుకోండి.
Choose mono 16 kHz PCM WAV, 1–10 seconds.|1–10 सेकंड की मोनो 16 kHz PCM WAV चुनें।|1–10 సెకన్ల మోనో 16 kHz PCM WAV ఎంచుకోండి.
Clear audio segments before changing language.|भाषा बदलने से पहले ऑडियो भाग हटाएँ।|భాష మార్చే ముందు ఆడియో భాగాలను తొలగించండి.
Clip too large.|क्लिप बहुत बड़ी है।|క్లిప్ చాలా పెద్దది.
Complete and review the audio first.|पहले ऑडियो पूरा करके समीक्षा करें।|ముందుగా ఆడియో పూర్తి చేసి సమీక్షించండి.
Could not load your account data|खाते का डेटा लोड नहीं हुआ|ఖాతా డేటా లోడ్ కాలేదు
Could not open workspace session|कार्यक्षेत्र सत्र नहीं खुला|కార్యస్థల సెషన్ తెరవలేదు
Document processing failed.|दस्तावेज़ प्रक्रिया विफल हुई।|పత్ర ప్రాసెసింగ్ విఫలమైంది.
Document submitted; click Check job after processing.|दस्तावेज़ भेजा गया; प्रक्रिया के बाद स्थिति जाँचें।|పత్రం సమర్పించబడింది; ప్రాసెసింగ్ తర్వాత స్థితిని చూడండి.
Draft edited. Preview again before confirming.|मसौदा बदला गया। पुष्टि से पहले फिर समीक्षा करें।|ముసాయిదా మార్చబడింది. నిర్ధారించే ముందు మళ్లీ సమీక్షించండి.
Draft rejected. Accepted work is unchanged.|मसौदा अस्वीकृत। स्वीकृत कार्य नहीं बदले।|ముసాయిదా తిరస్కరించబడింది. ఆమోదించిన పనులు మారలేదు.
Dubbing cleared locally; upstream work may continue.|डबिंग स्थानीय रूप से हटाई गई; सेवा में काम जारी रह सकता है।|డబ్బింగ్ స్థానికంగా తొలగించబడింది; సేవలో పని కొనసాగవచ్చు.
Enter a preference and duration from 1–720 minutes.|पसंद और 1–720 मिनट की अवधि दर्ज करें।|ప్రాధాన్యత, 1–720 నిమిషాల వ్యవధిని నమోదు చేయండి.
Enter a preference up to 500 characters.|500 अक्षरों तक की पसंद दर्ज करें।|500 అక్షరాల వరకు ప్రాధాన్యత నమోదు చేయండి.
Enter a recipient alias; no message will be sent.|प्राप्तकर्ता का उपनाम दर्ज करें; संदेश नहीं भेजा जाएगा।|స్వీకర్త మారుపేరు నమోదు చేయండి; సందేశం పంపబడదు.
Enter an answer up to 2,000 characters.|2,000 अक्षरों तक का उत्तर दर्ज करें।|2,000 అక్షరాల వరకు సమాధానం నమోదు చేయండి.
Enter description and positive amount.|विवरण और धनात्मक राशि दर्ज करें।|వివరణ, ధనాత్మక మొత్తాన్ని నమోదు చేయండి.
Evidence no longer available|प्रमाण अब उपलब्ध नहीं है|ఆధారం ఇక అందుబాటులో లేదు
Expense recorded. No money moved.|खर्च दर्ज हुआ। पैसे का हस्तांतरण नहीं हुआ।|ఖర్చు నమోదైంది. డబ్బు బదిలీ కాలేదు.
Explicit worker consent required.|वर्कर के लिए स्पष्ट अनुमति चाहिए।|వర్కర్‌కు స్పష్టమైన అనుమతి అవసరం.
External operations disabled in demo or while busy.|डेमो या चालू प्रक्रिया के दौरान बाहरी कार्य बंद हैं।|డెమోలో లేదా పని జరుగుతున్నప్పుడు బాహ్య చర్యలు నిలిపివేయబడ్డాయి.
External preview expired.|बाहरी पूर्वावलोकन का समय समाप्त हुआ।|బాహ్య సమీక్ష గడువు ముగిసింది.
Finish or stop the active job first.|पहले चालू काम समाप्त या बंद करें।|ముందుగా ప్రస్తుత పనిని పూర్తి చేయండి లేదా ఆపండి.
Generate all selected source segments first.|पहले चुने स्रोत के सभी भाग बनाएँ।|ముందుగా ఎంచుకున్న మూలంలోని అన్ని భాగాలను సిద్ధం చేయండి.
Invalid WAV header.|अमान्य WAV हेडर।|చెల్లని WAV హెడర్.
Invalid date|अमान्य तारीख|చెల్లని తేదీ
Invalid date or time|अमान्य तारीख या समय|చెల్లని తేదీ లేదా సమయం
Local batch cleared; upstream work may continue.|स्थानीय बैच हटाया गया; सेवा में काम जारी रह सकता है।|స్థానిక బ్యాచ్ తొలగించబడింది; సేవలో పని కొనసాగవచ్చు.
Local job cleared. An upstream job may still run; no further polling.|स्थानीय काम हटाया गया। सेवा में काम जारी रह सकता है; अब स्थिति नहीं जाँची जाएगी।|స్థానిక పని తొలగించబడింది. సేవలో పని కొనసాగవచ్చు; ఇక స్థితి తనిఖీ చేయబడదు.
Local polling stopped; upstream processing may continue.|स्थानीय स्थिति जाँच बंद हुई; सेवा में प्रक्रिया जारी रह सकती है।|స్థానిక స్థితి తనిఖీ ఆగింది; సేవలో ప్రాసెసింగ్ కొనసాగవచ్చు.
Microphone not supported. Type instead.|माइक्रोफ़ोन समर्थित नहीं है। इसके बजाय लिखें।|మైక్రోఫోన్‌కు మద్దతు లేదు. బదులుగా టైప్ చేయండి.
No active batch.|कोई सक्रिय बैच नहीं है।|సక్రియ బ్యాచ్ లేదు.
No active dubbing job.|कोई सक्रिय डबिंग काम नहीं है।|సక్రియ డబ్బింగ్ పని లేదు.
No active job.|कोई सक्रिय काम नहीं है।|సక్రియ పని లేదు.
No active translation.|कोई सक्रिय अनुवाद नहीं है।|సక్రియ అనువాదం లేదు.
No audio recorded.|ऑडियो रिकॉर्ड नहीं हुआ।|ఆడియో రికార్డ్ కాలేదు.
No bounded source passages.|सीमित स्रोत अंश उपलब्ध नहीं हैं।|పరిమిత మూల భాగాలు లేవు.
No completed audio export.|पूरा ऑडियो निर्यात नहीं है।|పూర్తయిన ఆడియో ఎగుమతి లేదు.
No confirmed receipt|पुष्ट रसीद नहीं है|నిర్ధారించిన రసీదు లేదు
No extracted pages to review.|समीक्षा के लिए निकाले हुए पृष्ठ नहीं हैं।|సమీక్షించడానికి సేకరించిన పేజీలు లేవు.
No next action.|कोई अगली कार्रवाई नहीं है।|తదుపరి చర్య లేదు.
No original data available.|मूल डेटा उपलब्ध नहीं है।|అసలు డేటా అందుబాటులో లేదు.
No transcript.|प्रतिलेख नहीं है।|వచనం లేదు.
No translated text.|अनुवादित टेक्स्ट नहीं है।|అనువదించిన వచనం లేదు.
One private worker grant armed.|एक निजी वर्कर की अनुमति सक्रिय है।|ఒక వ్యక్తిగత వర్కర్ అనుమతి సక్రియమైంది.
Planning strategy changed. Preview again.|योजना रणनीति बदली गई। फिर समीक्षा करें।|ప్రణాళిక వ్యూహం మారింది. మళ్లీ సమీక్షించండి.
Preference no longer exists.|पसंद अब मौजूद नहीं है।|ప్రాధాన్యత ఇక లేదు.
Preference saved for future draft review.|भविष्य के मसौदों के लिए पसंद सहेजी गई।|భవిష్యత్ ముసాయిదాల కోసం ప్రాధాన్యత సేవ్ చేయబడింది.
Preferences saved. Replan to change accepted slots.|पसंद सहेजी गई। स्वीकृत समय बदलने के लिए नई योजना बनाएँ।|ప్రాధాన్యతలు సేవ్ అయ్యాయి. ఆమోదించిన సమయాలను మార్చడానికి మళ్లీ ప్రణాళిక చేయండి.
Preview current values before confirming.|पुष्टि से पहले वर्तमान मानों की समीक्षा करें।|నిర్ధారించే ముందు ప్రస్తుత విలువలను సమీక్షించండి.
Preview first.|पहले पूर्वावलोकन करें।|ముందుగా సమీక్షించండి.
Private context cleared locally. Prior upstream requests cannot be recalled.|निजी संदर्भ स्थानीय रूप से हटाया गया। पिछले सेवा अनुरोध वापस नहीं लिए जा सकते।|వ్యక్తిగత సందర్భం స్థానికంగా తొలగించబడింది. మునుపటి సేవా అభ్యర్థనలను వెనక్కి తీసుకోలేము.
Processing with Sarvam…|Sarvam से प्रक्रिया चल रही है…|Sarvamతో ప్రాసెసింగ్ జరుగుతోంది…
Provide a title and authorized text up to 50,000 characters.|शीर्षक और 50,000 अक्षरों तक की अधिकृत सामग्री दें।|శీర్షిక, 50,000 అక్షరాల వరకు అనుమతించిన వచనం ఇవ్వండి.
Read deployment first.|पहले डिप्लॉयमेंट की स्थिति पढ़ें।|ముందుగా డిప్లాయ్‌మెంట్ స్థితిని చదవండి.
Read-only external snapshot ready for review.|पढ़ने योग्य बाहरी स्नैपशॉट समीक्षा के लिए तैयार है।|చదవడానికి మాత్రమే ఉన్న బాహ్య స్నాప్‌షాట్ సమీక్షకు సిద్ధంగా ఉంది.
Recall card missing.|अभ्यास कार्ड गायब है।|పునశ్చరణ కార్డు లేదు.
Record a clip first.|पहले क्लिप रिकॉर्ड करें।|ముందుగా క్లిప్ రికార్డ్ చేయండి.
Reference source no longer exists.|संदर्भ स्रोत अब मौजूद नहीं है।|సూచన మూలం ఇక లేదు.
Rejected; nothing sent.|अस्वीकृत; कुछ नहीं भेजा गया।|తిరస్కరించబడింది; ఏదీ పంపబడలేదు.
Request canceled locally; reserved provider call may still be billed.|अनुरोध स्थानीय रूप से रद्द हुआ; आरक्षित सेवा अनुरोध का शुल्क लग सकता है।|అభ్యర్థన స్థానికంగా రద్దయింది; రిజర్వ్ చేసిన సేవా కాల్‌కు ఛార్జీ రావచ్చు.
Review share first.|पहले साझाकरण की समीक्षा करें।|ముందుగా భాగస్వామ్యాన్ని సమీక్షించండి.
Review the imported user transcript before creating a task proposal.|कार्य प्रस्ताव बनाने से पहले आयातित प्रतिलेख की समीक्षा करें।|పని ప్రతిపాదనకు ముందు దిగుమతి చేసిన వచనాన్ని సమీక్షించండి.
Reviewed assessment applied.|समीक्षित आकलन लागू हुआ।|సమీక్షించిన మూల్యాంకనం వర్తింపజేయబడింది.
Reviewed pages saved as separate cited sources.|समीक्षित पृष्ठ अलग उद्धृत स्रोतों के रूप में सहेजे गए।|సమీక్షించిన పేజీలు విడిగా ఉదహరించిన మూలాలుగా సేవ్ అయ్యాయి.
Reviewed wording copied. Nothing sent.|समीक्षित शब्दावली कॉपी की गई। कुछ नहीं भेजा गया।|సమీక్షించిన పదాలు కాపీ అయ్యాయి. ఏదీ పంపబడలేదు.
Say an exact workspace name, such as Today, Focus, or Knowledge.|कार्यक्षेत्र का सही नाम कहें, जैसे आज, फ़ोकस या ज्ञान।|కార్యస్థలం పేరు స్పష్టంగా చెప్పండి, ఉదా: ఈ రోజు, ఏకాగ్రత లేదా జ్ఞానం.
Select PNG or a static PDF of up to five pages (1 MB).|PNG या पाँच पृष्ठ तक का स्थिर PDF (1 MB) चुनें।|PNG లేదా ఐదు పేజీల వరకు స్థిర PDF (1 MB) ఎంచుకోండి.
Select a ready action.|तैयार कार्रवाई चुनें।|సిద్ధంగా ఉన్న చర్యను ఎంచుకోండి.
Select a source and confirm original recording rights and the paid job.|स्रोत चुनें और मूल रिकॉर्डिंग के अधिकार व सशुल्क काम की पुष्टि करें।|మూలాన్ని ఎంచుకుని అసలు రికార్డింగ్ హక్కులు, చెల్లింపు పనిని నిర్ధారించండి.
Select a source and fill all recall fields.|स्रोत चुनें और अभ्यास के सभी फ़ील्ड भरें।|మూలాన్ని ఎంచుకుని పునశ్చరణ ఫీల్డ్‌లు అన్నీ నింపండి.
Select an accepted task.|स्वीकृत कार्य चुनें।|ఆమోదించిన పనిని ఎంచుకోండి.
Session unavailable. Export changes and reload.|सत्र उपलब्ध नहीं है। बदलाव निर्यात करें और फिर लोड करें।|సెషన్ అందుబాటులో లేదు. మార్పులను ఎగుమతి చేసి మళ్లీ లోడ్ చేయండి.
Share changed. Preview again before export.|साझाकरण बदल गया। निर्यात से पहले फिर समीक्षा करें।|భాగస్వామ్యం మారింది. ఎగుమతి ముందు మళ్లీ సమీక్షించండి.
Sign out failed. Retry.|साइन आउट विफल हुआ। फिर प्रयास करें।|సైన్ అవుట్ విఫలమైంది. మళ్లీ ప్రయత్నించండి.
Source line missing.|स्रोत पंक्ति नहीं है।|మూల పంక్తి లేదు.
Source no longer exists.|स्रोत अब मौजूद नहीं है।|మూలం ఇక లేదు.
Source stored locally.|स्रोत स्थानीय रूप से सहेजा गया।|మూలం స్థానికంగా సేవ్ చేయబడింది.
Source-linked practice created.|स्रोत-आधारित अभ्यास बनाया गया।|మూలానికి అనుసంధానించిన అభ్యాసం సృష్టించబడింది.
Still processing. Check status again shortly.|प्रक्रिया अभी चल रही है। थोड़ी देर में स्थिति जाँचें।|ప్రాసెసింగ్ కొనసాగుతోంది. కొద్దిసేపటికి మళ్లీ స్థితిని చూడండి.
Stored data failed validation. Export/restore before replacing it.|सहेजा डेटा सत्यापन में विफल हुआ। बदलने से पहले निर्यात या बहाल करें।|సేవ్ చేసిన డేటా ధృవీకరణలో విఫలమైంది. మార్చే ముందు ఎగుమతి లేదా పునరుద్ధరించండి.
Stored data needs recovery. Export the original or restore a valid backup in Settings.|सहेजे गए डेटा को बहाल करना होगा। सेटिंग्स में मूल निर्यात करें या मान्य बैकअप बहाल करें।|సేవ్ చేసిన డేటాకు పునరుద్ధరణ అవసరం. సెట్టింగ్‌లలో అసలును ఎగుమతి చేయండి లేదా చెల్లుబాటు అయ్యే బ్యాకప్‌ను పునరుద్ధరించండి.
Synthetic demo is available in the local build.|स्थानीय बिल्ड में कृत्रिम डेमो उपलब्ध है।|స్థానిక బిల్డ్‌లో సింథటిక్ డెమో అందుబాటులో ఉంది.
Task changed. Preview again.|कार्य बदल गया। फिर समीक्षा करें।|పని మారింది. మళ్లీ సమీక్షించండి.
This suggestion has already been resolved.|यह सुझाव पहले ही हल किया जा चुका है।|ఈ సూచన ఇప్పటికే పరిష్కరించబడింది.
Transcript ready for edit. No tasks created.|प्रतिलेख संपादन के लिए तैयार है। कोई कार्य नहीं बनाया गया।|వచనం సవరించడానికి సిద్ధంగా ఉంది. పనులు సృష్టించబడలేదు.
Unable to revoke worker grant.|वर्कर अनुमति रद्द नहीं हुई।|వర్కర్ అనుమతిని రద్దు చేయలేకపోయింది.
Unknown workflow|अज्ञात कार्यप्रवाह|తెలియని కార్యప్రవాహం
Upload only .txt files up to 50 KB.|केवल 50 KB तक की .txt फ़ाइल अपलोड करें।|50 KB వరకు .txt ఫైళ్లు మాత్రమే అప్‌లోడ్ చేయండి.
Worker grant revoked.|वर्कर की अनुमति रद्द हुई।|వర్కర్ అనుమతి రద్దయింది.
Workspace changed in another tab. Reload before saving.|दूसरे टैब में कार्यक्षेत्र बदल गया। सहेजने से पहले फिर लोड करें।|మరో ట్యాబ్‌లో కార్యస్థలం మారింది. సేవ్ చేసే ముందు మళ్లీ లోడ్ చేయండి.
Workspace reset.|कार्यक्षेत्र रीसेट हुआ।|కార్యస్థలం రీసెట్ అయింది.
Workspace restored.|कार्यक्षेत्र बहाल हुआ।|కార్యస్థలం పునరుద్ధరించబడింది.`;
for(const line of closureRows.split('\n')){const [key,h,t]=line.split('|');if(key&&h&&t){hi[key]=h;te[key]=t;}}
const supplementalRows=`Clear local documents, recall cards, saved drafts, memory and linked evidence? Task titles, schedules and expenses remain. Prior provider retention is unaffected.|स्थानीय दस्तावेज़, अभ्यास कार्ड, सहेजे मसौदे, स्मृति और जुड़े प्रमाण हटाएँ? कार्य शीर्षक, समय-सारणी और खर्च बने रहेंगे। प्रदाता के पास पहले से मौजूद डेटा नहीं हटेगा।|స్థానిక పత్రాలు, పునశ్చరణ కార్డులు, ముసాయిదాలు, జ్ఞాపకాలు, అనుబంధ ఆధారాలను తొలగించాలా? పనుల పేర్లు, షెడ్యూల్‌లు, ఖర్చులు ఉంటాయి. సేవాదారు వద్ద ఇప్పటికే ఉన్న సమాచారం తొలగదు.
Delete this source and linked recall cards? Accepted task excerpts will be removed.|यह स्रोत और जुड़े अभ्यास कार्ड हटाएँ? स्वीकृत कार्यों के स्रोत अंश हट जाएँगे।|ఈ మూలం, అనుబంధ పునశ్చరణ కార్డులను తొలగించాలా? ఆమోదించిన పనుల మూల ఉల్లేఖనాలు తొలగుతాయి.
Delete this workspace, including local tasks, sources and expense data? This cannot be undone without an export.|स्थानीय कार्यों, स्रोतों और खर्चों सहित यह कार्यक्षेत्र मिटाएँ? निर्यात के बिना इसे वापस नहीं ला सकते।|స్థానిక పనులు, మూలాలు, ఖర్చులతో సహా ఈ కార్యస్థలాన్ని తొలగించాలా? ఎగుమతి లేకుండా తిరిగి పొందలేరు.
Download reviewed dubbed audio?|समीक्षित डब किया गया ऑडियो डाउनलोड करें?|సమీక్షించిన డబ్బింగ్ ఆడియోను డౌన్‌లోడ్ చేయాలా?
Download translated source after checking names, dates, numbers and meaning?|नाम, तारीख, संख्या और अर्थ जाँचकर अनुवादित स्रोत डाउनलोड करें?|పేర్లు, తేదీలు, సంఖ్యలు, అర్థం తనిఖీ చేసి అనువాద మూలాన్ని డౌన్‌లోడ్ చేయాలా?
Export private expense records for manual Actual Budget import?|Actual Budget में मैन्युअल आयात के लिए निजी खर्च रिकॉर्ड निर्यात करें?|Actual Budgetలో మాన్యువల్ దిగుమతి కోసం ప్రైవేట్ ఖర్చు రికార్డులను ఎగుమతి చేయాలా?
Export the accepted schedule to a local calendar file? No external calendar will be changed.|स्वीकृत समय-सारणी स्थानीय कैलेंडर फ़ाइल में निर्यात करें? बाहरी कैलेंडर नहीं बदलेगा।|ఆమోదించిన షెడ్యూల్‌ను స్థానిక క్యాలెండర్ ఫైల్‌గా ఎగుమతి చేయాలా? బాహ్య క్యాలెండర్ మారదు.
Normalized bounding box|सापेक्ष स्थान निर्देशांक|సాపేక్ష స్థాన నిర్దేశాంకాలు
Original layout evidence|मूल पृष्ठ विन्यास का प्रमाण|అసలు పేజీ అమరిక ఆధారం
Read status for the one privately configured Voice Agents deployment? No calls will be initiated.|निजी Voice Agents परिनियोजन की स्थिति पढ़ें? कोई कॉल शुरू नहीं होगी।|ప్రైవేట్ Voice Agents డిప్లాయ్‌మెంట్ స్థితిని చదవాలా? కాల్ ప్రారంభించబడదు.
Remove this confirmed local record?|यह पुष्टि किया गया स्थानीय रिकॉर्ड हटाएँ?|ఈ నిర్ధారిత స్థానిక రికార్డును తొలగించాలా?
Select an admitted PNG, JPEG, TIFF or static PDF (1 MB).|स्वीकृत PNG, JPEG, TIFF या स्थिर PDF (1 MB) चुनें।|అనుమతించిన PNG, JPEG, TIFF లేదా స్థిర PDF (1 MB) ఎంచుకోండి.
PNG, JPEG, TIFF or static PDF (1-5 pages), maximum 1 MB|PNG, JPEG, TIFF या स्थिर PDF (1-5 पृष्ठ), अधिकतम 1 MB|PNG, JPEG, TIFF లేదా స్థిర PDF (1-5 పేజీలు), గరిష్ఠం 1 MB
Store only authorized text. Document AI supports admitted PNG, JPEG, TIFF and static PDF up to five pages.|केवल अधिकृत पाठ सहेजें। Document AI स्वीकृत PNG, JPEG, TIFF और पाँच पृष्ठ तक के स्थिर PDF का समर्थन करता है।|అనుమతించిన పాఠ్యాన్ని మాత్రమే నిల్వ చేయండి. Document AI అనుమతించిన PNG, JPEG, TIFF మరియు ఐదు పేజీల వరకు స్థిర PDFను మద్దతిస్తుంది.
First speaker|पहली आवाज़|మొదటి స్వరం
Priya then Shubh|पहले प्रिया फिर शुभ|ముందు ప్రియ తర్వాత శుభ్
Shubh then Priya|पहले शुभ फिर प्रिया|ముందు శుభ్ తర్వాత ప్రియ
Clear audio segments before changing speakers.|आवाज़ बदलने से पहले ऑडियो खंड साफ़ करें।|స్వరాలు మార్చేముందు ఆడియో భాగాలను తొలగించండి.
Hosted shares will also be revoked.|होस्ट किए गए साझा कार्यों की पहुँच भी रद्द होगी।|హోస్ట్ చేసిన భాగస్వామ్యాలకు ప్రాప్యత కూడా రద్దవుతుంది.
local-only|केवल स्थानीय|స్థానికంగా మాత్రమే
controlled-live|नियंत्रित लाइव|నియంత్రిత లైవ్
not assessed|मूल्यांकन नहीं हुआ|అంచనా వేయలేదు
attempts|प्रयास|ప్రయత్నాలు
next|अगला|తదుపరి
last reviewed meaning score|पिछला समीक्षित अर्थ स्कोर|చివరి సమీక్షించిన అర్థ స్కోరు
last keyword coverage|पिछला शब्द कवरेज|చివరి కీలక పదాల కవరేజ్
seconds|सेकंड|సెకన్లు
No ready task|कोई तैयार कार्य नहीं|సిద్ధంగా ఉన్న పని లేదు
Create or approve an action first.|पहले एक कार्य बनाएँ या स्वीकृत करें।|ముందుగా ఒక పనిని సృష్టించండి లేదా ఆమోదించండి.
minute estimate|मिनट का अनुमान|నిమిషాల అంచనా
Unknown|अज्ञात|తెలియదు
lines|पंक्तियाँ|పంక్తులు
line|पंक्ति|పంక్తి
chunk|खंड|భాగం
Draft two-speaker dialogue|दो वक्ताओं का संवाद तैयार करें|ఇద్దరు వక్తల సంభాషణ రూపొందించండి
Review generated wording against each quote before using it. No audio generated yet.|इस्तेमाल से पहले हर उद्धरण से तैयार संवाद की तुलना करें। अभी ऑडियो नहीं बना है।|ఉపయోగించే ముందు ప్రతి ఉల్లేఖనంతో రూపొందించిన సంభాషణను పోల్చి సమీక్షించండి. ఇంకా ఆడియో రూపొందలేదు.
Host|संचालक|వ్యాఖ్యాత
Guest|अतिथि|అతిథి
Dialogue reviewed|संवाद की समीक्षा हुई|సంభాషణ సమీక్షించబడింది
Return to quoted script|मूल उद्धरणों पर वापस जाएँ|అసలు ఉల్లేఖనాల స్క్రిప్ట్‌కు తిరిగి వెళ్లండి
Approve dialogue for audio|ऑडियो के लिए संवाद स्वीकार करें|ఆడియో కోసం సంభాషణను ఆమోదించండి
Choose two to four source passages.|दो से चार स्रोत अंश चुनें।|రెండు నుంచి నాలుగు మూల పాఠ్య భాగాలను ఎంచుకోండి.
Clear audio segments before reviewing a new dialogue.|नए संवाद की समीक्षा से पहले ऑडियो खंड साफ़ करें।|కొత్త సంభాషణ సమీక్షకు ముందు ఆడియో భాగాలను తొలగించండి.
Review each dialogue turn.|संवाद के हर हिस्से की समीक्षा करें।|సంభాషణలోని ప్రతి భాగాన్ని సమీక్షించండి.
Approve the dialogue or return to the quoted script.|संवाद स्वीकार करें या मूल उद्धरणों पर वापस जाएँ।|సంభాషణను ఆమోదించండి లేదా అసలు ఉల్లేఖనాలకు తిరిగి వెళ్లండి.
Dialogue failed source validation. Use the quoted script.|संवाद स्रोत की जाँच में असफल रहा। मूल उद्धरणों का उपयोग करें।|సంభాషణ మూల నిర్ధారణలో విఫలమైంది. అసలు ఉల్లేఖనాల స్క్రిప్ట్‌ను ఉపయోగించండి.
Retry confirmed failed indexing|पुष्ट विफल अनुक्रमण फिर शुरू करें|నిర్ధారిత విఫల ఇండెక్సింగ్‌ను మళ్లీ ప్రయత్నించండి
Retry requires a confirmed failed or canceled indexing job.|फिर शुरू करने के लिए पुष्टि की गई विफल या रद्द अनुक्रमण प्रक्रिया चाहिए।|మళ్లీ ప్రయత్నించేందుకు విఫలమైన లేదా రద్దయిన ఇండెక్సింగ్ పని నిర్ధారించాలి.
Remote document limit reached. Delete a reviewed copy before uploading.|दूरस्थ दस्तावेज़ सीमा पूरी। अपलोड से पहले समीक्षित प्रति हटाएँ।|రిమోట్ పత్రాల పరిమితి చేరింది. అప్‌లోడ్‌కు ముందు సమీక్షించిన కాపీని తొలగించండి.
Remote receipt recovered from verified service history. No duplicate write.|सेवा की जाँची हुई स्थिति से रसीद पुनः प्राप्त हुई। कोई दूसरा लेखन नहीं हुआ।|సేవ నిర్ధారించిన స్థితి నుంచి రసీదు తిరిగి పొందబడింది. నకిలీ రైట్ జరగలేదు.
current indexing verified|वर्तमान अनुक्रमण की पुष्टि|ప్రస్తుత ఇండెక్సింగ్ నిర్ధారించబడింది`;
for(const line of supplementalRows.split('\n')){const [k,h,t]=line.split('|');if(k&&h&&t){hi[k]=h;te[k]=t;}}
const releaseRows=`Arm a private realtime worker, then open its Pipecat browser or LiveKit room. No stream starts until the worker reserves quota.|निजी रीयलटाइम वर्कर तैयार करें, फिर उसका Pipecat ब्राउज़र या LiveKit कक्ष खोलें। कोटा आरक्षित होने तक स्ट्रीम शुरू नहीं होगी।|ప్రైవేట్ రియల్‌టైమ్ వర్కర్‌ను సిద్ధం చేసి, దాని Pipecat బ్రౌజర్ లేదా LiveKit గదిని తెరవండి. కోటా కేటాయించే వరకు స్ట్రీమ్ ప్రారంభం కాదు.
Input language|इनपुट भाषा|ఇన్‌పుట్ భాష
Capture seconds|रिकॉर्डिंग के सेकंड|రికార్డింగ్ సెకన్లు
I authorize one bounded realtime capture.|मैं एक सीमित रीयलटाइम रिकॉर्डिंग की अनुमति देता हूँ।|పరిమిత రియల్‌టైమ్ రికార్డింగ్‌కు అనుమతిస్తున్నాను.
Arm realtime capture|रीयलटाइम रिकॉर्डिंग तैयार करें|రియల్‌టైమ్ రికార్డింగ్ సిద్ధం చేయండి
Private grant expires in four minutes. Copy into the authorized worker only.|निजी अनुमति चार मिनट में समाप्त होगी। इसे केवल अधिकृत वर्कर में कॉपी करें।|ప్రైవేట్ అనుమతి నాలుగు నిమిషాల్లో ముగుస్తుంది. అధీకృత వర్కర్‌లో మాత్రమే కాపీ చేయండి.
Private worker grant|निजी वर्कर अनुमति|ప్రైవేట్ వర్కర్ అనుమతి
Explicit worker consent required.|वर्कर के लिए स्पष्ट सहमति आवश्यक है।|వర్కర్‌కు స్పష్టమైన సమ్మతి అవసరం.
Choose 1-20 capture seconds.|रिकॉर्डिंग के लिए 1–20 सेकंड चुनें।|రికార్డింగ్ కోసం 1–20 సెకన్లు ఎంచుకోండి.
One private worker grant armed.|एक निजी वर्कर अनुमति तैयार है।|ఒక ప్రైవేట్ వర్కర్ అనుమతి సిద్ధంగా ఉంది.
armed|तैयार|సిద్ధం
expired|समाप्त|గడువు ముగిసింది
Reading order map|पढ़ने के क्रम का मानचित्र|చదివే క్రమం పటం
Approximate reading order, not a page image.|पढ़ने का अनुमानित क्रम, पृष्ठ की तस्वीर नहीं।|చదివే క్రమం సుమారుగా చూపబడింది, ఇది పేజీ చిత్రం కాదు.
Store only authorized text. Document AI supports admitted PNG, JPEG, TIFF, static PDF and safe page-image ZIP up to five pages.|केवल अधिकृत पाठ सहेजें। Document AI स्वीकृत PNG, JPEG, TIFF, स्थिर PDF और पाँच पृष्ठों तक सुरक्षित चित्र ZIP का समर्थन करता है।|అనుమతి ఉన్న పాఠ్యాన్ని మాత్రమే నిల్వ చేయండి. Document AI అనుమతించిన PNG, JPEG, TIFF, స్థిర PDF మరియు ఐదు పేజీల వరకు సురక్షిత చిత్ర ZIPని స్వీకరిస్తుంది.
Images, static PDF or page-image ZIP (1-5 pages), maximum 1 MB|चित्र, स्थिर PDF या पृष्ठ-चित्र ZIP (1–5 पृष्ठ), अधिकतम 1 MB|చిత్రాలు, స్థిర PDF లేదా పేజీ చిత్రాల ZIP (1–5 పేజీలు), గరిష్ఠం 1 MB
Select an admitted image, static PDF or page-image ZIP (1 MB).|स्वीकृत चित्र, स्थिर PDF या पृष्ठ-चित्र ZIP चुनें (1 MB)।|అనుమతించిన చిత్రం, స్థిర PDF లేదా పేజీ చిత్రాల ZIP ఎంచుకోండి (1 MB).
Live processing is disabled for this account.|इस खाते के लिए लाइव प्रोसेसिंग बंद है।|ఈ ఖాతాకు లైవ్ ప్రాసెసింగ్ నిలిపివేయబడింది.
Request limit reached. Try later after checking usage.|अनुरोध सीमा पूरी हुई। उपयोग की जाँच करके बाद में प्रयास करें।|అభ్యర్థన పరిమితి ముగిసింది. వినియోగాన్ని చూసి తర్వాత ప్రయత్నించండి.
Your session ended. Sign in again.|आपका सत्र समाप्त हुआ। फिर से साइन इन करें।|మీ సెషన్ ముగిసింది. మళ్లీ సైన్ ఇన్ చేయండి.
Workspace changed or is busy. Export local changes and reload before saving.|कार्यस्थान बदल गया है या व्यस्त है। सहेजने से पहले स्थानीय बदलाव निर्यात करें और फिर लोड करें।|కార్యస్థలం మారింది లేదా బిజీగా ఉంది. సేవ్ చేసే ముందు స్థానిక మార్పులను ఎగుమతి చేసి మళ్లీ లోడ్ చేయండి.
The service is temporarily unavailable. Try again later.|सेवा अस्थायी रूप से उपलब्ध नहीं है। बाद में प्रयास करें।|సేవ తాత్కాలికంగా అందుబాటులో లేదు. తర్వాత ప్రయత్నించండి.
Explicit processing consent required.|प्रोसेसिंग के लिए स्पष्ट सहमति आवश्यक है।|ప్రాసెసింగ్‌కు స్పష్టమైన సమ్మతి అవసరం.
Processing did not finish in time. Review before retrying.|प्रोसेसिंग समय पर पूरी नहीं हुई। पुनः प्रयास से पहले समीक्षा करें।|ప్రాసెసింగ్ సమయానికి పూర్తికాలేదు. మళ్లీ ప్రయత్నించే ముందు సమీక్షించండి.
Choose 1–20 capture seconds.|रिकॉर्डिंग के लिए 1–20 सेकंड चुनें।|రికార్డింగ్ కోసం 1–20 సెకన్లు ఎంచుకోండి.
Job started. Check status after a few seconds.|काम शुरू हुआ। कुछ सेकंड बाद स्थिति जाँचें।|పని ప్రారంభమైంది. కొన్ని సెకన్ల తర్వాత స్థితిని చూడండి.
No active document job. No upload occurs without consent.|दस्तावेज़ का कोई सक्रिय काम नहीं है। सहमति के बिना अपलोड नहीं होगा।|సక్రియ పత్ర పని లేదు. సమ్మతి లేకుండా అప్‌లోడ్ జరగదు.
Controlled live configured|नियंत्रित लाइव सेवा तैयार|నియంత్రిత లైవ్ సేవ సిద్ధంగా ఉంది
Live services locked|लाइव सेवाएँ बंद हैं|లైవ్ సేవలు నిలిపివేయబడ్డాయి
Dictate returned a degraded result. Review carefully.|Dictate का परिणाम कम गुणवत्ता वाला है। ध्यान से समीक्षा करें।|Dictate తక్కువ నాణ్యత గల ఫలితాన్ని ఇచ్చింది. జాగ్రత్తగా సమీక్షించండి.
Compare the original transcript and cleaned text; edit before creating a draft.|मूल प्रतिलेख और साफ़ पाठ की तुलना करें; मसौदा बनाने से पहले संपादित करें।|అసలు ట్రాన్స్‌క్రిప్ట్, శుద్ధి చేసిన పాఠ్యాన్ని పోల్చండి; డ్రాఫ్ట్‌కు ముందు సవరించండి.
View source|स्रोत देखें|మూలాన్ని చూడండి
Key configured|कुंजी कॉन्फ़िगर है|కీ కాన్ఫిగర్ చేయబడింది
Account balance confirmed|खाते की शेष राशि की पुष्टि हुई|ఖాతా బ్యాలెన్స్ నిర్ధారించబడింది
reserved calls today (not credits). No API calls on refresh.|आज आरक्षित अनुरोध (क्रेडिट नहीं)। रीफ़्रेश पर कोई API अनुरोध नहीं।|ఈరోజు కేటాయించిన అభ్యర్థనలు (క్రెడిట్‌లు కాదు). రిఫ్రెష్ చేసినప్పుడు API అభ్యర్థనలు లేవు.
reported tokens|रिपोर्ट किए गए टोकन|నివేదించిన టోకెన్‌లు
A separate document translation job. No automatic poll or upload. Supports short text and restrictively admitted static PDF; compare layout and meaning after download.|दस्तावेज़ अनुवाद का अलग काम। स्वचालित जाँच या अपलोड नहीं। छोटे पाठ और स्वीकृत स्थिर PDF का समर्थन है; डाउनलोड के बाद लेआउट और अर्थ की तुलना करें।|ప్రత్యేక పత్ర అనువాద పని. స్వయంచాలక తనిఖీ లేదా అప్‌లోడ్ లేదు. చిన్న పాఠ్యం మరియు అనుమతించిన స్థిర PDFకి మద్దతు ఉంది; డౌన్‌లోడ్ తర్వాత అమరిక మరియు అర్థాన్ని పోల్చండి.`;
for(const line of releaseRows.split('\n')){const [k,h,t]=line.split('|');if(k&&h&&t){hi[k]=h;te[k]=t;}}
export function localized(value,lang){return (lang==='hi-IN'?hi:lang==='te-IN'?te:{})[value]||value;}
const rtcDocumentRows=`Live conversation|लाइव बातचीत|ప్రత్యక్ష సంభాషణ
One reviewed voice turn at a time. Speak to interrupt approved guidance; reconnect only with fresh consent.|एक बार में एक समीक्षा किया गया वॉइस चरण। स्वीकृत मार्गदर्शन रोकने के लिए बोलें; नई सहमति से ही फिर जुड़ें।|ఒక్కసారి ఒక సమీక్షించిన వాయిస్ దశ. ఆమోదించిన మార్గదర్శనాన్ని ఆపడానికి మాట్లాడండి; కొత్త సమ్మతితోనే మళ్లీ కనెక్ట్ అవ్వండి.
Connection|कनेक्शन|కనెక్షన్
requesting|अनुमति माँग रहे हैं|అనుమతి కోరుతోంది
connecting|जुड़ रहा है|కనెక్ట్ అవుతోంది
connected|जुड़ गया|కనెక్ట్ అయింది
waiting|प्रतीक्षा|వేచి ఉంది
disconnected|कनेक्शन टूट गया|కనెక్షన్ తెగింది
Start voice turn|वॉइस चरण शुरू करें|వాయిస్ దశ ప్రారంభించండి
End voice turn|वॉइस चरण समाप्त करें|వాయిస్ దశ ముగించండి
Prepare next-action reply|अगले कार्य का जवाब तैयार करें|తదుపరి చర్యకు సమాధానం సిద్ధం చేయండి
Review spoken reply|बोले जाने वाले जवाब की समीक्षा करें|మాట్లాడే సమాధానాన్ని సమీక్షించండి
Prepare spoken guidance|बोला जाने वाला मार्गदर्शन तैयार करें|వాయిస్ మార్గదర్శనం సిద్ధం చేయండి
Guidance ready. Playback uses no additional credits.|मार्गदर्शन तैयार है। सुनने में अतिरिक्त क्रेडिट नहीं लगते।|మార్గదర్శనం సిద్ధంగా ఉంది. ప్లేబ్యాక్‌కు అదనపు క్రెడిట్‌లు అవసరం లేదు.
Play guidance|मार्गदर्शन सुनें|మార్గదర్శనం వినండి
Interrupt guidance|मार्गदर्शन रोकें|మార్గదర్శనం ఆపండి
Guidance interrupted.|मार्गदर्शन रोक दिया गया।|మార్గదర్శనం ఆపబడింది.
Voice turn ended. Start a new turn only with consent.|वॉइस चरण समाप्त। नई सहमति से ही फिर शुरू करें।|వాయిస్ దశ ముగిసింది. సమ్మతితోనే కొత్త దశ ప్రారంభించండి.
Microphone stopped. Worker cancellation was not confirmed; check status before re-arming.|माइक्रोफ़ोन बंद है। सेवा का रद्द होना पुष्ट नहीं हुआ; दोबारा अनुमति देने से पहले स्थिति जाँचें।|మైక్రోఫోన్ ఆగింది. వర్కర్ రద్దు నిర్ధారణ కాలేదు; మళ్లీ అనుమతించే ముందు స్థితిని తనిఖీ చేయండి.
Send the reviewed question and next action for coaching?|समीक्षित प्रश्न और अगला कार्य मार्गदर्शन के लिए भेजें?|సమీక్షించిన ప్రశ్న, తదుపరి చర్యను మార్గదర్శనం కోసం పంపాలా?
Review the reply before generating speech.|आवाज़ बनाने से पहले जवाब की समीक्षा करें।|వాయిస్ రూపొందించే ముందు సమాధానాన్ని సమీక్షించండి.
End the voice turn before generating new audio.|नई ऑडियो बनाने से पहले वॉइस चरण समाप्त करें।|కొత్త ఆడియో తయారు చేసే ముందు వాయిస్ దశ ముగించండి.
Send the reviewed reply to generate spoken guidance?|बोला जाने वाला मार्गदर्शन बनाने के लिए समीक्षित जवाब भेजें?|వాయిస్ మార్గదర్శనం తయారు చేయడానికి సమీక్షించిన సమాధానాన్ని పంపాలా?
End the voice turn before recording.|रिकॉर्डिंग से पहले वॉइस चरण समाप्त करें।|రికార్డింగ్ ముందు వాయిస్ దశ ముగించండి.
RTC network setup timed out.|RTC नेटवर्क सेटअप में समय सीमा समाप्त हुई।|RTC నెట్‌వర్క్ సెటప్ సమయం ముగిసింది.
Realtime connection unavailable; no automatic retry.|रीयलटाइम कनेक्शन उपलब्ध नहीं है; स्वतः पुनः प्रयास नहीं होगा।|రియల్‌టైమ్ కనెక్షన్ అందుబాటులో లేదు; స్వయంచాలక పునఃప్రయత్నం జరగదు.
Realtime worker returned an invalid answer.|रीयलटाइम सेवा से अमान्य जवाब मिला।|రియల్‌టైమ్ సేవ చెల్లని సమాధానం ఇచ్చింది.
Invalid audio-only WebRTC description.|केवल ऑडियो WebRTC विवरण अमान्य है।|ఆడియో మాత్రమే WebRTC వివరణ చెల్లదు.
Realtime monitoring timed out. Review or re-arm.|रीयलटाइम निगरानी की समय सीमा समाप्त हुई। समीक्षा करें या फिर अनुमति दें।|రియల్‌టైమ్ పర్యవేక్షణ సమయం ముగిసింది. సమీక్షించండి లేదా మళ్లీ అనుమతించండి.
Local page preview|स्थानीय पृष्ठ पूर्वावलोकन|స్థానిక పేజీ ప్రివ్యూ
Images stay in this browser until you approve extraction.|निकासी की अनुमति तक चित्र इसी ब्राउज़र में रहते हैं।|సంగ్రహణకు అనుమతి ఇచ్చే వరకు చిత్రాలు ఈ బ్రౌజర్‌లోనే ఉంటాయి.
Source-page layout overlay. Review against the original.|मूल पृष्ठ पर लेआउट चिह्न। मूल से तुलना करें।|మూల పేజీపై లేఅవుట్ గుర్తులు. అసలుతో పోల్చి సమీక్షించండి.
Local preview unavailable; server validation still applies.|स्थानीय पूर्वावलोकन उपलब्ध नहीं; सर्वर सत्यापन लागू रहेगा।|స్థానిక ప్రివ్యూ అందుబాటులో లేదు; సర్వర్ ధృవీకరణ ఇప్పటికీ వర్తిస్తుంది.
For complex PDF, Word or metadata-rich images, prepare a page ZIP offline before upload.|जटिल PDF, Word या मेटाडेटा वाले चित्रों के लिए अपलोड से पहले ऑफलाइन पृष्ठ ZIP तैयार करें।|క్లిష్టమైన PDF, Word లేదా మెటాడేటా ఉన్న చిత్రాలకు అప్‌లోడ్ ముందు ఆఫ్‌లైన్ పేజీ ZIP సిద్ధం చేయండి.
Finish or discard the active document review first.|पहले सक्रिय दस्तावेज़ समीक्षा पूरी करें या हटाएँ।|ముందుగా ప్రస్తుత పత్ర సమీక్షను పూర్తి చేయండి లేదా విస్మరించండి.
Local preview needs bounded PNG/JPEG pages or a prepared stored page ZIP.|स्थानीय पूर्वावलोकन के लिए सीमित PNG/JPEG पृष्ठ या तैयार पृष्ठ ZIP चाहिए।|స్థానిక ప్రివ్యూకు పరిమిత PNG/JPEG పేజీలు లేదా సిద్ధం చేసిన పేజీ ZIP కావాలి.
Selected file|चुनी हुई फ़ाइल|ఎంచుకున్న ఫైల్
Due|नियत तारीख|గడువు
Locked|लॉक किया गया|లాక్ చేయబడింది
No changes saved|कोई बदलाव सहेजा नहीं गया|మార్పులు సేవ్ కాలేదు
Manual|मैनुअल|మాన్యువల్
Goal:|लक्ष्य:|లక్ష్యం:
Shared action review|साझा कार्य समीक्षा|పంచుకున్న చర్య సమీక్ష
Source-linked suggestion|स्रोत से जुड़ा सुझाव|మూలానికి అనుసంధానించిన సూచన
Source-linked suggestions|स्रोत से जुड़े सुझाव|మూలాలకు అనుసంధానించిన సూచనలు
Captured thought|दर्ज किया गया विचार|రికార్డ్ చేసిన ఆలోచన
Reviewed external change|समीक्षित बाहरी बदलाव|సమీక్షించిన బాహ్య మార్పు
Review before updating local plan|स्थानीय योजना बदलने से पहले समीक्षा करें|స్థానిక ప్రణాళిక మార్చే ముందు సమీక్షించండి
Manual prerequisites|मैनुअल पूर्व-आवश्यकताएँ|మాన్యువల్ ముందస్తు అవసరాలు
Change of availability|उपलब्ध समय में बदलाव|అందుబాటులో ఉన్న సమయంలో మార్పు
Completion replan|पूर्णता के बाद नई योजना|పూర్తయిన తర్వాత పునఃప్రణాళిక
Deterministic candidate|नियम-आधारित प्रस्ताव|నియమాల ఆధారిత ప్రతిపాదన
Deterministic revision|नियम-आधारित संशोधन|నియమాల ఆధారిత సవరణ
Manual · deterministic|मैनुअल · नियम-आधारित|మాన్యువల్ · నియమాల ఆధారితం
Sarvam 105B · validated draft|Sarvam 105B · सत्यापित मसौदा|Sarvam 105B · ధృవీకరించిన డ్రాఫ్ట్
Sarvam 105B · suggested prerequisites|Sarvam 105B · सुझाई गई पूर्व-आवश्यकताएँ|Sarvam 105B · సూచించిన ముందస్తు అవసరాలు
Family share import|परिवार से साझा कार्य आयात|కుటుంబం పంచుకున్న చర్యల దిగుమతి
Untrusted local share: review before approval|असत्यापित स्थानीय साझा कार्य: स्वीकृति से पहले समीक्षा करें|ధృవీకరించని స్థానిక షేర్: ఆమోదానికి ముందు సమీక్షించండి
Untrusted bundle: verify transcript and proposal|असत्यापित बंडल: प्रतिलेख और प्रस्ताव की पुष्टि करें|ధృవీకరించని బండిల్: ట్రాన్స్‌క్రిప్ట్ మరియు ప్రతిపాదనను పరిశీలించండి
capture|दर्ज करना|క్యాప్చర్
goal|लक्ष्य|లక్ష్యం
document|दस्तावेज़|పత్రం
knowledge|ज्ञान|జ్ఞానం
learning|सीखना|అభ్యాసం
audio|ऑडियो|ఆడియో
family|परिवार|కుటుంబం
finance|वित्त|ఆర్థికం
automation|स्वचालन|ఆటోమేషన్
voice|आवाज़|వాయిస్
notion|Notion|Notion
calendar|कैलेंडर|క్యాలెండర్
browser|ब्राउज़र|బ్రౌజర్
inbound|आने वाला|ఇన్‌బౌండ్
outbound|जाने वाला|అవుట్‌బౌండ్
matching source excerpts.|मिलते स्रोत अंश।|సరిపోలిన మూల భాగాలు.
Keyword coverage|कीवर्ड मिलान|కీవర్డ్ సరిపోలిక
Next review|अगली समीक्षा|తదుపరి సమీక్ష
Opt-in memory suggests|स्वीकृत स्मृति सुझाव देती है|అనుమతించిన మెమరీ సూచిస్తోంది
for|के लिए|కోసం
Review or edit.|समीक्षा करें या बदलें।|సమీక్షించండి లేదా సవరించండి.
Review or edit before approval.|स्वीकृति से पहले समीक्षा करें या बदलें।|ఆమోదానికి ముందు సమీక్షించండి లేదా సవరించండి.
Invalid stored workspace version.|सहेजा गया कार्यक्षेत्र संस्करण अमान्य है।|నిల్వ చేసిన వర్క్‌స్పేస్ వెర్షన్ చెల్లదు.
Account storage is locked. Export changes and reload.|खाता संग्रहण लॉक है। बदलाव निर्यात करें और फिर लोड करें।|ఖాతా నిల్వ లాక్ అయింది. మార్పులను ఎగుమతి చేసి మళ్లీ లోడ్ చేయండి.
Unexpected workspace version|अनपेक्षित कार्यक्षेत्र संस्करण|అనూహ్య వర్క్‌స్పేస్ వెర్షన్
spent|खर्च|ఖర్చు
No limit|कोई सीमा नहीं|పరిమితి లేదు
Over by|सीमा से अधिक|పరిమితికి మించి
remaining|शेष|మిగిలినవి
31-60 second mono 16 kHz PCM WAV, maximum 2 MB|31-60 सेकंड का मोनो 16 kHz PCM WAV, अधिकतम 2 MB|31-60 సెకన్ల మోనో 16 kHz PCM WAV, గరిష్ఠంగా 2 MB
min|मिनट|నిమి
Invalid sign-in.|अमान्य साइन इन।|చెల్లని సైన్ ఇన్.
Too many sign-in attempts. Try again later.|बहुत अधिक साइन इन प्रयास। बाद में फिर कोशिश करें।|చాలా ఎక్కువ సైన్ ఇన్ ప్రయత్నాలు. తర్వాత మళ్లీ ప్రయత్నించండి.
Account not authorized.|खाते को अनुमति नहीं है।|ఖాతాకు అనుమతి లేదు.
Worker grant required.|सेवा की अनुमति चाहिए।|వర్కర్ అనుమతి అవసరం.
Explicit realtime authorization and live account required.|रीयलटाइम की स्पष्ट अनुमति और लाइव खाता आवश्यक है।|రియల్‌టైమ్‌కు స్పష్టమైన అనుమతి మరియు లైవ్ ఖాతా అవసరం.
An active capture or provider operation exists.|एक कैप्चर या सेवा प्रक्रिया पहले से चल रही है।|క్యాప్చర్ లేదా సేవ ప్రక్రియ ఇప్పటికే జరుగుతోంది.
Invalid realtime event.|अमान्य रीयलटाइम घटना।|చెల్లని రియల్‌టైమ్ ఈవెంట్.
Explicit capture cancellation required.|कैप्चर रद्द करने की स्पष्ट अनुमति चाहिए।|క్యాప్చర్‌ను రద్దు చేయడానికి స్పష్టమైన అనుమతి అవసరం.
Worker grant expired, revoked or out of order.|सेवा की अनुमति समाप्त, रद्द या गलत क्रम में है।|వర్కర్ అనుమతి గడువు ముగిసింది, రద్దు అయింది లేదా క్రమం తప్పింది.
Invalid workspace version.|अमान्य कार्यक्षेत्र संस्करण।|చెల్లని వర్క్‌స్పేస్ వెర్షన్.
Workspace data failed validation.|कार्यक्षेत्र डेटा सत्यापन विफल हुआ।|వర్క్‌స్పేస్ డేటా ధృవీకరణ విఫలమైంది.
Workspace too large. Export and remove old sources.|कार्यक्षेत्र बहुत बड़ा है। निर्यात करें और पुराने स्रोत हटाएँ।|వర్క్‌స్పేస్ చాలా పెద్దది. ఎగుమతి చేసి పాత మూలాలను తొలగించండి.
Request already submitted, busy, or limited. No further call made.|अनुरोध पहले ही भेजा गया, व्यस्त या सीमित है। कोई अतिरिक्त कॉल नहीं हुई।|అభ్యర్థన ఇప్పటికే పంపబడింది, బిజీగా ఉంది లేదా పరిమితి చేరింది. అదనపు కాల్ జరగలేదు.
Operation may have completed; durable receipt unavailable. Do not retry.|कार्य पूरा हुआ हो सकता है; स्थायी रसीद उपलब्ध नहीं। फिर प्रयास न करें।|చర్య పూర్తయి ఉండవచ్చు; స్థిర రసీదు అందుబాటులో లేదు. మళ్లీ ప్రయత్నించవద్దు.
Check your connection. No automatic retry.|अपना कनेक्शन जाँचें। स्वतः पुनः प्रयास नहीं होगा।|మీ కనెక్షన్ తనిఖీ చేయండి. స్వయంచాలక పునఃప్రయత్నం ఉండదు.
Review the input and try again.|इनपुट की समीक्षा करके फिर कोशिश करें।|ఇన్‌పుట్‌ను సమీక్షించి మళ్లీ ప్రయత్నించండి.
Check the selected file format and size.|चुनी फ़ाइल का प्रारूप और आकार जाँचें।|ఎంచుకున్న ఫైల్ ఫార్మాట్ మరియు పరిమాణాన్ని తనిఖీ చేయండి.
This action is not available for your account.|यह कार्य आपके खाते के लिए उपलब्ध नहीं है।|ఈ చర్య మీ ఖాతాకు అందుబాటులో లేదు.
The integration needs configuration or authorization.|एकीकरण के लिए कॉन्फ़िगरेशन या अनुमति चाहिए।|ఇంటిగ్రేషన్‌కు కాన్ఫిగరేషన్ లేదా అనుమతి అవసరం.
The provider response could not be validated. Review before retrying.|सेवा के जवाब की पुष्टि नहीं हुई। फिर प्रयास से पहले समीक्षा करें।|సేవ సమాధానం ధృవీకరించబడలేదు. మళ్లీ ప్రయత్నించే ముందు సమీక్షించండి.
The requested item was not found.|अनुरोधित वस्तु नहीं मिली।|అభ్యర్థించిన అంశం కనుగొనబడలేదు.
The response is too large. Review before retrying.|जवाब बहुत बड़ा है। फिर प्रयास से पहले समीक्षा करें।|సమాధానం చాలా పెద్దది. మళ్లీ ప్రయత్నించే ముందు సమీక్షించండి.`;
for(const line of rtcDocumentRows.split('\n')){const [k,h,t]=line.split('|');if(k&&h&&t){hi[k]=h;te[k]=t;}}
// Domain validation can surface from local workflows or imported snapshots.
// Keep the precise actionable failure, rather than hiding it behind a generic toast.
const validationRows=`Task limit exceeded|कार्य सीमा पार हो गई।|చర్యల పరిమితి మించిపోయింది.
Duplicate or invalid task ID|डुप्लिकेट या अमान्य कार्य आईडी|నకిలీ లేదా చెల్లని టాస్క్ ID
Enter a task title (1–240 characters)|कार्य का शीर्षक लिखें (1–240 अक्षर)।|టాస్క్ శీర్షిక నమోదు చేయండి (1–240 అక్షరాలు).
Duration must be 1–720 minutes or unknown|अवधि 1–720 मिनट या अज्ञात होनी चाहिए।|వ్యవధి 1–720 నిమిషాలు లేదా తెలియనిది కావాలి.
Invalid deadline|अमान्य समय सीमा|చెల్లని గడువు
Invalid priority|अमान्य प्राथमिकता|చెల్లని ప్రాధాన్యత
Invalid dependencies|अमान्य निर्भरताएँ|చెల్లని ఆధారాలు
Invalid task status|अमान्य कार्य स्थिति|చెల్లని టాస్క్ స్థితి
Invalid source|अमान्य स्रोत|చెల్లని మూలం
Invalid category|अमान्य श्रेणी|చెల్లని వర్గం
Invalid focus duration|अमान्य फ़ोकस अवधि|చెల్లని ఫోకస్ వ్యవధి
Invalid or duplicate action origin|अमान्य या डुप्लिकेट कार्रवाई स्रोत|చెల్లని లేదా నకిలీ చర్య మూలం
Invalid locked commitment|अमान्य निश्चित प्रतिबद्धता|చెల్లని స్థిర నిబద్ధత
Unknown prerequisite|अज्ञात पूर्व-आवश्यकता|తెలియని ముందస్తు అవసరం
Dependency cycle detected|निर्भरताओं में चक्र मिला।|ఆధారాలలో చక్రం కనుగొనబడింది.
Unknown planning strategy|अज्ञात योजना रणनीति|తెలియని ప్రణాళిక వ్యూహం
Set a valid availability window|उपलब्धता का मान्य समय निर्धारित करें।|చెల్లుబాటు అయ్యే అందుబాటు సమయాన్ని సెట్ చేయండి.
Locked commitment outside availability|निश्चित प्रतिबद्धता उपलब्ध समय से बाहर है।|స్థిర నిబద్ధత అందుబాటు సమయం వెలుపల ఉంది.
Overlapping locked commitments|निश्चित प्रतिबद्धताएँ एक साथ पड़ रही हैं।|స్థిర నిబద్ధతల సమయాలు కలుస్తున్నాయి.
Locked commitment after deadline|निश्चित प्रतिबद्धता समय सीमा के बाद है।|స్థిర నిబద్ధత గడువు తర్వాత ఉంది.
Locked commitment has unavailable prerequisite|निश्चित प्रतिबद्धता की पूर्व-आवश्यकता उपलब्ध नहीं है।|స్థిర నిబద్ధతకు ముందస్తు అవసరం అందుబాటులో లేదు.
Enter a thought (up to 12,000 characters)|विचार लिखें (12,000 अक्षरों तक)।|ఆలోచన నమోదు చేయండి (12,000 అక్షరాల వరకు).
Unexpected task schema|अनपेक्षित कार्य संरचना|అనూహ్య టాస్క్ నిర్మాణం
Unverified source quote|असत्यापित स्रोत उद्धरण|ధృవీకరించని మూల ఉల్లేఖనం
Invalid model dependency|मॉडल द्वारा सुझाई गई निर्भरता अमान्य है।|మోడల్ సూచించిన ఆధారం చెల్లదు.
Invalid model deadline|मॉडल द्वारा सुझाई गई समय सीमा अमान्य है।|మోడల్ సూచించిన గడువు చెల్లదు.
Plan changed; review a fresh proposal|योजना बदल गई; नया प्रस्ताव देखें।|ప్రణాళిక మారింది; కొత్త ప్రతిపాదన సమీక్షించండి.
Schedule changed; review a fresh proposal|समय-सारणी बदल गई; नया प्रस्ताव देखें।|షెడ్యూల్ మారింది; కొత్త ప్రతిపాదన సమీక్షించండి.
Completed and locked tasks must stay unchanged|पूर्ण और निश्चित कार्य अपरिवर्तित रहने चाहिए।|పూర్తయిన మరియు లాక్ చేసిన చర్యలు మారకూడదు.
Invalid delay|अमान्य देरी|చెల్లని ఆలస్యం
Unknown task/status|अज्ञात कार्य या स्थिति|తెలియని టాస్క్ లేదా స్థితి
Completed task is immutable|पूर्ण कार्य बदला नहीं जा सकता।|పూర్తయిన టాస్క్‌ను మార్చలేరు.
Prerequisite blocked|पूर्व-आवश्यकता अभी बाधित है।|ముందస్తు అవసరం ఇంకా నిరోధించబడింది.
Pause current focus first|पहले वर्तमान फ़ोकस रोकें।|ముందుగా ప్రస్తుత ఫోకస్‌ను నిలిపివేయండి.
Use a valid INR amount with up to 2 decimal places|दो दशमलव स्थान तक मान्य INR राशि लिखें।|రెండు దశాంశాల వరకు చెల్లుబాటు అయ్యే INR మొత్తాన్ని నమోదు చేయండి.
Unsupported data version|डेटा का असमर्थित संस्करण|మద్దతు లేని డేటా వెర్షన్
Invalid data collection|अमान्य डेटा संग्रह|చెల్లని డేటా సేకరణ
Invalid settings|अमान्य सेटिंग्स|చెల్లని సెట్టింగ్‌లు
Invalid ledger|अमान्य बही-खाता|చెల్లని లెడ్జర్
Invalid documents|अमान्य दस्तावेज़|చెల్లని పత్రాలు
Invalid memory|अमान्य स्मृति|చెల్లని మెమరీ
Invalid recall|अमान्य पुनःस्मरण|చెల్లని రీకాల్
Invalid goals|अमान्य लक्ष्य|చెల్లని లక్ష్యాలు
Invalid budget limits|अमान्य बजट सीमाएँ|చెల్లని బడ్జెట్ పరిమితులు
Invalid onboarding status|अमान्य आरंभिक सेटअप स्थिति|చెల్లని ప్రారంభ సెటప్ స్థితి
Invalid contribution inbox|अमान्य सुझाव इनबॉक्स|చెల్లని సూచనల ఇన్‌బాక్స్
Invalid reviewed translations|अमान्य समीक्षित अनुवाद|చెల్లని సమీక్షించిన అనువాదాలు
Invalid reminder receipts|अमान्य अनुस्मारक रिकॉर्ड|చెల్లని రిమైండర్ రికార్డులు
Invalid schedule|अमान्य समय-सारणी|చెల్లని షెడ్యూల్
Overlapping or duplicate schedule|समय-सारणी में ओवरलैप या डुप्लिकेट है।|షెడ్యూల్‌లో సమయాల కలయిక లేదా నకిలీ ఉంది.
Invalid history|अमान्य इतिहास|చెల్లని చరిత్ర
Invalid receipts|अमान्य रिकॉर्ड|చెల్లని రసీదులు
Invalid unscheduled tasks|अमान्य असमयबद्ध कार्य|షెడ్యూల్ చేయని చర్యలు చెల్లవు
Invalid focus|अमान्य फ़ोकस|చెల్లని ఫోకస్
Choose a source|स्रोत चुनें।|మూలాన్ని ఎంచుకోండి.
Choose a reviewed receipt source|समीक्षित रिकॉर्ड का स्रोत चुनें।|సమీక్షించిన రసీదు మూలాన్ని ఎంచుకోండి.
No suitable source passages. Add notes with readable lines.|उपयुक्त स्रोत अंश नहीं मिले। पठनीय नोट्स जोड़ें।|తగిన మూల భాగాలు లేవు. చదవగల నోట్స్ జోడించండి.
Enter a learning objective|सीखने का उद्देश्य लिखें।|అభ్యాస లక్ష్యాన్ని నమోదు చేయండి.
Write your response|अपना जवाब लिखें।|మీ సమాధానం రాయండి.
Review a grounded, non-uncertain assessment first|पहले स्रोत-आधारित निश्चित आकलन की समीक्षा करें।|ముందుగా మూలాధారిత నిర్ధారిత అంచనాను సమీక్షించండి.
Preference no longer exists|पसंद अब मौजूद नहीं है।|ప్రాధాన్యత ఇక లేదు.
Duration must be 1–720 minutes.|अवधि 1–720 मिनट होनी चाहिए।|వ్యవధి 1–720 నిమిషాలు కావాలి.
Choose category|श्रेणी चुनें।|వర్గాన్ని ఎంచుకోండి.
Limit must be positive|सीमा धनात्मक होनी चाहिए।|పరిమితి ధనాత్మకంగా ఉండాలి.
Enter valid description|मान्य विवरण लिखें।|చెల్లుబాటు అయ్యే వివరణ నమోదు చేయండి.
Amount must be positive|राशि धनात्मक होनी चाहिए।|మొత్తం ధనాత్మకంగా ఉండాలి.
Select distinct tasks|अलग-अलग कार्य चुनें।|వేర్వేరు చర్యలను ఎంచుకోండి.
Invalid share scope|अमान्य साझा करने का दायरा|చెల్లని షేర్ పరిధి
Unknown task|अज्ञात कार्य|తెలియని టాస్క్
Read transaction details first.|पहले लेन-देन का विवरण पढ़ें।|ముందుగా లావాదేవీ వివరాలు చదవండి.
Invalid transaction detail.|अमान्य लेन-देन विवरण।|చెల్లని లావాదేవీ వివరాలు.
Invalid transaction date.|अमान्य लेन-देन तारीख।|చెల్లని లావాదేవీ తేదీ.
Choose new expenses.|नए खर्च चुनें।|కొత్త ఖర్చులను ఎంచుకోండి.
Import changed or contains a possible duplicate. Review again.|आयात बदल गया या संभावित डुप्लिकेट है। फिर समीक्षा करें।|దిగుమతి మారింది లేదా నకిలీ ఉండవచ్చు. మళ్లీ సమీక్షించండి.
Invalid action contribution|अमान्य कार्य सुझाव|చెల్లని చర్య సూచన
Invalid suggested duration|अमान्य सुझाई गई अवधि|చెల్లని సూచించిన వ్యవధి
Invalid suggested deadline|अमान्य सुझाई गई समय सीमा|చెల్లని సూచించిన గడువు
Invalid source reference|अमान्य स्रोत संदर्भ|చెల్లని మూల సూచన
Invalid contribution receipt|अमान्य सुझाव रिकॉर्ड|చెల్లని సూచన రసీదు
Source was deleted or is not in this workspace|स्रोत हटा दिया गया या इस कार्यक्षेत्र में नहीं है।|మూలం తొలగించబడింది లేదా ఈ వర్క్‌స్పేస్‌లో లేదు.
Action inbox limit reached. Remove old dismissed entries first.|कार्य इनबॉक्स की सीमा पूरी हुई। पुराने खारिज सुझाव पहले हटाएँ।|చర్యల ఇన్‌బాక్స్ పరిమితి చేరింది. ముందుగా పాత విస్మరించిన సూచనలను తొలగించండి.
Suggestion is not pending|सुझाव लंबित नहीं है।|సూచన పెండింగ్‌లో లేదు.
Choose distinct pending suggestions|अलग-अलग लंबित सुझाव चुनें।|వేర్వేరు పెండింగ్ సూచనలు ఎంచుకోండి.
Suggestion is no longer pending|सुझाव अब लंबित नहीं है।|సూచన ఇక పెండింగ్‌లో లేదు.
Source was deleted|स्रोत हटा दिया गया।|మూలం తొలగించబడింది.
Recall card missing|पुनःस्मरण कार्ड नहीं मिला।|రీకాల్ కార్డ్ లేదు.
Enter a recipient alias and reminder text|प्राप्तकर्ता का नाम और अनुस्मारक लिखें।|గ్రహీత పేరు మరియు రిమైండర్ టెక్స్ట్ నమోదు చేయండి.
No category overage to review|समीक्षा के लिए कोई श्रेणी बजट से अधिक नहीं है।|సమీక్షించడానికి పరిమితి మించిన వర్గం లేదు.
Enter a transcript or goal|प्रतिलेख या लक्ष्य लिखें।|ట్రాన్స్‌క్రిప్ట్ లేదా లక్ష్యం నమోదు చేయండి.
Selected source is missing|चुना गया स्रोत नहीं मिला।|ఎంచుకున్న మూలం లేదు.
Transcript and selected source exceed 12,000 characters. Use a shorter excerpt.|प्रतिलेख और स्रोत 12,000 अक्षरों से अधिक हैं। छोटा अंश चुनें।|ట్రాన్స్‌క్రిప్ట్ మరియు మూలం 12,000 అక్షరాలు మించాయి. చిన్న భాగాన్ని ఎంచుకోండి.
Task evidence is not in the selected input|कार्य का प्रमाण चुने गए इनपुट में नहीं है।|టాస్క్ ఆధారం ఎంచుకున్న ఇన్‌పుట్‌లో లేదు.
Task evidence must be from the actual transcript or source, not a boundary or heading|कार्य प्रमाण वास्तविक प्रतिलेख या स्रोत से होना चाहिए, शीर्षक या सीमा से नहीं।|టాస్క్ ఆధారం నిజమైన ట్రాన్స్‌క్రిప్ట్ లేదా మూలం నుంచే రావాలి, శీర్షిక లేదా సరిహద్దు నుంచి కాదు.
Enter the desired outcome (up to 240 characters).|वांछित परिणाम लिखें (240 अक्षरों तक)।|కోరుకున్న ఫలితాన్ని నమోదు చేయండి (240 అక్షరాల వరకు).
Enter 1–25 prerequisites.|1–25 पूर्व-आवश्यकताएँ लिखें।|1–25 ముందస్తు అవసరాలు నమోదు చేయండి.
Invalid prerequisite|अमान्य पूर्व-आवश्यकता|చెల్లని ముందస్తు అవసరం
Invalid reviewed pages|अमान्य समीक्षित पृष्ठ|చెల్లని సమీక్షించిన పేజీలు
Reviewed pages exceed 50,000 characters|समीक्षित पृष्ठ 50,000 अक्षरों से अधिक हैं।|సమీక్షించిన పేజీలు 50,000 అక్షరాలు మించాయి.
Invalid reviewed page|अमान्य समीक्षित पृष्ठ|చెల్లని సమీక్షించిన పేజీ
Invalid layout evidence|अमान्य लेआउट प्रमाण|చెల్లని లేఅవుట్ ఆధారం
Invalid voice review bundle|अमान्य वॉइस समीक्षा बंडल|చెల్లని వాయిస్ సమీక్ష బండిల్
Unsupported review origin|असमर्थित समीक्षा स्रोत|మద్దతు లేని సమీక్ష మూలం
Unverified voice source|असत्यापित वॉइस स्रोत|ధృవీకరించని వాయిస్ మూలం
Invalid voice dependency|अमान्य वॉइस निर्भरता|చెల్లని వాయిస్ ఆధారం
Invalid Aariv share bundle|अमान्य Aariv साझा बंडल|చెల్లని Aariv షేర్ బండిల్
Invalid shared task|अमान्य साझा कार्य|చెల్లని పంచుకున్న టాస్క్
Invalid shared time|अमान्य साझा समय|చెల్లని పంచుకున్న సమయం
Invalid shared duration|अमान्य साझा अवधि|చెల్లని పంచుకున్న వ్యవధి
Invalid reminder clock|अमान्य अनुस्मारक समय|చెల్లని రిమైండర్ సమయం
Invalid reviewed translation|अमान्य समीक्षित अनुवाद|చెల్లని సమీక్షించిన అనువాదం
Remove an older saved draft first.|पहले कोई पुराना सहेजा मसौदा हटाएँ।|ముందుగా పాత సేవ్ చేసిన డ్రాఫ్ట్‌ను తొలగించండి.
Invalid remote source|अमान्य बाहरी स्रोत|చెల్లని బాహ్య మూలం
Import and approve the remote item before reconciling changes.|बदलाव मिलाने से पहले बाहरी वस्तु आयात और स्वीकृत करें।|మార్పులను సమన్వయించే ముందు బాహ్య అంశాన్ని దిగుమతి చేసి ఆమోదించండి.
Only unfinished, unlocked and non-active imported tasks can be changed.|केवल अधूरे, अनलॉक और निष्क्रिय आयातित कार्य बदल सकते हैं।|పూర్తికాని, అన్‌లాక్ చేసిన, ప్రస్తుతం క్రియాశీలం కాని దిగుమతి చర్యలనే మార్చవచ్చు.
Invalid remote duration|अमान्य बाहरी अवधि|చెల్లని బాహ్య వ్యవధి
Remote item already matches this task|बाहरी वस्तु पहले से इस कार्य से मेल खाती है।|బాహ్య అంశం ఇప్పటికే ఈ టాస్క్‌తో సరిపోతుంది.
Invalid managed transcript bundle|अमान्य प्रबंधित प्रतिलेख बंडल|చెల్లని నిర్వహిత ట్రాన్స్‌క్రిప్ట్ బండిల్
Invalid managed transcript entry|अमान्य प्रबंधित प्रतिलेख प्रविष्टि|చెల్లని నిర్వహిత ట్రాన్స్‌క్రిప్ట్ ఎంట్రీ
Managed transcript too long|प्रबंधित प्रतिलेख बहुत लंबा है।|నిర్వహిత ట్రాన్స్‌క్రిప్ట్ చాలా పెద్దది.
No user utterance in managed transcript|प्रबंधित प्रतिलेख में उपयोगकर्ता की बात नहीं है।|నిర్వహిత ట్రాన్స్‌క్రిప్ట్‌లో వినియోగదారు మాట లేదు.
Invalid segment number or preset speaker|अमान्य खंड संख्या या निर्धारित वक्ता|చెల్లని సెగ్మెంట్ సంఖ్య లేదా ప్రీసెట్ స్పీకర్
Invalid dialogue script|अमान्य संवाद स्क्रिप्ट|చెల్లని సంభాషణ స్క్రిప్ట్
Invalid or unsupported dialogue turn|अमान्य या असमर्थित संवाद चरण|చెల్లని లేదా మద్దతు లేని సంభాషణ దశ
Segment audio is not a valid WAV file|खंड ऑडियो मान्य WAV फ़ाइल नहीं है।|సెగ్మెంట్ ఆడియో చెల్లుబాటు అయ్యే WAV ఫైల్ కాదు.
Malformed WAV chunk|विकृत WAV खंड|తప్పుగా రూపొందిన WAV చంక్
Invalid WAV format|अमान्य WAV प्रारूप|చెల్లని WAV ఫార్మాట్
Invalid WAV samples|अमान्य WAV नमूने|చెల్లని WAV శాంపిళ్లు
Unsupported PCM audio format|असमर्थित PCM ऑडियो प्रारूप|మద్దతు లేని PCM ఆడియో ఫార్మాట్
Select one to four audio segments|एक से चार ऑडियो खंड चुनें।|ఒకటి నుంచి నాలుగు ఆడియో సెగ్మెంట్లు ఎంచుకోండి.
Segments do not share one audio format|खंडों का ऑडियो प्रारूप समान नहीं है।|సెగ్మెంట్ల ఆడియో ఫార్మాట్ ఒకేలా లేదు.`;
for(const line of validationRows.split('\n')){const [k,h,t]=line.split('|');if(k&&h&&t){hi[k]=h;te[k]=t;}}
const conversationRows=`Voice connection|आवाज़ कनेक्शन|వాయిస్ కనెక్షన్
Review your question|अपने प्रश्न की समीक्षा करें|మీ ప్రశ్నను సమీక్షించండి
Include up to two previous reviewed turns in this request.|इस अनुरोध में पिछली दो समीक्षित बातचीत शामिल करें।|ఈ అభ్యర్థనలో గత రెండు సమీక్షించిన సంభాషణలను చేర్చండి.
Keep reply without speech|बिना आवाज़ के उत्तर रखें|మాట్లాడకుండా ప్రత్యుత్తరాన్ని ఉంచండి
Discard voice turn|इस बातचीत को हटाएँ|ఈ సంభాషణను తొలగించండి
Reviewed conversation history|समीक्षित बातचीत का इतिहास|సమీక్షించిన సంభాషణ చరిత్ర
Question|प्रश्न|ప్రశ్న
Reply|उत्तर|ప్రత్యుత్తరం
Clear conversation history|बातचीत का इतिहास मिटाएँ|సంభాషణ చరిత్రను తొలగించండి
Conversation history stays in this browser until you leave Capture.|कैप्चर से बाहर जाने तक बातचीत का इतिहास इसी ब्राउज़र में रहता है।|క్యాప్చర్ నుంచి బయటకు వెళ్లే వరకు సంభాషణ చరిత్ర ఈ బ్రౌజర్‌లో ఉంటుంది.
Install the optional LiveKit browser SDK first.|पहले वैकल्पिक LiveKit ब्राउज़र SDK स्थापित करें।|ముందుగా ఐచ్ఛిక LiveKit బ్రౌజర్ SDKను ఇన్‌స్టాల్ చేయండి.
LiveKit browser SDK is unavailable.|LiveKit ब्राउज़र SDK उपलब्ध नहीं है।|LiveKit బ్రౌజర్ SDK అందుబాటులో లేదు.
LiveKit worker returned an invalid room.|LiveKit वर्कर ने अमान्य रूम भेजा।|LiveKit వర్కర్ చెల్లని రూమ్‌ను పంపింది.
Invalid realtime session.|अमान्य रीयलटाइम सत्र।|చెల్లని రియల్‌టైమ్ సెషన్.
Review the question before requesting coaching.|मार्गदर्शन माँगने से पहले प्रश्न की समीक्षा करें।|మార్గదర్శనం అడిగే ముందు ప్రశ్నను సమీక్షించండి.
Invalid conversation reply.|अमान्य बातचीत का उत्तर।|చెల్లని సంభాషణ ప్రత్యుత్తరం.
Explicit consent required for reviewed conversation history.|समीक्षित बातचीत के इतिहास के लिए स्पष्ट सहमति आवश्यक है।|సమీక్షించిన సంభాషణ చరిత్రకు స్పష్టమైన సమ్మతి అవసరం.
Invalid reviewed conversation history.|अमान्य समीक्षित बातचीत का इतिहास।|చెల్లని సమీక్షించిన సంభాషణ చరిత్ర.
Account storage is unavailable. Please sign in again or reload.|खाते का संग्रहण उपलब्ध नहीं है। दोबारा साइन इन करें या पृष्ठ फिर से खोलें।|ఖాతా నిల్వ అందుబాటులో లేదు. మళ్లీ సైన్ ఇన్ చేయండి లేదా పేజీని రీలోడ్ చేయండి.`;
for(const line of conversationRows.split('\n')){const [k,h,t]=line.split('|');if(k&&h&&t){hi[k]=h;te[k]=t;}}
export function localizedError(error,lang,fallback='The service is temporarily unavailable. Try again later.'){
 const detail=typeof error?.message==='string'?error.message:fallback,exact=localized(detail,lang);if(exact!==detail||lang==='en-IN')return exact;
 const labels={quota:'Request limit reached. Try later after checking usage.',rate_limit:'Request limit reached. Try later after checking usage.',authentication:'Your session ended. Sign in again.',live_disabled:'Live processing is disabled for this account.',consent_required:'Explicit processing consent required.',conflict:'Workspace changed or is busy. Export local changes and reload before saving.',timeout:'Processing did not finish in time. Review before retrying.',internal:'The service is temporarily unavailable. Try again later.',provider_error:'The service is temporarily unavailable. Try again later.'};
 Object.assign(labels,{busy:'Request already submitted, busy, or limited. No further call made.',configuration:'The integration needs configuration or authorization.',connector:'The integration needs configuration or authorization.',connector_auth:'The integration needs configuration or authorization.',dependency_missing:'The integration needs configuration or authorization.',connector_cleanup:'Operation may have completed; durable receipt unavailable. Do not retry.',connector_uncertain:'Operation may have completed; durable receipt unavailable. Do not retry.',uncertain:'Operation may have completed; durable receipt unavailable. Do not retry.',connector_response:'The provider response could not be validated. Review before retrying.',provider_schema:'The provider response could not be validated. Review before retrying.',storage_response:'The provider response could not be validated. Review before retrying.',connector_error:fallback,storage_unavailable:fallback,connector_timeout:'Processing did not finish in time. Review before retrying.',network_error:'Check your connection. No automatic retry.',rtc_unavailable:'Realtime connection unavailable; no automatic retry.',invalid_rtc:'Invalid audio-only WebRTC description.',forbidden:'This action is not available for your account.',family_share:'Review the input and try again.',invalid_input:'Review the input and try again.',invalid_json:'Review the input and try again.',invalid_state:'Review the input and try again.',invalid_request_id:'Review the input and try again.',invalid_media:'Check the selected file format and size.',too_large:'Check the selected file format and size.',content_type:'Check the selected file format and size.',local_capture:'Review the input and try again.',not_found:'The requested item was not found.',response_too_large:'The response is too large. Review before retrying.'});
 return Object.hasOwn(labels,error?.code)?localized(labels[error.code],lang)+' ('+error.code+')':detail;
}
// Only use on application-generated notices/review summaries, never on raw
// user documents, quotes, task titles or transcripts. Preserve unknown text.
export function localizedDisplay(value,lang){
 if(typeof value!=='string'||lang==='en-IN')return value;
 const exact=localized(value,lang);if(exact!==value)return exact;
 const number=n=>new Intl.NumberFormat(lang).format(Number(n));let m;
 if((m=value.match(/^Goal: (.+)$/s)))return localized('Goal:',lang)+' '+m[1];
 if((m=value.match(/^(\d+) matching source excerpts\.$/)))return number(m[1])+' '+localized('matching source excerpts.',lang);
 if((m=value.match(/^Keyword coverage (\d+(?:\.\d+)?)%\. Next review (\d{4}-\d{2}-\d{2})\.$/))){const date=new Date(m[2]);return localized('Keyword coverage',lang)+' '+number(m[1])+'%. '+localized('Next review',lang)+' '+(Number.isFinite(date.getTime())?new Intl.DateTimeFormat(lang,{dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(date):m[2])+'.';}
 if((m=value.match(/^Opt-in memory suggests (\d+) min for (.+)\. Review or edit before approval\.$/s)))return localized('Opt-in memory suggests',lang)+' '+number(m[1])+' '+localized('min',lang)+' '+localized('for',lang)+' '+m[2]+'. '+localized('Review or edit before approval.',lang);
 return value;
}
// Application shell and account controls added in the phone-first redesign.
Object.assign(hi,{'Back to Aariv':'Aariv पर वापस जाएँ','Close':'बंद करें','Sign in':'साइन इन करें','Sign out':'साइन आउट करें','Low':'कम','Normal':'सामान्य','High':'उच्च','Show password':'पासवर्ड दिखाएँ','Hide password':'पासवर्ड छिपाएँ','Your day, in your own words.':'आपका दिन, आपके अपने शब्दों में।'});
Object.assign(te,{'Back to Aariv':'Aariv కి తిరిగి వెళ్లండి','Close':'మూసివేయండి','Sign in':'సైన్ ఇన్ చేయండి','Sign out':'సైన్ అవుట్ చేయండి','Low':'తక్కువ','Normal':'సాధారణ','High':'ఎక్కువ','Show password':'పాస్‌వర్డ్ చూపించండి','Hide password':'పాస్‌వర్డ్ దాచండి','Your day, in your own words.':'మీ రోజు, మీ మాటల్లో.'});
Object.assign(hi,{'Main navigation':'मुख्य नेविगेशन','Original source':'मूल स्रोत'});
Object.assign(te,{'Main navigation':'ప్రధాన నావిగేషన్','Original source':'అసలు మూలం'});
for(const [k,h,t] of [
 ['Review translated text','अनूदित पाठ की समीक्षा करें','అనువదించిన పాఠాన్ని సమీక్షించండి'],
 ['Compare the original and translation before downloading or adding a follow-up.','डाउनलोड या फ़ॉलो-अप जोड़ने से पहले मूल और अनुवाद की तुलना करें।','డౌన్‌లోడ్ చేయడానికి లేదా తదుపరి చర్య జోడించడానికి ముందు అసలు పాఠం మరియు అనువాదాన్ని పోల్చండి.'],
 ['Suggest translation follow-up','अनुवाद की अनुवर्ती कार्रवाई सुझाएँ','అనువాద తదుపరి చర్యను సూచించండి'],
 ['Enter reviewed translated text up to 5,000 characters.','5,000 अक्षरों तक का समीक्षित अनुवाद दर्ज करें।','5,000 అక్షరాల వరకు సమీక్షించిన అనువాదాన్ని నమోదు చేయండి.'],
 ['Translation source changed. Review the original again.','अनुवाद का स्रोत बदल गया। मूल की फिर से समीक्षा करें।','అనువాద మూలం మారింది. అసలు పాఠాన్ని మళ్లీ సమీక్షించండి.'],
 ['Add a source-linked translation follow-up to your review inbox?','स्रोत से जुड़ी अनुवाद कार्रवाई समीक्षा इनबॉक्स में जोड़ें?','మూలానికి సంబంధించిన అనువాద తదుపరి చర్యను మీ సమీక్ష ఇన్‌బాక్స్‌కు జోడించాలా?'],
 ['Scheduled','निर्धारित','షెడ్యూల్ చేయబడింది'],
 ['Reference answer','संदर्भ उत्तर','సూచన సమాధానం'],
 ['Reviewed response','समीक्षित उत्तर','సమీక్షించిన సమాధానం'],
 ['Practice already exists for this source and objective.','इस स्रोत और उद्देश्य के लिए अभ्यास पहले से है।','ఈ మూలం మరియు లక్ష్యం కోసం అభ్యాసం ఇప్పటికే ఉంది.'],
 ['Invalid focus time','अमान्य फ़ोकस समय','చెల్లని ఫోకస్ సమయం'],
 ['Recall card limit reached.','स्मरण कार्ड की सीमा पूरी हो गई।','జ్ఞాపకశక్తి కార్డుల పరిమితి చేరింది.'],
 ['Choose a short audio recording','छोटी ऑडियो रिकॉर्डिंग चुनें','చిన్న ఆడియో రికార్డింగ్ ఎంచుకోండి'],
 ['Choose a WAV, MP3, M4A, Ogg or WebM audio clip up to 2 MB.','2 MB तक की WAV, MP3, M4A, Ogg या WebM ऑडियो क्लिप चुनें।','2 MB వరకు WAV, MP3, M4A, Ogg లేదా WebM ఆడియో క్లిప్ ఎంచుకోండి.'],
 ['Audio decoding is not supported by this browser. Use WAV in a supported browser or type instead.','यह ब्राउज़र ऑडियो डिकोड नहीं कर सकता। समर्थित ब्राउज़र में WAV चुनें या टाइप करें।','ఈ బ్రౌజర్ ఆడియోను డీకోడ్ చేయదు. మద్దతు ఉన్న బ్రౌజర్‌లో WAV ఎంచుకోండి లేదా టైప్ చేయండి.'],
 ['This audio format could not be decoded by your browser. Choose a WAV clip or type instead.','इस ब्राउज़र में यह ऑडियो फ़ॉर्मेट नहीं खुल सका। WAV क्लिप चुनें या टाइप करें।','ఈ ఆడియో ఫార్మాట్‌ను బ్రౌజర్ డీకోడ్ చేయలేకపోయింది. WAV క్లిప్ ఎంచుకోండి లేదా టైప్ చేయండి.']
]){hi[k]=h;te[k]=t;}

for(const [k,h,t] of [["Workspace changed; reject this draft and start a new review.","कार्यस्थान बदल गया है। इस मसौदे को अस्वीकार करके नई समीक्षा शुरू करें।","కార్యస్థలం మారింది. ఈ ముసాయిదాను తిరస్కరించి కొత్త సమీక్ష ప్రారంభించండి."],["Pause current focus before changing the plan.","योजना बदलने से पहले वर्तमान फ़ोकस रोकें।","ప్రణాళిక మార్చే ముందు ప్రస్తుత ఫోకస్‌ను పాజ్ చేయండి."],["Enter 1-25 clearly separated actions.","1 से 25 अलग-अलग कार्य दर्ज करें।","1 నుంచి 25 వరకు విడివిడిగా చర్యలను నమోదు చేయండి."],["Expense changed. Review again before confirming.","खर्च बदल गया है। पुष्टि से पहले फिर समीक्षा करें।","ఖర్చు మారింది. నిర్ధారించే ముందు మళ్లీ సమీక్షించండి."],["Weekly expense summary","साप्ताहिक खर्च सारांश","వారపు ఖర్చుల సారాంశం"],["Listen to summary","सारांश सुनें","సారాంశం వినండి"],["Only confirmed expenses for the last seven days (IST). No account details are sent for narration.","केवल पिछले सात दिनों (IST) के पुष्ट खर्च। सुनाने के लिए खाते का विवरण नहीं भेजा जाता।","గత ఏడు రోజుల (IST) నిర్ధారిత ఖర్చులు మాత్రమే. ఆడియో కోసం ఖాతా వివరాలు పంపబడవు."],["Approve sending only this expense summary to Sarvam.","केवल यह खर्च सारांश Sarvam को भेजने की अनुमति दें।","ఈ ఖర్చుల సారాంశాన్ని మాత్రమే Sarvam కు పంపడానికి అనుమతించండి."],["Review the updated summary before listening.","सुनने से पहले बदले हुए सारांश की समीक्षा करें।","వినే ముందు నవీకరించిన సారాంశాన్ని సమీక్షించండి."],["Relative dates use today in India (IST).","सापेक्ष तारीखें आज की भारतीय तारीख (IST) पर आधारित हैं।","సాపేక్ష తేదీలు నేటి భారత తేదీ (IST) ఆధారంగా ఉంటాయి."]]){hi[k]=h;te[k]=t;}

for(const [k,h,t] of [["Share a reviewed knowledge summary","समीक्षित ज्ञान सारांश साझा करें","సమీక్షించిన జ్ఞాన సారాంశాన్ని పంచుకోండి"],["Write or paste a reviewed summary in the chosen language. Remove private details. This creates a local file only.","चुनी हुई भाषा में समीक्षित सारांश लिखें या चिपकाएँ। निजी जानकारी हटाएँ। केवल स्थानीय फ़ाइल बनेगी।","ఎంచుకున్న భాషలో సమీక్షించిన సారాంశాన్ని రాయండి లేదా అతికించండి. వ్యక్తిగత వివరాలను తొలగించండి. స్థానిక ఫైల్ మాత్రమే సృష్టించబడుతుంది."],["Destination label","गंतव्य का नाम","గమ్యస్థానం పేరు"],["Source attribution (redact if necessary)","स्रोत का श्रेय (ज़रूरत हो तो निजी जानकारी हटाएँ)","మూలానికి క్రెడిట్ (అవసరమైతే వ్యక్తిగత వివరాలను తొలగించండి)"],["Reviewed summary","समीक्षित सारांश","సమీక్షించిన సారాంశం"],["I have permission to share this summary and have removed private details.","मुझे यह सारांश साझा करने की अनुमति है और मैंने निजी जानकारी हटा दी है।","ఈ సారాంశాన్ని పంచుకునే అనుమతి ఉంది. వ్యక్తిగత వివరాలను తొలగించాను."],["Preview summary export","सारांश निर्यात का पूर्वावलोकन","సారాంశ ఎగుమతి ముందస్తు వీక్షణ"],["Export reviewed summary","समीक्षित सारांश निर्यात करें","సమీక్షించిన సారాంశాన్ని ఎగుమతి చేయండి"],["Export the reviewed summary locally? No message is sent.","समीक्षित सारांश स्थानीय फ़ाइल में निर्यात करें? कोई संदेश नहीं भेजा जाएगा।","సమీక్షించిన సారాంశాన్ని స్థానికంగా ఎగుమతి చేయాలా? సందేశం పంపబడదు."],["Confirm you have permission to share this summary.","पुष्टि करें कि आपको यह सारांश साझा करने की अनुमति है।","ఈ సారాంశాన్ని పంచుకోవడానికి మీకు అనుమతి ఉందని నిర్ధారించండి."],["Enter a reviewed summary up to 1,200 characters.","1,200 वर्णों तक का समीक्षित सारांश दर्ज करें।","1,200 అక్షరాల వరకు సమీక్షించిన సారాంశాన్ని నమోదు చేయండి."],["Enter the source attribution.","स्रोत का श्रेय दर्ज करें।","మూలానికి క్రెడిట్ నమోదు చేయండి."],["Enter a destination label.","गंतव्य का नाम दर्ज करें।","గమ్యస్థానం పేరును నమోదు చేయండి."],["Choose a supported language.","समर्थित भाषा चुनें।","మద్దతు ఉన్న భాషను ఎంచుకోండి."]]){hi[k]=h;te[k]=t;}

for(const[k,h,t]of [["Aariv reminder","Aariv रिमाइंडर","Aariv గుర్తు"],["Open Aariv to review actions and recall reminders.","कार्यों और पुनरावृत्ति रिमाइंडर की समीक्षा के लिए Aariv खोलें।","చర్యలు మరియు పునశ్చరణ గుర్తులను సమీక్షించడానికి Aariv తెరవండి."],["Optional device notifications while Aariv is open. Titles and personal details stay inside the workspace.","Aariv खुला होने पर वैकल्पिक डिवाइस सूचनाएँ। शीर्षक और निजी जानकारी कार्यस्थान में ही रहते हैं।","Aariv తెరిచి ఉన్నప్పుడు ఐచ్ఛిక పరికర నోటిఫికేషన్లు. శీర్షికలు, వ్యక్తిగత వివరాలు కార్యస్థలంలోనే ఉంటాయి."],["Turn off device reminders","डिवाइस रिमाइंडर बंद करें","పరికర గుర్తులను ఆపండి"],["Enable device reminders","डिवाइस रिमाइंडर चालू करें","పరికర గుర్తులను ప్రారంభించండి"],["Device reminders turned off.","डिवाइस रिमाइंडर बंद हैं।","పరికర గుర్తులు ఆపబడ్డాయి."],["Browser notifications are unavailable. In-app reminders still work.","ब्राउज़र सूचनाएँ उपलब्ध नहीं हैं। ऐप के अंदर रिमाइंडर काम करते हैं।","బ్రౌజర్ నోటిఫికేషన్లు అందుబాటులో లేవు. యాప్‌లోని గుర్తులు పనిచేస్తాయి."],["Notification permission not granted. In-app reminders still work.","सूचना की अनुमति नहीं मिली। ऐप के अंदर रिमाइंडर काम करते हैं।","నోటిఫికేషన్ అనుమతి లేదు. యాప్‌లోని గుర్తులు పనిచేస్తాయి."],["Device reminders enabled while Aariv is open.","Aariv खुला रहने तक डिवाइस रिमाइंडर चालू हैं।","Aariv తెరిచి ఉన్నప్పుడు పరికర గుర్తులు ప్రారంభించబడ్డాయి."]]){hi[k]=h;te[k]=t;}
