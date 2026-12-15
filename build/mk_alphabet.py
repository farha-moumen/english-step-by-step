# -*- coding: utf-8 -*-
import json, io

L = []
def add(**kw): L.append(kw)

add(id="a", up="A", low="a", name="A", say="ay", nameAr="إيْه", ipa="/eɪ/",
    sound="/æ/", soundAr="أَ قصيرة مفتوحة (بين الفتحة والكسرة)",
    rule="صوت الحرف A في أغلب الكلمات القصيرة هو /æ/ كما في cat، واسمه إيْه.",
    words=[{"en":"apple","ar":"تُفّاحة","emoji":"🍎"},{"en":"ant","ar":"نملة","emoji":"🐜"},{"en":"arm","ar":"ذِراع","emoji":"💪"}],
    write="خطّان مائلان يلتقيان في القمّة، ثم خطّ أفقي يربطهما في الوسط.")
add(id="b", up="B", low="b", name="B", say="bee", nameAr="بي", ipa="/biː/",
    sound="/b/", soundAr="ب",
    rule="صوت B واحد دائمًا: /b/، مثل بداية كلمة ball.",
    words=[{"en":"ball","ar":"كُرة","emoji":"⚽"},{"en":"book","ar":"كِتاب","emoji":"📖"},{"en":"banana","ar":"موزة","emoji":"🍌"}],
    write="خطّ عمودي مستقيم، ثم قوسان على يمينه: العلوي أصغر من السفلي.")
add(id="c", up="C", low="c", name="C", say="see", nameAr="سي", ipa="/siː/",
    sound="/k/ و /s/", soundAr="ك، وأحيانًا س",
    rule="C تُنطق /k/ قبل a, o, u (cat, cup)، وتُنطق /s/ قبل e, i, y (city, ice).",
    words=[{"en":"cat","ar":"قِطّة","emoji":"🐈"},{"en":"car","ar":"سيّارة","emoji":"🚗"},{"en":"cup","ar":"كوب","emoji":"🥤"}],
    write="قوس واحد كبير مفتوح لليمين: ابدأ من أعلى اليمين، اتجه يسارًا ثم انزل ثم عُد يمينًا.")
add(id="d", up="D", low="d", name="D", say="dee", nameAr="دي", ipa="/diː/",
    sound="/d/", soundAr="د",
    rule="صوت D واحد: /d/، مثل dog.",
    words=[{"en":"dog","ar":"كَلب","emoji":"🐕"},{"en":"door","ar":"باب","emoji":"🚪"},{"en":"doll","ar":"دُمْية","emoji":"🧸"}],
    write="خطّ عمودي، ثم قوس كبير يبدأ من أعلى الخط وينتهي في أسفله.")
add(id="e", up="E", low="e", name="E", say="ee", nameAr="إي", ipa="/iː/",
    sound="/e/ و /iː/", soundAr="إ قصيرة، وأحيانًا إي طويلة",
    rule="في الكلمات القصيرة E تُنطق /e/ كما في bed، وفي كلمات مثل he تُنطق /iː/.",
    words=[{"en":"egg","ar":"بَيضة","emoji":"🥚"},{"en":"elephant","ar":"فيل","emoji":"🐘"},{"en":"ear","ar":"أُذُن","emoji":"👂"}],
    write="خطّ عمودي، ثم ثلاثة خطوط أفقية: أعلى، ووسط أقصر، وأسفل.")
add(id="f", up="F", low="f", name="F", say="eff", nameAr="إف", ipa="/ef/",
    sound="/f/", soundAr="ف",
    rule="صوت F واحد: /f/، مثل fish.",
    words=[{"en":"fish","ar":"سَمكة","emoji":"🐟"},{"en":"foot","ar":"قَدَم","emoji":"🦶"},{"en":"fork","ar":"شَوكة","emoji":"🍴"}],
    write="خطّ عمودي، ثم خطّان أفقيان: أعلى ووسط.")
add(id="g", up="G", low="g", name="G", say="gee", nameAr="جي", ipa="/dʒiː/",
    sound="/g/ و /dʒ/", soundAr="ج المصريّة (g)، وأحيانًا ج الفصحى (dj)",
    rule="G تُنطق /g/ كما في girl، وتُنطق /dʒ/ قبل e, i, y كما في giant. اسم الحرف نفسه /dʒiː/.",
    words=[{"en":"girl","ar":"بِنت","emoji":"👧"},{"en":"goat","ar":"عَنزة","emoji":"🐐"},{"en":"gate","ar":"بوّابة","emoji":"🚪"}],
    write="مثل C، ثم أضف خطًّا أفقيًّا صغيرًا في النهاية يتّجه للداخل.")
add(id="h", up="H", low="h", name="H", say="aitch", nameAr="إيتش", ipa="/eɪtʃ/",
    sound="/h/", soundAr="هـ",
    rule="صوت H نفس نَفَس خفيف: /h/ كما في hat. لا يُنطق في hour.",
    words=[{"en":"hat","ar":"قُبّعة","emoji":"🎩"},{"en":"hand","ar":"يَد","emoji":"✋"},{"en":"house","ar":"مَنزل","emoji":"🏠"}],
    write="خطّان عموديان، وخطّ أفقي بينهما في الوسط.")
add(id="i", up="I", low="i", name="I", say="eye", nameAr="آي", ipa="/aɪ/",
    sound="/ɪ/ و /aɪ/", soundAr="إ قصيرة، وأحيانًا آي",
    rule="في الكلمات القصيرة I تُنطق /ɪ/ كما في sit، وفي كلمات مثل hi تُنطق /aɪ/.",
    words=[{"en":"ink","ar":"حِبر","emoji":"🖋️"},{"en":"insect","ar":"حَشرة","emoji":"🐛"},{"en":"ice","ar":"جَليد","emoji":"🧊"}],
    write="خطّ عمودي واحد؛ وفي الطباعة قد يُكتب بخطّين أفقيين صغيرين أعلى وأسفل.")
add(id="j", up="J", low="j", name="J", say="jay", nameAr="جيه", ipa="/dʒeɪ/",
    sound="/dʒ/", soundAr="ج الفصحى (dj)",
    rule="صوت J هو /dʒ/ كما في jam، وهو نفسه صوت G في giant.",
    words=[{"en":"jam","ar":"مُربّى","emoji":"🍓"},{"en":"juice","ar":"عصير","emoji":"🧃"},{"en":"jacket","ar":"جاكيت","emoji":"🧥"}],
    write="خطّ عمودي ينزل ثم ينحني إلى اليسار في الأسفل؛ الحرف الصغير له نقطة أعلاه.")
add(id="k", up="K", low="k", name="K", say="kay", nameAr="كيه", ipa="/keɪ/",
    sound="/k/", soundAr="ك",
    rule="صوت K هو /k/ كما في key. ولا يُنطق في بداية كلمات مثل knife.",
    words=[{"en":"key","ar":"مِفتاح","emoji":"🔑"},{"en":"king","ar":"مَلِك","emoji":"🤴"},{"en":"kite","ar":"طائرة ورقيّة","emoji":"🪁"}],
    write="خطّ عمودي، ثم خطّان مائلان من وسطه: واحد لأعلى اليمين وآخر لأسفل اليمين.")
add(id="l", up="L", low="l", name="L", say="ell", nameAr="إل", ipa="/el/",
    sound="/l/", soundAr="ل",
    rule="صوت L هو /l/ كما في lion.",
    words=[{"en":"lion","ar":"أسَد","emoji":"🦁"},{"en":"lamp","ar":"مِصباح","emoji":"💡"},{"en":"leg","ar":"ساق","emoji":"🦵"}],
    write="خطّ عمودي، ثم خطّ أفقي قصير إلى اليمين في الأسفل.")
add(id="m", up="M", low="m", name="M", say="em", nameAr="إم", ipa="/em/",
    sound="/m/", soundAr="م",
    rule="صوت M هو /m/ كما في milk، ويُغلق الشفتين.",
    words=[{"en":"milk","ar":"حَليب","emoji":"🥛"},{"en":"moon","ar":"قَمَر","emoji":"🌙"},{"en":"mother","ar":"أُم","emoji":"👩"}],
    write="خطّان عموديان، وبينهما خطّان مائلان يلتقيان في الوسط.")
add(id="n", up="N", low="n", name="N", say="en", nameAr="إن", ipa="/en/",
    sound="/n/", soundAr="ن",
    rule="صوت N هو /n/ كما في nose.",
    words=[{"en":"nose","ar":"أنف","emoji":"👃"},{"en":"name","ar":"اسم","emoji":"🏷️"},{"en":"net","ar":"شبكة","emoji":"🥅"}],
    write="خطّان عموديان، وخطّ مائل يصل أعلى اليسار بأسفل اليمين.")
add(id="o", up="O", low="o", name="O", say="oh", nameAr="أو", ipa="/oʊ/",
    sound="/ɒ/ و /oʊ/", soundAr="أو قصيرة، وأحيانًا أو طويلة",
    rule="في الكلمات القصيرة O تُنطق /ɒ/ كما في hot، وفي كلمات مثل go تُنطق /oʊ/.",
    words=[{"en":"orange","ar":"بُرتقالة","emoji":"🍊"},{"en":"owl","ar":"بومة","emoji":"🦉"},{"en":"ox","ar":"ثَور","emoji":"🐂"}],
    write="دائرة مغلقة، ابدأ من أعلى واتجه عكس عقارب الساعة.")
add(id="p", up="P", low="p", name="P", say="pee", nameAr="پي", ipa="/piː/",
    sound="/p/", soundAr="پ (باء مهموسة بالشفتين)",
    rule="صوت P ليس موجودًا في العربية الفصحى: أطبق شفتيك وادفع الهواء بلا صوت، كما في pen.",
    words=[{"en":"pen","ar":"قَلَم","emoji":"🖊️"},{"en":"pig","ar":"خِنزير","emoji":"🐖"},{"en":"plate","ar":"طَبَق","emoji":"🍽️"}],
    write="خطّ عمودي، ثم قوس في الأعلى يلتصق بمنتصف الخط.")
add(id="q", up="Q", low="q", name="Q", say="cue", nameAr="كيو", ipa="/kjuː/",
    sound="/kw/", soundAr="كو",
    rule="Q لا تأتي وحدها تقريبًا: تأتي مع u وتُنطق /kw/ كما في queen.",
    words=[{"en":"queen","ar":"مَلِكة","emoji":"👸"},{"en":"question","ar":"سؤال","emoji":"❓"},{"en":"quick","ar":"سَريع","emoji":"⚡"}],
    write="دائرة مثل O، ثم ذيل صغير مائل أسفل يمين الدائرة.")
add(id="r", up="R", low="r", name="R", say="ar", nameAr="آر", ipa="/ɑːr/",
    sound="/r/", soundAr="ر",
    rule="صوت R في الإنجليزية الأمريكية ينحني فيه اللسان للخلف قليلًا ولا يُكرَّر كالراء العربية.",
    words=[{"en":"rabbit","ar":"أرنب","emoji":"🐰"},{"en":"red","ar":"أحمر","emoji":"🔴"},{"en":"rain","ar":"مَطر","emoji":"🌧️"}],
    write="مثل P، ثم خطّ مائل من القوس إلى أسفل اليمين.")
add(id="s", up="S", low="s", name="S", say="ess", nameAr="إس", ipa="/es/",
    sound="/s/ و /z/", soundAr="س، وأحيانًا ز",
    rule="S تُنطق /s/ كما في sun، وتصير /z/ بين حركتين أو في كلمات مثل dogs.",
    words=[{"en":"sun","ar":"شَمس","emoji":"☀️"},{"en":"star","ar":"نَجمة","emoji":"⭐"},{"en":"sock","ar":"جَورب","emoji":"🧦"}],
    write="منحنى كالثعبان: من أعلى اليمين إلى اليسار، ثم للوسط، ثم لليمين، ثم لأسفل اليسار.")
add(id="t", up="T", low="t", name="T", say="tee", nameAr="تي", ipa="/tiː/",
    sound="/t/", soundAr="ت",
    rule="صوت T هو /t/ كما في tree.",
    words=[{"en":"tree","ar":"شَجرة","emoji":"🌳"},{"en":"table","ar":"طاولة","emoji":"🪑"},{"en":"tea","ar":"شاي","emoji":"🍵"}],
    write="خطّ أفقي في الأعلى، وخطّ عمودي ينزل من منتصفه.")
add(id="u", up="U", low="u", name="U", say="you", nameAr="يو", ipa="/juː/",
    sound="/ʌ/ و /juː/", soundAr="أ قصيرة، وأحيانًا يو",
    rule="في الكلمات القصيرة U تُنطق /ʌ/ كما في cup، وفي كلمات مثل use تُنطق /juː/.",
    words=[{"en":"umbrella","ar":"مِظلّة","emoji":"☂️"},{"en":"up","ar":"أعلى","emoji":"⬆️"},{"en":"uncle","ar":"عَم","emoji":"👨"}],
    write="كوب مفتوح لأعلى: انزل ثم اصنع قوسًا سفليًّا ثم اصعد.")
add(id="v", up="V", low="v", name="V", say="vee", nameAr="ڤي", ipa="/viː/",
    sound="/v/", soundAr="ڤ (فاء مع اهتزاز الأوتار الصوتية)",
    rule="V ليست F: ضع أسنانك العلوية على شفتك السفلى وأصدر صوتًا مهتزًّا، كما في van.",
    words=[{"en":"van","ar":"شاحنة صغيرة","emoji":"🚐"},{"en":"vase","ar":"مَزهرية","emoji":"🏺"},{"en":"violin","ar":"كمان","emoji":"🎻"}],
    write="خطّان مائلان يلتقيان في نقطة واحدة في الأسفل.")
add(id="w", up="W", low="w", name="W", say="double you", nameAr="دَبَل يو", ipa="/ˈdʌb.əl.juː/",
    sound="/w/", soundAr="و",
    rule="W تُنطق /w/ كما في water: ضمّ شفتيك ثم افتحهما.",
    words=[{"en":"water","ar":"ماء","emoji":"💧"},{"en":"window","ar":"نافذة","emoji":"🪟"},{"en":"watch","ar":"ساعة يد","emoji":"⌚"}],
    write="مثل V مرّتين متصلتين.")
add(id="x", up="X", low="x", name="X", say="ex", nameAr="إكس", ipa="/eks/",
    sound="/ks/", soundAr="كس",
    rule="X تُنطق /ks/ كما في box: صوت k ثم s.",
    words=[{"en":"box","ar":"صُندوق","emoji":"📦"},{"en":"fox","ar":"ثَعلب","emoji":"🦊"},{"en":"six","ar":"سِتّة","emoji":"6️⃣"}],
    write="خطّان متقاطعان: من أعلى اليسار إلى أسفل اليمين، ومن أعلى اليمين إلى أسفل اليسار.")
add(id="y", up="Y", low="y", name="Y", say="why", nameAr="واي", ipa="/waɪ/",
    sound="/j/ و /aɪ/", soundAr="ي، وأحيانًا آي",
    rule="في بداية الكلمة Y ساكن يُنطق /j/ كما في yes، وفي نهايتها حركة /aɪ/ كما في my أو /i/ كما في happy.",
    words=[{"en":"yellow","ar":"أصفر","emoji":"💛"},{"en":"yes","ar":"نعم","emoji":"✅"},{"en":"yogurt","ar":"زبادي","emoji":"🥣"}],
    write="خطّان مائلان يلتقيان في الوسط، ثم خطّ عمودي ينزل من نقطة اللقاء.")
add(id="z", up="Z", low="z", name="Z", say="zee", nameAr="زي", ipa="/ziː/",
    sound="/z/", soundAr="ز",
    rule="صوت Z هو /z/ كما في zoo. في بريطانيا يُسمّى الحرف «zed».",
    words=[{"en":"zoo","ar":"حَديقة حيوانات","emoji":"🐘"},{"en":"zero","ar":"صِفر","emoji":"0️⃣"},{"en":"zebra","ar":"حمار وحشي","emoji":"🦓"}],
    write="خطّ أفقي أعلى، ثم خطّ مائل إلى أسفل اليسار، ثم خطّ أفقي أسفل.")

out = {"letters": L}
with io.open('assets/data/alphabet.json','w',encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print('letters', len(L), 'words', sum(len(x['words']) for x in L))
