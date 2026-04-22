import { Link } from "wouter";
import { useT } from "@/lib/i18n";
import { useGetUpcomingDeadlines, useGetFeaturedOpportunities } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Calendar, Sparkles } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { ar as arLocale } from "date-fns/locale";

interface NotifItem {
  id: string;
  type: "deadline" | "featured";
  title: string;
  subtitle: string;
  badge: string;
  urgent: boolean;
  link: string;
}

export default function Notifications() {
  const { t, lang } = useT();
  const deadlines = useGetUpcomingDeadlines();
  const featured = useGetFeaturedOpportunities();

  const items: NotifItem[] = [];

  for (const f of (featured.data ?? []).slice(0, 4)) {
    items.push({
      id: `f-${f.id}`,
      type: "featured",
      title: t("notifNewFeatured"),
      subtitle: lang === "ar" ? f.titleAr : f.title,
      badge: lang === "ar" ? "مميزة" : "Featured",
      urgent: false,
      link: `/opportunities/${f.id}`,
    });
  }
  for (const d of (deadlines.data ?? []).slice(0, 8)) {
    const days = differenceInDays(parseISO(d.deadline), new Date());
    if (days < 0 || days > 60) continue;
    items.push({
      id: `d-${d.opportunityId}`,
      type: "deadline",
      title: t("notifDeadlineSoon"),
      subtitle: `${lang === "ar" ? d.titleAr : d.title} · ${format(parseISO(d.deadline), "PP", { locale: lang === "ar" ? arLocale : undefined })}`,
      badge: `${days} ${t("daysLeft")}`,
      urgent: days < 30,
      link: `/opportunities/${d.opportunityId}`,
    });
  }

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2 flex items-center gap-3">
          <Bell className="size-8 text-[hsl(42,88%,58%)]" />
          {t("notificationsTitle")}
        </h1>
        <p className="text-muted-foreground">{t("notificationsSubtitle")}</p>
      </div>

      <Card className="divide-y divide-border">
        {items.map((it) => (
          <Link key={it.id} href={it.link}>
            <a className="flex items-start gap-3 p-4 hover-elevate" data-testid={`notif-${it.id}`}>
              <div className="size-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                {it.type === "deadline" ? <Calendar className="size-5" /> : <Sparkles className="size-5 text-[hsl(42,88%,58%)]" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{it.title}</div>
                <div className="text-sm text-muted-foreground truncate">{it.subtitle}</div>
              </div>
              <Badge variant={it.urgent ? "destructive" : "secondary"} className="shrink-0">{it.badge}</Badge>
            </a>
          </Link>
        ))}
        {items.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground">—</div>}
      </Card>
    </div>
  );
}
