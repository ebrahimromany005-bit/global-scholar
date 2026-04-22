import { Link } from "wouter";
import { useT } from "@/lib/i18n";
import { useGetUpcomingDeadlines } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { ar as arLocale } from "date-fns/locale";

export default function CalendarPage() {
  const { t, lang } = useT();
  const { data } = useGetUpcomingDeadlines();

  const grouped = (data ?? []).reduce<Record<string, typeof data>>((acc, d) => {
    const key = format(parseISO(d.deadline), "yyyy-MM");
    (acc[key] ??= []).push(d);
    return acc;
  }, {});

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2 flex items-center gap-3">
          <CalendarDays className="size-8 text-[hsl(42,88%,58%)]" />
          {t("calendarTitle")}
        </h1>
        <p className="text-muted-foreground">{t("calendarSubtitle")}</p>
      </div>

      <div className="space-y-8">
        {Object.entries(grouped).map(([month, items]) => (
          <div key={month}>
            <h2 className="font-display text-xl font-bold mb-3 text-[hsl(42,88%,58%)]">
              {format(parseISO(`${month}-01`), "MMMM yyyy", { locale: lang === "ar" ? arLocale : undefined })}
            </h2>
            <div className="border-l-2 border-border pl-4 space-y-3 rtl:border-l-0 rtl:border-r-2 rtl:pl-0 rtl:pr-4">
              {items?.map((d) => {
                const days = differenceInDays(parseISO(d.deadline), new Date());
                const title = lang === "ar" ? d.titleAr : d.title;
                const country = lang === "ar" ? (d.countryAr ?? d.country) : d.country;
                return (
                  <Link key={d.opportunityId} href={`/opportunities/${d.opportunityId}`}>
                    <a data-testid={`calendar-item-${d.opportunityId}`}>
                      <Card className="p-4 hover-elevate flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="size-12 rounded-lg bg-muted flex flex-col items-center justify-center shrink-0">
                            <div className="text-[10px] font-semibold uppercase text-muted-foreground">{format(parseISO(d.deadline), "MMM", { locale: lang === "ar" ? arLocale : undefined })}</div>
                            <div className="text-lg font-bold leading-none">{format(parseISO(d.deadline), "dd")}</div>
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{title}</div>
                            <div className="text-xs text-muted-foreground">{country}</div>
                          </div>
                        </div>
                        <Badge variant={days < 30 ? "destructive" : "secondary"} className="shrink-0">{days} {t("daysLeft")}</Badge>
                      </Card>
                    </a>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
