'use strict';

/* =====================================================================
   Arabic translations. Each line: 'English text': 'Arabic text'
   The English text must match the page exactly. Anything missing here
   simply stays in English. Product names are left untranslated.
   ===================================================================== */
const WORDS = {
  // navigation and hero
  'Skip to content': 'انتقل إلى المحتوى',
  'Systems': 'الأنظمة',
  'Play': 'العب',
  'Projects': 'المشاريع',
  'Journey': 'المسيرة',
  'Contact': 'تواصل',
  'Open to work in India and the GCC': 'متاح للعمل في الهند ودول الخليج',
  'Mechanical MEP & BIM Engineer': 'مهندس ميكانيكي MEP و BIM',
  'I': 'أنا',
  'design HVAC systems': 'أصمم أنظمة التكييف والتهوية',
  'coordinate MEP in BIM': 'أنسق أعمال MEP باستخدام BIM',
  'plan fire protection': 'أخطط لأنظمة مكافحة الحريق',
  'check welds and piping': 'أفحص اللحام والأنابيب',
  'Explore my work': 'استكشف أعمالي',
  'Hire me': 'وظّفني',
  'Scroll to build': 'مرر للأسفل للبناء',

  // scroll story
  'Structure': 'الهيكل',
  '+ HVAC duct': '+ مجرى الهواء',
  '+ Chilled water': '+ المياه المبردة',
  '+ Fire protection': '+ مكافحة الحريق',
  '+ Drainage': '+ الصرف',
  'Understand the structure': 'فهم الهيكل الإنشائي',
  'Every service has to live with beams and columns. B.Tech in Mechanical Engineering, plus a NACTET diploma in Structural Engineering.':
    'كل خدمة يجب أن تتعايش مع الجسور والأعمدة. بكالوريوس التقنية في الهندسة الميكانيكية، ودبلوم NACTET في الهندسة الإنشائية.',
  'Move the air': 'تحريك الهواء',
  'HVAC load calculation in Carrier HAP and duct sizing with McQuay, modelled in Revit MEP.':
    'حساب أحمال التكييف ببرنامج Carrier HAP وتحديد مقاسات المجاري ببرنامج McQuay، مع النمذجة في Revit MEP.',
  'Carry the cooling': 'نقل التبريد',
  'Chilled water and process piping, backed by diplomas in Piping, Pipeline and Oilfield engineering.':
    'أنابيب المياه المبردة والعمليات، مدعومة بدبلومات في هندسة الأنابيب وخطوط الأنابيب وحقول النفط.',
  'Protect the people': 'حماية الأرواح',
  'Firefighting system design: mains, branches and sprinkler layout.':
    'تصميم أنظمة مكافحة الحريق: الخطوط الرئيسية والفرعية وتوزيع المرشات.',
  'Drain and coordinate': 'الصرف والتنسيق',
  'Plumbing design, then 3D coordination and clash detection in Navisworks.':
    'تصميم السباكة، ثم التنسيق ثلاثي الأبعاد وكشف التعارضات في Navisworks.',

  // numbers and skills
  'NACTET Grade A+ diplomas': 'دبلومات NACTET بتقدير A+',
  'NDT Level II methods, SNT-TC-1A': 'طرق فحص NDT المستوى الثاني، SNT-TC-1A',
  'languages: English, Hindi, Malayalam, Tamil': 'لغات: الإنجليزية، الهندية، المالايالامية، التاميلية',
  'B.Tech graduate': 'سنة التخرج (بكالوريوس التقنية)',
  'At a glance': 'نظرة سريعة',
  'Skills and software': 'المهارات والبرامج',
  'MEP design': 'تصميم MEP',
  'BIM and drafting': 'BIM والرسم الهندسي',
  'Quality and IT': 'الجودة وتقنية المعلومات',
  'HVAC load calculation': 'حساب أحمال التكييف',
  'Firefighting design': 'تصميم مكافحة الحريق',
  'Plumbing design': 'تصميم السباكة',
  'Clash detection': 'كشف التعارضات',
  '3D coordination': 'التنسيق ثلاثي الأبعاد',
  'Piping QA/QC': 'ضبط جودة الأنابيب',
  'Welding QA/QC': 'ضبط جودة اللحام',
  'IT infrastructure': 'البنية التحتية لتقنية المعلومات',

  // game
  'Mini game': 'لعبة مصغرة',
  'Can you clear the clashes?': 'هل يمكنك حل التعارضات؟',
  'Pick a new height for each pipe until nothing collides. Fewer moves earn more stars. Drag to rotate.':
    'اختر ارتفاعاً جديداً لكل أنبوب حتى لا يتصادم شيء. كلما قلت الحركات زادت النجوم. اسحب للتدوير.',
  'Reset': 'إعادة',
  'Illustrative model, not a client project.': 'نموذج توضيحي وليس مشروعاً لعميل.',
  '{n} clashes': 'التعارضات: {n}',
  'Time: {n}s': 'الوقت: {n} ث',
  'Moves: {n}': 'الحركات: {n}',
  'Mission {a} of {b}: {title}': 'المهمة {a} من {b}: {title}',
  'Save the sprinkler': 'أنقذ المرشة',
  'Double trouble': 'مشكلة مزدوجة',
  'The cable tray strikes back': 'عودة حامل الكابلات',
  'The fire main runs straight into the duct. Find it a new height.': 'خط الحريق يصطدم بمجرى الهواء مباشرة. جد له ارتفاعاً جديداً.',
  'Now the drain wants the same space too. Clear both.': 'الآن أنبوب الصرف يريد المكان نفسه. حل الاثنين.',
  'An orange cable tray just arrived, and it will not move. Think again.': 'وصل حامل كابلات برتقالي ولن يتحرك. فكر من جديد.',
  'Fire main': 'خط الحريق',
  'Drain pipe': 'أنبوب الصرف',
  'High': 'عالٍ',
  'Mid': 'متوسط',
  'Low': 'منخفض',
  'Mission complete!': 'اكتملت المهمة!',
  'All missions complete!': 'اكتملت جميع المهام!',
  'Total score {n}. You think like a BIM coordinator.': 'مجموع النقاط {n}. أنت تفكر كمنسق BIM.',
  'Score {n}, moves: {m}': 'النقاط {n}، الحركات: {m}',
  'Next mission': 'المهمة التالية',
  'Play again': 'العب مجدداً',
  'Hire the coordinator': 'وظّف المنسق',

  // projects
  'Case studies': 'دراسات حالة',
  'Draft: replace with your project': 'مسودة: استبدلها بمشروعك',
  'HVAC load and duct design': 'أحمال التكييف وتصميم المجاري',
  'Carrier HAP cooling load, duct sizing and Revit MEP layout.': 'حمل التبريد ببرنامج Carrier HAP وتحديد مقاسات المجاري ومخطط Revit MEP.',
  '[Building type, area, TR, deliverables]': '[نوع المبنى، المساحة، طن التبريد، المخرجات]',
  'MEP clash coordination': 'تنسيق تعارضات MEP',
  'Navisworks clash tests, grouping and rerouting in Revit.': 'اختبارات التعارض في Navisworks وتجميعها وتغيير المسارات في Revit.',
  '[Zone, clashes before and after, result]': '[المنطقة، التعارضات قبل وبعد، النتيجة]',
  'Firefighting and plumbing': 'مكافحة الحريق والسباكة',
  'Sprinkler layout, water supply and drainage routing, pipe sizing.': 'توزيع المرشات ومسارات الإمداد والصرف وتحديد مقاسات الأنابيب.',
  '[Occupancy, hazard class, quantities]': '[نوع الإشغال، درجة الخطورة، الكميات]',

  // moving skills strip
  'Duct sizing': 'تحديد مقاسات المجاري',

  // ready-written email
  'Job opportunity': 'فرصة عمل',
  'Hi Aswin, I saw your portfolio. I am interested in hiring you.': 'مرحباً Aswin، اطلعت على معرض أعمالك. أنا مهتم بتوظيفك.',

  // 3D tour
  'Under the duct': 'تحت مجرى الهواء',
  'Side view': 'منظر جانبي',
  'Close to the sprinklers': 'قرب المرشات',
  'Other side': 'الجانب الآخر',
  'Back view': 'منظر خلفي',
  'Whole model': 'النموذج كاملاً',
  'See it all together': 'شاهد كل شيء معاً',
  'One building, every system working together.': 'مبنى واحد تعمل فيه جميع الأنظمة معاً.',
  'Scroll to walk inside': 'مرر للتجول في الداخل',

  // journey
  'From site to model': 'من الموقع إلى النموذج',
  'August 2021': 'أغسطس 2021',
  'B.Tech, Mechanical Engineering': 'بكالوريوس التقنية، الهندسة الميكانيكية',
  'Site experience': 'خبرة ميدانية',
  'Mechanical Engineer Trainee / QC Inspector': 'مهندس ميكانيكي متدرب / مفتش ضبط الجودة',
  'IT experience': 'خبرة تقنية المعلومات',
  'L2 Support Engineer': 'مهندس دعم المستوى الثاني (L2)',
  'Prudent Technologies Pvt Ltd. Linux and IT infrastructure.': 'Prudent Technologies Pvt Ltd. أنظمة Linux والبنية التحتية.',
  'Current': 'حالياً',
  'Mechanical BIM and MEP training': 'تدريب BIM و MEP الميكانيكي',

  // credentials and contact
  'Tap a card': 'اضغط على بطاقة',
  'Radiographic Testing': 'الفحص بالأشعة',
  'Ultrasonic Testing': 'الفحص بالموجات فوق الصوتية',
  'Magnetic Particle Testing': 'الفحص بالجسيمات المغناطيسية',
  'Liquid Penetrant Testing': 'الفحص بالسوائل المتغلغلة',
  'Visual Testing': 'الفحص البصري',
  'X-ray or gamma imaging that reveals internal weld flaws.': 'تصوير بالأشعة السينية أو غاما يكشف عيوب اللحام الداخلية.',
  'High-frequency sound to find internal defects and measure thickness.': 'موجات صوتية عالية التردد لكشف العيوب الداخلية وقياس السماكة.',
  'Surface and near-surface cracks in ferromagnetic materials.': 'الشقوق السطحية والقريبة من السطح في المواد المغناطيسية الحديدية.',
  'Dye that exposes surface-breaking defects.': 'صبغة تُظهر العيوب المفتوحة على السطح.',
  'Direct or aided visual examination of welds and surfaces.': 'فحص بصري مباشر أو بأدوات مساعدة للحام والأسطح.',
  'MEP / Piping': 'MEP / الأنابيب',
  'Welding': 'اللحام',
  'Oilfield': 'حقول النفط',
  'Pipeline': 'خطوط الأنابيب',
  'Structural Engineering': 'الهندسة الإنشائية',
  'NACTET diplomas, Grade A+': 'دبلومات NACTET بتقدير A+',
  "Let's build it": 'لنبنِ معاً',
  'clash-free.': 'بلا تعارضات.',
  'Email {v}': 'راسلني: {v}',
  'Call {v}': 'اتصل: {v}',
  'Download CV': 'تنزيل السيرة الذاتية',

  // Safety engineer mascot
  'View project': 'عرض المشروع',
  'Tap me':'اضغط علي',
  'Safety first! Tap me.':'السلامة أولاً! اضغط علي.',
  'The duct and the beam wanted the same spot. Now they are not talking.': 'المجرى والجسر أرادا المكان نفسه، والآن لا يتحدثان.',
  'I fixed one clash. Two more came to the funeral.': 'حللت تعارضاً واحداً، فجاء اثنان للعزاء.',
  'My drain had no slope. Neither did my mood.': 'أنبوب الصرف بلا ميل، ومزاجي كذلك.',
  'A pipe walked into a column. That was a hard clash.': 'اصطدم أنبوب بعمود. كان تعارضاً صلباً حقاً.',
  'Hire Aswin. The beams will thank you.': 'وظّف Aswin، وستشكرك الجسور.'
};

const LANGS = { en: 'ltr', ar: 'rtl' };
let lang = 'en';
try { lang = localStorage.getItem('lang') || 'en'; } catch { /* storage blocked */ }
if (!(lang in LANGS)) lang = 'en';

/* Translate one string; {name} placeholders are filled from vars. */
function t(english, vars = {}) {
  const found = lang === 'en' ? null : WORDS[english];
  return (found || english).replace(/\{(\w+)\}/g, (_, key) => vars[key]);
}

/* Translate the fixed text on the page. The English original is kept on each node. */
function translatePage() {
  document.documentElement.lang = lang;
  document.documentElement.dir = LANGS[lang];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    node.english ??= node.nodeValue;
    const key = node.english.trim().replace(/\s+/g, ' ');
    if (WORDS[key]) node.nodeValue = node.english.replace(node.english.trim(), () => t(key));
  }
}
