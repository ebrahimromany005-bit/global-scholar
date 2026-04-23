import { db, opportunitiesTable, resourcesTable, countriesTable } from "@workspace/db";
import { COUNTRIES } from "./data/countries.js";
import { buildAllOpportunities } from "./data/generator.js";

const RESOURCES = [
  {
    id: "personal-statement",
    category: "writing",
    title: "Writing a Winning Personal Statement",
    titleAr: "كتابة رسالة دوافع مميزة",
    summary: "Structure, tone, and storytelling techniques to make your statement memorable.",
    summaryAr: "بنية وأسلوب وتقنيات سرد لجعل بيانك لا يُنسى.",
    content:
      "A great personal statement opens with a vivid, specific story (not a quote or cliché). Move from that story to your academic interests, then connect those interests to the program. Show, don't tell — demonstrate qualities through anecdotes. Keep paragraphs tight (3-5 sentences). End with a clear bridge to your future goals and how the program enables them. Edit ruthlessly. Read aloud to catch awkward phrasing.",
    contentAr:
      "تبدأ رسالة الدوافع المميزة بقصة محددة وحية (وليس باقتباس أو كليشيه). انتقل من تلك القصة إلى اهتماماتك الأكاديمية، ثم اربطها بالبرنامج. أظهر ولا تخبر — جسّد الصفات من خلال حكايات. اجعل الفقرات مركزة (3-5 جمل). اختم بجسر واضح لأهدافك المستقبلية وكيف يمكّنك البرنامج. حرّر بلا رحمة. اقرأ بصوت عالٍ لاكتشاف الصياغات الركيكة.",
    readMinutes: 8,
  },
  {
    id: "cv-essentials",
    category: "cv",
    title: "CV Essentials for Scholarship Applications",
    titleAr: "أساسيات السيرة الذاتية لطلبات المنح",
    summary: "Build a focused, scannable CV that highlights what scholarship committees look for.",
    summaryAr: "ابنِ سيرة ذاتية مركّزة وسهلة القراءة تبرز ما تبحث عنه لجان المنح.",
    content:
      "Keep your CV between 1 and 2 pages. Lead with academic achievements, then research and leadership. Use measurable outcomes (e.g. 'Led a team of 8 students, raised $5,000'). Tailor each CV to the program by aligning your skills with the program's stated values. Always include language certifications and relevant projects. Avoid clip-art, irrelevant hobbies, and inconsistent fonts.",
    contentAr:
      "اجعل سيرتك الذاتية بين صفحة واحدة وصفحتين. ابدأ بالإنجازات الأكاديمية، ثم البحث والقيادة. استخدم نتائج قابلة للقياس (مثل 'قاد فريقًا من 8 طلاب، وجمع 5000 دولار'). خصّص كل سيرة ذاتية للبرنامج عن طريق مواءمة مهاراتك مع القيم المعلنة للبرنامج. اذكر دومًا الشهادات اللغوية والمشاريع ذات الصلة. تجنّب الصور التزيينية والهوايات غير ذات الصلة والخطوط غير المتسقة.",
    readMinutes: 6,
  },
  {
    id: "interview-prep",
    category: "interview",
    title: "Acing Your Scholarship Interview",
    titleAr: "إتقان مقابلة المنحة الدراسية",
    summary: "Prepare answers, body language, and questions for committee interviews.",
    summaryAr: "حضّر إجاباتك ولغة جسدك وأسئلتك لمقابلة اللجنة.",
    content:
      "Use the STAR framework (Situation, Task, Action, Result) for behavioral questions. Research the program's mission and the interviewers' backgrounds. Prepare a clear 60-second story for 'Tell me about yourself'. Practice with a friend, record yourself, and refine your tone. Always ask 2-3 thoughtful questions at the end.",
    contentAr:
      "استخدم إطار STAR (الموقف، المهمة، الإجراء، النتيجة) للأسئلة السلوكية. ابحث في رسالة البرنامج وخلفيات المحاورين. حضّر قصة واضحة من 60 ثانية لسؤال 'حدثني عن نفسك'. تدرّب مع صديق، سجل نفسك، وحسّن نبرتك. اسأل دائمًا 2-3 أسئلة مدروسة في النهاية.",
    readMinutes: 7,
  },
  {
    id: "country-selection",
    category: "country-selection",
    title: "Choosing the Right Country for You",
    titleAr: "اختيار الدولة المناسبة لك",
    summary: "Compare destinations on cost, language, work rights, and quality of life.",
    summaryAr: "قارن الوجهات من حيث التكلفة واللغة وحقوق العمل وجودة الحياة.",
    content:
      "Consider tuition affordability, post-study work rights, climate, language barriers, healthcare access, and cultural fit. Northern Europe is strong on social benefits and English-taught programs. Canada and Australia offer clear paths to permanent residency. Asia offers world-class education with growing English programs. Always weigh long-term goals against short-term comfort.",
    contentAr:
      "ضع في اعتبارك تكلفة الرسوم وحقوق العمل بعد الدراسة والمناخ وحواجز اللغة والوصول للرعاية الصحية والملاءمة الثقافية. شمال أوروبا قوي في المزايا الاجتماعية والبرامج المُدرّسة بالإنجليزية. كندا وأستراليا توفران مسارات واضحة للإقامة الدائمة. آسيا تقدم تعليمًا عالميًا مع برامج إنجليزية متنامية. وازن دائمًا أهدافك طويلة الأجل مع راحتك قصيرة الأجل.",
    readMinutes: 8,
  },
  {
    id: "visa-guide",
    category: "visa",
    title: "Student Visa Application Guide",
    titleAr: "دليل التقديم على تأشيرة الطالب",
    summary: "Step-by-step process for applying to a student visa with confidence.",
    summaryAr: "خطوات واضحة للتقديم على تأشيرة الطالب بثقة.",
    content:
      "Start the visa process at least 3 months before classes. Gather: admission letter, financial proof (bank statements, sponsor letter, scholarship letter), passport valid 6+ months, photos, completed forms. Attend the visa interview prepared to discuss your study plan, return intentions, and funding clearly. Avoid memorized answers — be honest and concise.",
    contentAr:
      "ابدأ إجراءات التأشيرة قبل بدء الدراسة بثلاثة أشهر على الأقل. اجمع: خطاب القبول، إثبات مالي (كشف حساب بنكي، خطاب كفيل، خطاب منحة)، جواز سفر صالح 6+ أشهر، صور، نماذج مكتملة. احضر مقابلة التأشيرة مستعدًا لمناقشة خطة دراستك ونوايا العودة والتمويل بوضوح. تجنّب الإجابات المحفوظة — كن صادقًا ومختصرًا.",
    readMinutes: 9,
  },
  {
    id: "language-tests",
    category: "language",
    title: "IELTS vs TOEFL — Which to Choose?",
    titleAr: "IELTS أم TOEFL — أيهما تختار؟",
    summary: "Decide which English test fits your goals, learning style, and target country.",
    summaryAr: "قرّر أي اختبار إنجليزي يناسب أهدافك وأسلوب تعلمك والدولة المستهدفة.",
    content:
      "IELTS uses face-to-face speaking and is widely accepted in UK, Australia, Canada, and Europe. TOEFL is computer-based and dominant in the US. IELTS has paper or computer formats; TOEFL is mostly online. Both are valid for 2 years. Practice with official sample tests, time yourself strictly, and target a score 0.5 above the program minimum.",
    contentAr:
      "يستخدم IELTS تحدثًا وجهًا لوجه ومقبول بشكل واسع في بريطانيا وأستراليا وكندا وأوروبا. TOEFL محوسب ومسيطر في الولايات المتحدة. IELTS له نسخ ورقية ومحوسبة؛ TOEFL غالبًا أونلاين. كلاهما صالح لسنتين. تدرّب باختبارات رسمية، التزم بالوقت بصرامة، واستهدف درجة أعلى بـ 0.5 من الحد الأدنى للبرنامج.",
    readMinutes: 6,
  },
  {
    id: "finance-planning",
    category: "finance",
    title: "Financing Your Studies Abroad",
    titleAr: "تمويل دراستك في الخارج",
    summary: "Combine scholarships, loans, and part-time work to fund your education.",
    summaryAr: "اجمع بين المنح والقروض والعمل الجزئي لتمويل تعليمك.",
    content:
      "Start with fully funded scholarships. Stack partial scholarships with university aid. Most countries allow 20 hours/week of part-time work for students. Set a realistic monthly budget covering rent, food, transport, and books. Open a no-fee international student bank account. Track your expenses with a simple app.",
    contentAr:
      "ابدأ بالمنح الممولة بالكامل. اجمع المنح الجزئية مع المساعدات الجامعية. تسمح معظم الدول للطلاب بالعمل الجزئي 20 ساعة أسبوعيًا. ضع ميزانية شهرية واقعية تشمل الإيجار والطعام والمواصلات والكتب. افتح حسابًا بنكيًا طلابيًا دوليًا بدون رسوم. تابع نفقاتك بتطبيق بسيط.",
    readMinutes: 7,
  },
  {
    id: "research-proposal",
    category: "writing",
    title: "Crafting a Strong Research Proposal",
    titleAr: "صياغة مقترح بحثي قوي",
    summary: "The structure expected by PhD admissions and research scholarship committees.",
    summaryAr: "الهيكل الذي تتوقعه لجان قبول الدكتوراه والمنح البحثية.",
    content:
      "A research proposal typically has: a precise question, a literature gap, a clear methodology, a timeline, expected contributions, and references. Keep it 4-8 pages. Avoid vague language like 'investigate' or 'understand' — use concrete verbs like 'measure', 'compare', 'model'. Cite recent (last 5 years) papers and identify the gap your work fills. Talk to a potential supervisor before submitting.",
    contentAr:
      "يحتوي المقترح البحثي عادةً على: سؤال دقيق، فجوة في الأدبيات، منهجية واضحة، جدول زمني، مساهمات متوقعة، ومراجع. اجعله 4-8 صفحات. تجنّب اللغة الغامضة مثل 'بحث' أو 'فهم' — استخدم أفعالًا محددة مثل 'قياس' أو 'مقارنة' أو 'نمذجة'. استشهد بأوراق حديثة (آخر 5 سنوات) وحدّد الفجوة التي يسدّها عملك. تواصل مع مشرف محتمل قبل التقديم.",
    readMinutes: 9,
  },
  {
    id: "recommendation-letters",
    category: "writing",
    title: "Getting Strong Recommendation Letters",
    titleAr: "الحصول على رسائل توصية قوية",
    summary: "How to choose, ask, and brief your recommenders for scholarship strength.",
    summaryAr: "كيف تختار من يوصي بك وكيف تطلب وتزوّده بالمعلومات.",
    content:
      "Choose recommenders who know your work in depth — recent professors, research supervisors, or close managers. Avoid letters from family or famous people who don't know you. Ask 6-8 weeks in advance with a polite email including your CV, draft personal statement, deadline, and bullet points reminding them of specific projects you did together. Send a thank-you note after.",
    contentAr:
      "اختر من يوصي بك ممن يعرفون عملك جيدًا — أساتذة حديثون أو مشرفو بحث أو مديرون مقربون. تجنب رسائل العائلة أو المشاهير الذين لا يعرفونك. اطلب قبل 6-8 أسابيع بإيميل مهذب يتضمن سيرتك الذاتية ومسودة بيانك الشخصي والموعد النهائي ونقاطًا تذكرهم بمشاريع محددة عملتموها معًا. أرسل رسالة شكر بعدها.",
    readMinutes: 6,
  },
  {
    id: "scholarship-search-strategy",
    category: "country-selection",
    title: "How to Search for Scholarships Effectively",
    titleAr: "كيف تبحث عن المنح بفعالية",
    summary: "Build a smart shortlist instead of applying to everything in sight.",
    summaryAr: "ابنِ قائمة قصيرة ذكية بدل التقديم على كل ما تراه.",
    content:
      "Define 3 criteria: country priority, degree level, field. For each, list 5-10 fully funded options first, then 5-10 partial. Track them in a spreadsheet with deadlines, requirements, and status. Apply to 8-12 carefully chosen scholarships rather than 50 weak ones. Quality beats quantity. Always apply to your country's official government scholarships and to your target university's institutional scholarships in parallel.",
    contentAr:
      "حدّد 3 معايير: أولوية الدولة، مستوى الدرجة، التخصص. لكل معيار اذكر 5-10 منح ممولة بالكامل أولًا، ثم 5-10 جزئية. تابعها في جدول بالمواعيد والمتطلبات والحالة. تقدّم لـ8-12 منحة مختارة بعناية بدل 50 ضعيفة. الجودة تتفوق على الكمية. تقدّم دائمًا لمنح حكومة بلدك الرسمية ومنح الجامعة المستهدفة بالتوازي.",
    readMinutes: 7,
  },
  {
    id: "post-arrival",
    category: "country-selection",
    title: "Your First 30 Days Abroad",
    titleAr: "أول 30 يومًا لك في الخارج",
    summary: "Practical checklist to settle smoothly after arriving in your host country.",
    summaryAr: "قائمة عملية للاستقرار بسلاسة بعد وصولك للدولة المضيفة.",
    content:
      "Week 1: register your address (where required), open a bank account, get a local SIM, buy basic groceries, register at your university. Week 2: register for health insurance, visit a doctor for any vaccinations, set up public transport pass, explore neighborhood. Week 3: join one student club, attend one cultural event, practice the local language daily. Week 4: review budget vs spending, set a monthly schedule, stay in touch with family without isolating from new friends.",
    contentAr:
      "الأسبوع 1: سجّل عنوانك (حيث يُطلب)، افتح حسابًا بنكيًا، احصل على شريحة محلية، اشترِ مواد البقالة الأساسية، سجّل في جامعتك. الأسبوع 2: سجّل في التأمين الصحي، زر طبيبًا لأي تطعيمات، احصل على بطاقة المواصلات، استكشف الحي. الأسبوع 3: انضم لنادٍ طلابي واحد، احضر فعالية ثقافية واحدة، تدرّب على اللغة المحلية يوميًا. الأسبوع 4: راجع الميزانية مقابل الإنفاق، ضع جدولًا شهريًا، ابق على تواصل مع الأهل دون عزلة عن الأصدقاء الجدد.",
    readMinutes: 6,
  },
  {
    id: "skilled-migration-paths",
    category: "visa",
    title: "Comparing Skilled Migration Paths Worldwide",
    titleAr: "مقارنة مسارات الهجرة المهنية حول العالم",
    summary: "Canada, Australia, Germany, UK and others — at a glance.",
    summaryAr: "كندا وأستراليا وألمانيا والمملكة المتحدة وغيرها — في نظرة سريعة.",
    content:
      "Canada Express Entry uses a points system (CRS) — strong for tech, healthcare, trades. Australia's General Skilled Migration is similar with state nominations. Germany's Skilled Worker Visa requires a recognized qualification or job offer; the EU Blue Card needs a high salary threshold. UK Skilled Worker Visa needs sponsorship and meets a minimum salary. Always check the official 'in-demand' list for your occupation, and budget 6-18 months for the full process.",
    contentAr:
      "نظام كندا Express Entry قائم على النقاط (CRS) — قوي للتقنية والصحة والمهن الحرفية. هجرة أستراليا المهنية مشابهة مع ترشيحات الولايات. تأشيرة العمل الماهر الألمانية تتطلب مؤهلًا معترفًا به أو عرض عمل؛ البطاقة الزرقاء الأوروبية تحتاج عتبة راتب عالية. تأشيرة العمل الماهر البريطانية تحتاج كفالة وحدًا أدنى للراتب. تحقق دائمًا من قائمة المهن المطلوبة الرسمية، واحسب 6-18 شهرًا للعملية الكاملة.",
    readMinutes: 10,
  },
];

async function chunkInsert<T>(rows: T[], inserter: (chunk: T[]) => Promise<void>, size = 100) {
  for (let i = 0; i < rows.length; i += size) {
    await inserter(rows.slice(i, i + size));
    process.stdout.write(`  inserted ${Math.min(i + size, rows.length)}/${rows.length}\r`);
  }
  process.stdout.write("\n");
}

async function main() {
  console.log(`Seeding ${COUNTRIES.length} countries...`);
  for (const c of COUNTRIES) {
    await db.insert(countriesTable).values(c).onConflictDoUpdate({
      target: countriesTable.code,
      set: { name: c.name, nameAr: c.nameAr, lat: c.lat, lng: c.lng, flag: c.flag },
    });
  }

  const opps = buildAllOpportunities();
  console.log(`Seeding ${opps.length} opportunities...`);
  await chunkInsert(opps, async (chunk) => {
    for (const o of chunk) {
      await db
        .insert(opportunitiesTable)
        .values(o)
        .onConflictDoUpdate({
          target: opportunitiesTable.id,
          set: o as never,
        });
    }
  });

  console.log(`Seeding ${RESOURCES.length} resources...`);
  for (const r of RESOURCES) {
    await db.insert(resourcesTable).values(r).onConflictDoUpdate({
      target: resourcesTable.id,
      set: r as never,
    });
  }
  console.log("Done.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
