# -*- coding: utf-8 -*-
import json, io

# ---------------- reading ----------------
reading = {"steps": []}

reading["steps"].append({
 "id": "r1", "n": 1, "title": "كلمات من ثلاثة حروف", "sub": "CVC — اقرأ الكلمة كاملة",
 "intro": "اقرأ كل كلمة بالدمج: صوت + صوت + صوت. اضغط السماع ثم أعد القراءة بصوت عالٍ.",
 "items": [
  {"en": "cat", "ar": "قِطّة"}, {"en": "dog", "ar": "كَلب"}, {"en": "sun", "ar": "شَمس"},
  {"en": "map", "ar": "خريطة"}, {"en": "bed", "ar": "سَرير"}, {"en": "pig", "ar": "خِنزير"},
  {"en": "cup", "ar": "كوب"}, {"en": "hot", "ar": "حار"}, {"en": "big", "ar": "كَبير"},
  {"en": "red", "ar": "أحمر"}, {"en": "run", "ar": "يَجري"}, {"en": "hat", "ar": "قُبّعة"}
 ]})

reading["steps"].append({
 "id": "r2", "n": 2, "title": "عبارات قصيرة", "sub": "كلمتان أو ثلاث معًا",
 "intro": "الآن صِل الكلمات: صفة + اسم، أو اسم + مكان. لا تتوقف بين الكلمات.",
 "items": [
  {"en": "a red cat", "ar": "قطة حمراء"}, {"en": "my big dog", "ar": "كلبي الكبير"},
  {"en": "a hot cup", "ar": "كوب ساخن"}, {"en": "a small bed", "ar": "سرير صغير"},
  {"en": "my red bag", "ar": "حقيبتي الحمراء"}, {"en": "six eggs", "ar": "ست بيضات"},
  {"en": "a green tree", "ar": "شجرة خضراء"}, {"en": "the sun is hot", "ar": "الشمس حارة"}
 ]})

reading["steps"].append({
 "id": "r3", "n": 3, "title": "جمل كاملة", "sub": "معنى كامل في كل جملة",
 "intro": "جمل قصيرة من كلمات تعرفها. اقرأ، ثم اسمع للتأكد، ثم اقرأ مرة أخرى.",
 "items": [
  {"en": "The cat is on the bed.", "ar": "القطة على السرير."},
  {"en": "My dog is big and brown.", "ar": "كلبي كبير وبني."},
  {"en": "I have six eggs.", "ar": "عندي ست بيضات."},
  {"en": "The sun is hot today.", "ar": "الشمس حارة اليوم."},
  {"en": "She has a red bag.", "ar": "عندها حقيبة حمراء."},
  {"en": "We sit in the classroom.", "ar": "نجلس في الفصل."}
 ]})

reading["steps"].append({
 "id": "r4", "n": 4, "title": "قصة قصيرة", "sub": "نص متصل لأول مرة",
 "intro": "هذه أول قصة تقرأها كاملة. اقرأ جملة جملة، واسمع كل جملة، ثم أجب عن الأسئلة.",
 "story": {
  "title": "Sara's Day",
  "titleAr": "يوم سارة",
  "lines": [
   {"en": "Sara is a student.", "ar": "سارة طالبة."},
   {"en": "She lives in a small house.", "ar": "تعيش في منزل صغير."},
   {"en": "Every morning she eats bread and drinks milk.", "ar": "كل صباح تأكل الخبز وتشرب الحليب."},
   {"en": "She goes to school by bus.", "ar": "تذهب إلى المدرسة بالأتوبيس."},
   {"en": "Her teacher is very kind.", "ar": "معلمتها طيبة جدًا."},
   {"en": "After school, she plays with her friend.", "ar": "بعد المدرسة تلعب مع صديقتها."},
   {"en": "In the evening she reads a book.", "ar": "في المساء تقرأ كتابًا."},
   {"en": "She is happy.", "ar": "هي سعيدة."}
  ],
  "quiz": [
   {"q": "أين تعيش سارة؟", "opts": ["في منزل صغير", "في فندق", "في المدرسة", "في المطار"], "a": 0,
    "why": "الجملة الثانية تقول: She lives in a small house."},
   {"q": "كيف تذهب سارة إلى المدرسة؟", "opts": ["بالأتوبيس", "بالقطار", "بالدراجة", "مشيًا"], "a": 0,
    "why": "الجملة تقول: She goes to school by bus."},
   {"q": "ماذا تشرب سارة في الصباح؟", "opts": ["الحليب", "الشاي", "القهوة", "الماء"], "a": 0,
    "why": "الجملة تقول: she eats bread and drinks milk."},
   {"q": "ماذا تفعل سارة في المساء؟", "opts": ["تقرأ كتابًا", "تلعب كرة القدم", "تعمل في مكتب", "تسافر"], "a": 0,
    "why": "الجملة الأخيرة قبل النهاية: In the evening she reads a book."}
  ]
 }
})

io.open('assets/data/reading.json','w',encoding='utf-8').write(json.dumps(reading, ensure_ascii=False, indent=1))

# ---------------- dialogues ----------------
dialogues = {"items": [
 {"id":"d1","n":1,"title":"التعارف","titleEn":"Greetings",
  "intro":"أول محادثة في أي يوم: تحية وسؤال عن الحال. جرّب تمثيل الدورين.",
  "lines":[
   {"spk":"A","en":"Hello! I am Sara.","ar":"مرحبًا! أنا سارة."},
   {"spk":"B","en":"Hi, Sara! I am Omar. How are you?","ar":"أهلًا يا سارة! أنا عمر. كيف حالك؟"},
   {"spk":"A","en":"I am fine, thank you. And you?","ar":"أنا بخير، شكرًا لك. وأنت؟"},
   {"spk":"B","en":"I am fine too. Nice to meet you.","ar":"أنا بخير أيضًا. سعيد بلقائك."},
   {"spk":"A","en":"Nice to meet you too. Goodbye!","ar":"وأنا سعيد بلقائك. إلى اللقاء!"},
   {"spk":"B","en":"Goodbye!","ar":"إلى اللقاء!"}
  ],
  "quiz":[
   {"q":"من الذي يبدأ التحية؟","opts":["سارة","عمر","المعلم","لا أحد"],"a":0,"why":"السطر الأول لسارة: Hello! I am Sara."},
   {"q":"ماذا يعني «Nice to meet you»؟","opts":["سعيد بلقائك","إلى اللقاء","كيف حالك","شكرًا لك"],"a":0,"why":"تُقال عند أول لقاء بمعنى سعيد بمعرفتك."},
   {"q":"كيف ردّت سارة على «How are you»؟","opts":["I am fine, thank you.","Goodbye!","My name is Sara.","I am from Egypt."],"a":0,"why":"ردّت: I am fine, thank you. And you?"}
  ]},
 {"id":"d2","n":2,"title":"تقديم النفس","titleEn":"Introducing yourself",
  "intro":"الاسم، البلد، والعمر: ثلاث معلومات تكفي لأول تعارف.",
  "lines":[
   {"spk":"A","en":"What is your name?","ar":"ما اسمك؟"},
   {"spk":"B","en":"My name is Lina. What is your name?","ar":"اسمي لينا. ما اسمك؟"},
   {"spk":"A","en":"My name is Adam. Where are you from?","ar":"اسمي آدم. من أين أنت؟"},
   {"spk":"B","en":"I am from Egypt. And you?","ar":"أنا من مصر. وأنت؟"},
   {"spk":"A","en":"I am from Poland. How old are you?","ar":"أنا من بولندا. كم عمرك؟"},
   {"spk":"B","en":"I am ten years old.","ar":"عمري عشر سنوات."}
  ],
  "quiz":[
   {"q":"من أين لينا؟","opts":["مصر","بولندا","سوريا","المغرب"],"a":0,"why":"قالت: I am from Egypt."},
   {"q":"كم عمر لينا؟","opts":["عشر سنوات","ست سنوات","تسع سنوات","خمس سنوات"],"a":0,"why":"قالت: I am ten years old."},
   {"q":"كيف نسأل عن الاسم؟","opts":["What is your name?","How old are you?","Where are you from?","How are you?"],"a":0,"why":"What is your name? تعني ما اسمك."}
  ]}
]}
io.open('assets/data/dialogues.json','w',encoding='utf-8').write(json.dumps(dialogues, ensure_ascii=False, indent=1))

# ---------------- final exam ----------------
def q(qid, typ, text, opts, a, why, audio=None):
    d = {"id": qid, "type": typ, "q": text, "opts": opts, "a": a, "why": why}
    if audio: d["audio"] = audio
    return d

exam = {"id":"exam-pre-a1","title":"الامتحان النهائي — Pre-A1","pass":70,"minutes":25,
 "intro":"30 سؤالًا في الحروف والأصوات والمفردات والقراءة. تحتاج 70% للنجاح. كل سؤال له شرح بعد التصحيح.",
 "questions":[
  q("e1","mcq","أي حرف كبير يقابله الشكل الصغير «b»؟",["B","D","P","R"],0,"الحرف الصغير b يقابله الكبير B. أما d فتقابلها D."),
  q("e2","mcq","أي كلمة تبدأ بالحرف M؟",["milk","nose","sun","egg"],0,"milk تبدأ بـM. nose بـN، sun بـS، egg بـE."),
  q("e3","mcq","ما اسم الحرف W بالإنجليزية؟",["double you /ˈdʌbəl juː/","why /waɪ/","vee /viː/","you /juː/"],0,"اسم W هو «دَبَل يو». وwhy هو اسم الحرف Y."),
  q("e4","mcq","أي حرف يأتي بعد F في الأبجدية؟",["G","H","E","D"],0,"الترتيب: E, F, G, H. فبعد F يأتي G."),
  q("e5","listen","استمع، ثم اختر الكلمة التي سمعتها.",["sun","son","run","fun"],0,"الكلمة المسموعة هي sun «شمس»، وتبدأ بصوت /s/.","sun"),
  q("e6","listen","استمع، ثم اختر أول حرف في الكلمة المسموعة.",["b","p","d","t"],0,"الكلمة المسموعة book تبدأ بصوت /b/.","book"),
  q("e7","mcq","ما صوت الحرف a في كلمة cat؟",["/æ/","/eɪ/","/ɑː/","/aɪ/"],0,"في الكلمة القصيرة cat تُنطق a قصيرة /æ/. أما /eɪ/ فهو اسم الحرف."),
  q("e8","mcq","أي كلمة فيها حركة طويلة /aɪ/؟",["kite","kit","cat","cup"],0,"kite فيها i طويلة /aɪ/ بسبب الـe الصامتة، وkit فيها /ɪ/ قصيرة."),
  q("e9","mcq","أي كلمة فيها digraph «sh»؟",["ship","sun","sit","sock"],0,"ship تبدأ بـsh التي تُنطق صوتًا واحدًا /ʃ/."),
  q("e10","mcq","أي حرف لا يُنطق في كلمة knife؟",["k","n","i","f"],0,"في kn تُنطق n فقط، والـk صامتة."),
  q("e11","mcq","ما صوت «oo» في كلمة book؟",["/ʊ/ قصيرة","/uː/ طويلة","/oʊ/","/ʌ/"],0,"book وlook فيهما /ʊ/ قصيرة، أما food وmoon ففيهما /uː/."),
  q("e12","mcq","أي كلمة فيها الصوت /aʊ/؟",["house","horse","hose","his"],0,"ou في house تُنطق /aʊ/ «آو»."),
  q("e13","mcq","ما معنى كلمة water؟",["ماء","خبز","حليب","شاي"],0,"water = ماء."),
  q("e14","mcq","ما معنى كلمة teacher؟",["معلم","طالب","طبيب","مدير"],0,"teacher = معلم. والطالب student."),
  q("e15","mcq","كيف نقول «أخت» بالإنجليزية؟",["sister","brother","mother","daughter"],0,"sister = أخت، وbrother = أخ."),
  q("e16","mcq","أي كلمة تعني «غالي»؟",["expensive","cheap","big","hot"],0,"expensive = غالي، وعكسها cheap = رخيص."),
  q("e17","mcq","ما عكس كلمة happy؟",["sad","tired","hungry","angry"],0,"happy = سعيد، وعكسها sad = حزين."),
  q("e18","mcq","أي يوم يأتي بعد Monday؟",["Tuesday","Sunday","Friday","Wednesday"],0,"الترتيب: Monday ثم Tuesday ثم Wednesday."),
  q("e19","mcq","أكمل: I ___ water every day.",["drink","eat","read","sleep"],0,"نقول drink water أي «أشرب ماء». وeat للأكل."),
  q("e20","mcq","ما معنى كلمة airport؟",["مطار","فندق","تذكرة","حقيبة"],0,"airport = مطار، وhotel = فندق."),
  q("e21","mcq","أي كلمة من الألوان؟",["yellow","window","yesterday","yes"],0,"yellow = أصفر، وهو لون."),
  q("e22","mcq","أكمل: My mother is in the ___.",["kitchen","bed","key","window"],0,"kitchen = المطبخ، وهي المكان المناسب للجملة."),
  q("e23","mcq","اقرأ: «Sara is a student. She lives in a small house.» أين تعيش سارة؟",["في منزل صغير","في فندق","في المدرسة","في المطار"],0,"الجملة تقول: She lives in a small house."),
  q("e24","mcq","في النص نفسه: كيف تذهب سارة إلى المدرسة؟",["بالأتوبيس","بالقطار","بالدراجة","مشيًا"],0,"She goes to school by bus."),
  q("e25","mcq","في النص نفسه: ماذا تشرب سارة صباحًا؟",["الحليب","الشاي","القهوة","الماء"],0,"she eats bread and drinks milk."),
  q("e26","tf","جملة «The cat is on the bed» تعني: القطة على السرير.",["صح","خطأ"],0,"الترجمة صحيحة: cat = قطة، on = على، bed = سرير."),
  q("e27","tf","الـe في نهاية كلمة home تُنطق بوضوح.",["صح","خطأ"],1,"الـe في home صامتة، لكنها تُطيل الحركة قبلها."),
  q("e28","tf","الحرف C في كلمة city يُنطق /k/.",["صح","خطأ"],1,"C قبل i تُنطق /s/: city = «سيتي»."),
  q("e29","tf","«Thank you» تعني «من فضلك».",["صح","خطأ"],1,"Thank you = شكرًا لك، أما من فضلك فهي please."),
  q("e30","tf","كلمة dog فيها حركة قصيرة /ɒ/.",["صح","خطأ"],0,"dog فيها o قصيرة /ɒ/ (أو /ɑː/ في الأمريكية).")
 ]}
io.open('assets/data/exams.json','w',encoding='utf-8').write(json.dumps({"exams":[exam]}, ensure_ascii=False, indent=1))

# ---------------- levels ----------------
levels = {"roadmap":[
 {"code":"Pre-A1","id":"pre-a1","title":"مرحلة الصفر","sub":"الحروف والأصوات والبداية","status":"open","note":"متاحة الآن بالكامل"},
 {"code":"A1","id":"a1","title":"المبتدئ","sub":"الحياة اليومية والتعريف بالنفس","status":"next","note":"تبدأ بعد اعتماد Pre-A1"},
 {"code":"A2","id":"a2","title":"ما قبل المتوسط","sub":"الماضي والمستقبل والحوارات","status":"planned","note":"في الخطة"},
 {"code":"B1","id":"b1","title":"المتوسط","sub":"التعبير عن الرأي والنصوص الطويلة","status":"planned","note":"في الخطة"},
 {"code":"B2","id":"b2","title":"فوق المتوسط","sub":"الطلاقة والقواعد المركّبة","status":"planned","note":"في الخطة"},
 {"code":"C1","id":"c1","title":"المتقدم","sub":"اللغة الأكاديمية والمهنية","status":"planned","note":"في الخطة"}
],
 "units":[
  {"id":"u1","title":"كيف تدرس على الموقع","sub":"خريطة الطريق وأدوات الدراسة","icon":"info","lessons":[{"id":"intro","title":"ابدأ من هنا","type":"intro"}]},
  {"id":"u2","title":"الأبجدية: الحروف الـ26","sub":"شكل الحرف واسمه وصوته وكلماته","icon":"grid","lessons":[{"id":"letter-a","title":"حرف A","type":"letter","ref":"a"}]},
  {"id":"u3","title":"اسم الحرف وصوته","sub":"الفرق الذي يغيّر كل شيء","icon":"book","lessons":[{"id":"phonics-p1","title":"اسم الحرف ≠ صوته","type":"phonics","ref":"p1"}]},
  {"id":"u4","title":"الحركات القصيرة","sub":"a · e · i · o · u","icon":"book","lessons":[{"id":"phonics-p2","title":"Short vowels","type":"phonics","ref":"p2"}]},
  {"id":"u5","title":"الحركات الطويلة","sub":"Magic e وفرق الحركات","icon":"book","lessons":[{"id":"phonics-p3","title":"Long vowels","type":"phonics","ref":"p3"}]},
  {"id":"u6","title":"الأصوات الساكنة","sub":"C وG وS وX وغيرها","icon":"book","lessons":[{"id":"phonics-p4","title":"Consonants","type":"phonics","ref":"p4"}]},
  {"id":"u7","title":"الدمج وكلمات CVC","sub":"أول كلمة تقرأها بنفسك","icon":"book","lessons":[{"id":"phonics-p5","title":"Blending & CVC","type":"phonics","ref":"p5"}]},
  {"id":"u8","title":"Digraphs","sub":"حرفان، صوت واحد","icon":"book","lessons":[{"id":"phonics-p6","title":"sh ch th wh ph","type":"phonics","ref":"p6"}]},
  {"id":"u9","title":"Diphthongs","sub":"حركتان في صوت واحد","icon":"book","lessons":[{"id":"phonics-p7","title":"ai oi ou ow","type":"phonics","ref":"p7"}]},
  {"id":"u10","title":"الحروف الصامتة","sub":"حروف تُكتب ولا تُنطق","icon":"book","lessons":[{"id":"phonics-p8","title":"Silent letters","type":"phonics","ref":"p8"}]},
  {"id":"u11","title":"القراءة الأولى","sub":"من الكلمة إلى القصة","icon":"cards","lessons":[{"id":"reading","title":"اقرأ معي خطوة بخطوة","type":"reading"}]},
  {"id":"u12","title":"المفردات الأساسية","sub":"القاموس الموضوعي بالصوت","icon":"cards","lessons":[{"id":"vocab","title":"الكلمات الأساسية","type":"vocab"}]},
  {"id":"u13","title":"المحادثات","sub":"تعارف وتقديم النفس","icon":"mic","lessons":[{"id":"dialogues","title":"محادثتان بالصوت","type":"dialogues"}]},
  {"id":"u14","title":"الامتحان النهائي","sub":"30 سؤالًا وشرح لكل خطأ","icon":"medal","lessons":[{"id":"exam-pre-a1","title":"الامتحان النهائي Pre-A1","type":"exam","ref":"exam-pre-a1"}]}
]}
io.open('assets/data/levels.json','w',encoding='utf-8').write(json.dumps(levels, ensure_ascii=False, indent=1))

print("reading steps", len(reading["steps"]), "dialogues", len(dialogues["items"]), "exam qs", len(exam["questions"]), "units", len(levels["units"]))
