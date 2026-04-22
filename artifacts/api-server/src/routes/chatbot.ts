import { Router, type IRouter } from "express";
import { db, opportunitiesTable } from "@workspace/db";
import { ilike, or, eq, desc } from "drizzle-orm";
import { SendChatMessageBody } from "@workspace/api-zod";
import { randomUUID } from "node:crypto";

const router: IRouter = Router();

interface ReplyTemplate {
  match: RegExp;
  en: string;
  ar: string;
  suggestionsEn: string[];
  suggestionsAr: string[];
}

const TEMPLATES: ReplyTemplate[] = [
  {
    match: /(scholarship|منحة|منح)/i,
    en: "There are scholarships across many countries — fully funded, partial, and tuition waivers. Tell me your field of study or preferred country and I'll narrow it down for you.",
    ar: "توجد منح دراسية في العديد من الدول — تمويل كامل، جزئي، أو إعفاء من الرسوم. أخبرني بمجالك أو الدولة المفضلة لديك وسأقترح لك الأنسب.",
    suggestionsEn: ["Show fully funded scholarships", "Scholarships in Germany", "Engineering scholarships"],
    suggestionsAr: ["عرض منح ممولة بالكامل", "منح في ألمانيا", "منح هندسية"],
  },
  {
    match: /(migration|هجرة|تأشيرة|visa)/i,
    en: "Migration programs include skilled worker visas, study permits, and family routes. Which destination interests you most?",
    ar: "برامج الهجرة تشمل تأشيرات العمالة الماهرة، تصاريح الدراسة، ومسارات لم الشمل. ما الوجهة التي تهتم بها؟",
    suggestionsEn: ["Canada Express Entry", "Germany work visa", "Australia skilled migration"],
    suggestionsAr: ["كندا - الدخول السريع", "تأشيرة عمل في ألمانيا", "هجرة العمالة الماهرة - أستراليا"],
  },
  {
    match: /(cv|سيرة|resume)/i,
    en: "A strong CV is concise, focused on impact, and tailored to each program. Use 1–2 pages, quantify your achievements, and align skills with the program's keywords.",
    ar: "السيرة الذاتية القوية تكون مختصرة، مركّزة على الأثر، ومخصصة لكل برنامج. استخدم 1–2 صفحة، اذكر إنجازاتك بأرقام، وواءم مهاراتك مع كلمات البرنامج المفتاحية.",
    suggestionsEn: ["Show CV templates", "Common CV mistakes", "Cover letter tips"],
    suggestionsAr: ["عرض قوالب السيرة الذاتية", "أخطاء شائعة في السيرة", "نصائح خطاب التغطية"],
  },
  {
    match: /(interview|مقابلة|مقابلات)/i,
    en: "Prepare for interviews with the STAR method, research the program deeply, and practice answering 'Why this program?' and 'Why you?' clearly.",
    ar: "استعد للمقابلات بطريقة STAR، وادرس البرنامج جيدًا، وتدرّب على إجابة 'لماذا هذا البرنامج؟' و'لماذا أنت؟' بوضوح.",
    suggestionsEn: ["Top interview questions", "Mock interview tips", "Body language guide"],
    suggestionsAr: ["أهم أسئلة المقابلات", "نصائح للمقابلات التجريبية", "دليل لغة الجسد"],
  },
  {
    match: /(deadline|موعد|مواعيد)/i,
    en: "I can show you upcoming deadlines for opportunities you've saved or browsed. Visit the Calendar page or ask me to filter by month.",
    ar: "أستطيع عرض المواعيد النهائية القادمة للفرص التي حفظتها. زر صفحة التقويم أو اطلب مني التصفية حسب الشهر.",
    suggestionsEn: ["Deadlines this month", "Deadlines next 30 days", "Open my calendar"],
    suggestionsAr: ["المواعيد النهائية هذا الشهر", "المواعيد خلال 30 يوم", "افتح التقويم"],
  },
];

router.post("/chatbot/messages", async (req, res) => {
  const body = SendChatMessageBody.parse(req.body);
  const lang = body.language === "ar" ? "ar" : "en";
  const conversationId = body.conversationId ?? randomUUID();
  const message = body.message.trim();

  let reply: string;
  let suggestions: string[];

  const template = TEMPLATES.find((t) => t.match.test(message));
  if (template) {
    reply = lang === "ar" ? template.ar : template.en;
    suggestions = lang === "ar" ? template.suggestionsAr : template.suggestionsEn;
  } else {
    reply =
      lang === "ar"
        ? "أنا ScholarBot — مساعدك للمنح والهجرة. اسألني عن المنح، تأشيرات الهجرة، تجهيز السيرة الذاتية، أو المقابلات."
        : "I'm ScholarBot — your scholarship and migration assistant. Ask me about scholarships, migration visas, CV preparation, or interviews.";
    suggestions =
      lang === "ar"
        ? ["عرض منح ممولة بالكامل", "هجرة لكندا", "نصائح للسيرة الذاتية", "تجهيز المقابلات"]
        : ["Show fully funded scholarships", "Migration to Canada", "CV writing tips", "Interview prep"];
  }

  const related = await db
    .select()
    .from(opportunitiesTable)
    .where(
      or(
        ilike(opportunitiesTable.title, `%${message}%`),
        ilike(opportunitiesTable.titleAr, `%${message}%`),
        ilike(opportunitiesTable.field, `%${message}%`),
        ilike(opportunitiesTable.country, `%${message}%`),
        ilike(opportunitiesTable.summary, `%${message}%`),
      )!,
    )
    .orderBy(desc(opportunitiesTable.featured))
    .limit(3);

  res.json({
    reply,
    conversationId,
    suggestions,
    relatedOpportunities: related.map((r) => ({
      id: r.id,
      type: r.type,
      title: r.title,
      titleAr: r.titleAr,
      organization: r.organization ?? undefined,
      organizationAr: r.organizationAr ?? undefined,
      country: r.country,
      countryAr: r.countryAr ?? undefined,
      countryCode: r.countryCode,
      summary: r.summary,
      summaryAr: r.summaryAr,
      fundingType: r.fundingType,
      deadline: r.deadline,
      degreeLevel: r.degreeLevel,
      field: r.field,
      fieldAr: r.fieldAr ?? undefined,
      duration: r.duration ?? undefined,
      language: r.language ?? undefined,
      imageUrl: r.imageUrl ?? undefined,
      tags: r.tags ?? [],
      featured: r.featured ?? false,
      difficulty: r.difficulty ?? undefined,
    })),
  });
});

export default router;
