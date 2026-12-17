import { AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BRAND } from "@/config/brand";
import { useI18n } from "@/lib/i18n";

export type LegalKind = "privacy" | "terms" | "disclaimer";

const copy = {
  privacy: {
    he: [
      [
        "איזה מידע נקלט",
        "הכלי מקבל פרטי תיק, פרטי קשר ומסמכים פיננסיים שאתם מעלים מרצונכם לצורך הפקת דו״ח ההכנסות והוצאות. אין צורך לפתוח חשבון משתמש.",
      ],
      [
        "אין שמירת מידע",
        "המידע והקבצים נשמרים בזיכרון הדף בלבד. איננו שומרים עותק של הדו״ח או המסמכים אצלנו. רענון או סגירת הדף מוחקים את המידע.",
      ],
      [
        "תזכורת (אופציונלי)",
        "רק אם תבקשו תזכורת להגשת הדו״ח הבא, נשמור את כתובת הדוא״ל ואת מועד התזכורת בלבד, לצורך שליחת הודעה אחת. הכתובת נמחקת מיד לאחר השליחה. שום מסמך או נתון מהדו״ח אינו נשמר.",
      ],
      [
        "עיבוד אוטומטי",
        "המסמכים נקראים באופן אוטומטי, לרבות באמצעות שירותי עיבוד או בינה מלאכותית, אך ורק כדי לזהות נתונים ולהפיק את הדו״ח. במצב הדמו לא נשלחים מסמכים לשירות חיצוני.",
      ],
      [
        "שימוש ומכירה",
        "המידע אינו נמכר, אינו משמש לפרסום ואינו מנוצל למטרה אחרת מלבד הפקת הדו״ח וטיפול בתקלה שדיווחתם עליה.",
      ],
      [
        "אחריותכם",
        "העיבוד עלול לטעות. אתם אחראים לבדוק את כל הפרטים, לערוך מה שנדרש ולוודא שהדו״ח מדויק לפני הגשתו.",
      ],
    ],
    en: [
      [
        "Information received",
        "The tool receives case details, contact details and financial documents that you choose to upload to create an income and expense report. No user account is required.",
      ],
      [
        "No information storage",
        "Information and files live only in the page’s memory. We do not keep a copy of the report or documents. Refreshing or closing the page erases them.",
      ],
      [
        "Reminder (optional)",
        "Only if you ask for a reminder to submit your next report, we keep your email address and the reminder date, to send one message. The address is deleted right after it is sent. No document or report data is kept.",
      ],
      [
        "Automated processing",
        "Documents are processed automatically, including by automated or AI processing services, solely to detect information and create the report. In mock mode, documents are not sent to an external service.",
      ],
      [
        "Use and sale",
        "Information is not sold, used for advertising or used for any purpose other than creating the report and handling a problem you report.",
      ],
      [
        "Your responsibility",
        "Automated processing can make mistakes. You must check every detail, make corrections and confirm the report is accurate before submitting it.",
      ],
    ],
  },
  terms: {
    he: [
      [
        "מטרת השירות",
        `${BRAND.nameHe} הוא כלי טכני לסיוע בהכנת דו״ח הכנסות והוצאות. השירות אינו מגיש את הדו״ח עבורכם ואינו מייצג אתכם מול הממונה או בית המשפט.`,
      ],
      [
        "אין ייעוץ משפטי",
        "השימוש בכלי אינו ייעוץ משפטי, אינו תחליף לעורך דין ואינו יוצר יחסי עורך דין ולקוח.",
      ],
      [
        "דיוק ואחריות",
        "אתם אחראים באופן בלעדי למסמכים שתעלו, לנתונים שתזינו ולבדיקת הדו״ח. החברה או המשרד אינם אחראים לתוכן הדו״ח או להשלכות של מסירתו.",
      ],
      [
        "טעויות אפשריות",
        "זיהוי אוטומטי עלול לפספס מסמך, לשייך סכום באופן שגוי או לפרש טקסט שלא כהלכה. חובה לעבור על כל שורה לפני ההורדה וההגשה.",
      ],
      [
        "זמינות בתקופת ניסיון",
        "השירות מוצע כרגע ללא תשלום בתקופת הניסיון. ייתכנו שינויים, תקלות או הפסקות זמניות.",
      ],
    ],
    en: [
      [
        "Service purpose",
        `${BRAND.nameEn} is a technical tool that helps prepare an income and expense report. It does not submit the report for you or represent you before the trustee or court.`,
      ],
      [
        "No legal advice",
        "Using the tool is not legal advice, is no substitute for a lawyer and does not create a lawyer-client relationship.",
      ],
      [
        "Accuracy and responsibility",
        "You are solely responsible for uploaded documents, entered information and reviewing the report. The company or office is not responsible for its content or the consequences of submitting it.",
      ],
      [
        "Possible mistakes",
        "Automatic detection may miss a document, assign an amount incorrectly or misread text. You must review every line before downloading and submitting.",
      ],
      [
        "Testing availability",
        "The service is currently free during testing. Changes, faults or temporary interruptions may occur.",
      ],
    ],
  },
  disclaimer: {
    he: [
      [
        "כלי אוטומטי",
        "הדו״ח מופק אוטומטית על סמך מסמכים ונתונים שהוזנו. ייתכנו טעויות זיהוי, סיווג, חישוב או תרגום.",
      ],
      [
        "בדיקה חובה",
        "אין להסתמך על הדו״ח ללא בדיקה מלאה מול המסמכים המקוריים. כל שדה ניתן לעריכה, וסכום ריק מוצג כאפס.",
      ],
      [
        "אין אחריות לתוכן",
        "החברה, המשרד ומפעילי הכלי אינם אחראים למידע שמסרתם, לתוכן הדו״ח, להחלטות שתקבלו על סמכו או לתוצאות הגשתו.",
      ],
      [
        "אין ייעוץ או ייצוג",
        "המידע באתר כללי בלבד ואינו ייעוץ משפטי, פיננסי או חשבונאי. לקבלת ייעוץ המתאים לנסיבותיכם יש לפנות לבעל מקצוע מוסמך.",
      ],
      [
        "חתימה והגשה",
        "לפני ההגשה יש לוודא שהנוסח והדרישות העדכניים מתקיימים, ולחתום בכתב יד ולתארך את הדו״ח במקומות המיועדים.",
      ],
    ],
    en: [
      [
        "Automated tool",
        "The report is generated automatically from uploaded documents and entered information. Detection, classification, calculation or translation errors may occur.",
      ],
      [
        "Review required",
        "Do not rely on the report without checking it fully against the original documents. Every field is editable, and an empty amount becomes zero.",
      ],
      [
        "No responsibility for content",
        "The company, office and tool operators are not responsible for information you provide, the report’s content, decisions based on it or the outcome of submitting it.",
      ],
      [
        "No advice or representation",
        "Website information is general and is not legal, financial or accounting advice. Consult a qualified professional about your circumstances.",
      ],
      [
        "Signature and submission",
        "Before submission, confirm current requirements and sign and date the report by hand in the spaces provided.",
      ],
    ],
  },
} as const;

export function LegalPage({ kind }: { kind: LegalKind }) {
  const { language, t, brandName } = useI18n();
  const sections = copy[kind][language];
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
      <Badge className="gap-2 bg-warning px-3 py-1.5 text-warning-foreground">
        <AlertTriangle className="size-4" aria-hidden="true" />
        {t("draftLegal")}
      </Badge>
      <h1 className="mt-6 font-heading text-4xl font-bold text-primary sm:text-5xl">{t(kind)}</h1>
      <p className="mt-3 text-muted-foreground">{brandName}</p>
      <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
        {sections.map(([title, text]) => (
          <section
            key={title}
            className="border-b border-border py-6 first:pt-0 last:border-0 last:pb-0"
          >
            <h2 className="font-heading text-2xl font-bold text-primary">{title}</h2>
            <p className="mt-3 leading-8 text-foreground">{text}</p>
          </section>
        ))}
        <p className="mt-8 border-t border-border pt-6 text-sm text-muted-foreground">
          {t("contact")}: {BRAND.CONTACT_EMAIL}
        </p>
      </div>
    </article>
  );
}
