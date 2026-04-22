import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useT, pickLocalized } from "@/lib/i18n";
import {
  useGetFeaturedOpportunities,
  useGetTrendingOpportunities,
  useGetRecommendedOpportunities,
  useGetUpcomingDeadlines,
  useGetStatsOverview,
  useGetStatsBreakdown,
  useListResources,
  useListSaved,
  getGetRecommendedOpportunitiesQueryKey,
} from "@workspace/api-client-react";
import { OpportunityCard } from "@/components/OpportunityCard";
import { Search, ArrowRight, Sparkles, MessageCircle, GraduationCap, Globe2, TrendingUp, Award, Calendar, BookOpen } from "lucide-react";
import { useState } from "react";
import { useClientId, useInterests } from "@/hooks/useClientId";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, Legend } from "recharts";
import { format, parseISO, differenceInDays } from "date-fns";
import { ar as arLocale } from "date-fns/locale";

export default function Home() {
  const { t, lang } = useT();
  const [, setLocation] = useLocation();
  const clientId = useClientId();
  const { interests } = useInterests();
  const [q, setQ] = useState("");

  const featured = useGetFeaturedOpportunities();
  const trending = useGetTrendingOpportunities();
  const recommended = useGetRecommendedOpportunities(
    { interests: interests.join(",") || undefined },
    { query: { queryKey: getGetRecommendedOpportunitiesQueryKey({ interests: interests.join(",") || undefined }) } },
  );
  const deadlines = useGetUpcomingDeadlines();
  const stats = useGetStatsOverview();
  const breakdown = useGetStatsBreakdown();
  const resources = useListResources();
  const saved = useListSaved({ clientId }, { query: { enabled: !!clientId } });
  const savedIds = new Set((saved.data ?? []).map((o) => o.id));

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLocation(`/search${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  };

  const COLORS = ["hsl(220 47% 22%)", "hsl(42 88% 58%)", "hsl(178 60% 38%)", "hsl(14 80% 55%)", "hsl(264 50% 50%)"];

  return (
    <div>
      <section className="relative overflow-hidden hero-gradient text-white">
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(ellipse at top right, hsl(42 88% 58% / 0.4), transparent 60%)" }} />
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at bottom left, hsl(178 60% 50% / 0.5), transparent 60%)" }} />

        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <Badge className="bg-white/15 backdrop-blur border-white/20 text-white mb-5 gap-1.5">
              <Sparkles className="size-3.5" />
              {lang === "ar" ? "ثنائي اللغة • مجاني • محدّث أسبوعياً" : "Bilingual • Free • Updated weekly"}
            </Badge>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold leading-[1.1] mb-5">
              {t("heroTitle")}
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8 leading-relaxed">{t("heroSubtitle")}</p>

            <form onSubmit={onSearch} className="flex flex-col sm:flex-row gap-2 max-w-2xl">
              <div className="flex-1 relative">
                <Search className={`absolute top-1/2 -translate-y-1/2 size-4 text-muted-foreground ${lang === "ar" ? "right-3" : "left-3"}`} />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className={`h-12 bg-white text-foreground ${lang === "ar" ? "pr-10" : "pl-10"}`}
                  data-testid="input-hero-search"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 gap-2 bg-[hsl(42,88%,58%)] hover:bg-[hsl(42,88%,52%)] text-[hsl(220,47%,12%)]" data-testid="button-hero-search">
                <Search className="size-4" />
                {t("searchCta")}
              </Button>
            </form>

            <div className="flex flex-wrap gap-3 mt-6">
              <Link href="/search">
                <Button variant="outline" size="lg" className="gap-2 bg-white/10 backdrop-blur border-white/20 text-white hover:bg-white/20" data-testid="button-explore">
                  {t("heroCtaPrimary")}
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </Button>
              </Link>
              <Link href="/chat">
                <Button variant="ghost" size="lg" className="gap-2 text-white hover:bg-white/10" data-testid="button-chat">
                  <MessageCircle className="size-4" />
                  {t("heroCtaSecondary")}
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {stats.data && (
        <section className="border-y border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-6 gap-4">
            <StatCard icon={GraduationCap} label={t("totalOpportunities")} value={stats.data.totalOpportunities} />
            <StatCard icon={Globe2} label={t("countries")} value={stats.data.totalCountries} />
            <StatCard icon={Award} label={t("scholarships")} value={stats.data.totalScholarships} />
            <StatCard icon={TrendingUp} label={t("migration")} value={stats.data.totalMigration} />
            <StatCard icon={Sparkles} label={t("totalApplicants")} value={stats.data.totalApplicants} />
            <StatCard icon={Calendar} label={t("successStories")} value={stats.data.successStories} />
          </div>
        </section>
      )}

      <Section title={t("featured")} link="/search?type=scholarship">
        <Grid>
          {featured.data?.slice(0, 4).map((o) => (
            <OpportunityCard key={o.id} opp={o} isSaved={savedIds.has(o.id)} />
          ))}
        </Grid>
      </Section>

      {breakdown.data && (
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12 grid lg:grid-cols-2 gap-8">
          <Card className="p-6">
            <h3 className="font-display text-xl font-bold mb-4">{t("byField")}</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={breakdown.data.byField}>
                <XAxis dataKey={lang === "ar" ? "labelAr" : "label"} stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
                <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
                <RTooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                <Bar dataKey="count" fill="hsl(220 47% 22%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card className="p-6">
            <h3 className="font-display text-xl font-bold mb-4">{t("byRegion")}</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={breakdown.data.byRegion}
                  dataKey="count"
                  nameKey={lang === "ar" ? "labelAr" : "label"}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={(d) => `${d[lang === "ar" ? "labelAr" : "label"]}`}
                >
                  {breakdown.data.byRegion.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <RTooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </section>
      )}

      <Section title={t("recommended")} link="/profile">
        <Grid>
          {(recommended.data ?? []).slice(0, 4).map((o) => (
            <OpportunityCard key={o.id} opp={o} isSaved={savedIds.has(o.id)} />
          ))}
        </Grid>
      </Section>

      <Section title={t("trending")} link="/search?sort=popular">
        <Grid>
          {trending.data?.slice(0, 4).map((o) => (
            <OpportunityCard key={o.id} opp={o} isSaved={savedIds.has(o.id)} />
          ))}
        </Grid>
      </Section>

      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <SectionHeader title={t("upcomingDeadlines")} link="/calendar" />
        <Card className="overflow-hidden">
          <div className="divide-y divide-border">
            {deadlines.data?.slice(0, 6).map((d) => {
              const days = differenceInDays(parseISO(d.deadline), new Date());
              const title = lang === "ar" ? d.titleAr : d.title;
              const country = lang === "ar" ? (d.countryAr ?? d.country) : d.country;
              return (
                <Link key={d.opportunityId} href={`/opportunities/${d.opportunityId}`}>
                  <a className="flex items-center justify-between gap-4 p-4 hover-elevate" data-testid={`deadline-${d.opportunityId}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-10 rounded-md bg-muted flex items-center justify-center text-sm font-semibold shrink-0">
                        {format(parseISO(d.deadline), "dd", { locale: lang === "ar" ? arLocale : undefined })}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{title}</div>
                        <div className="text-xs text-muted-foreground">{country} · {format(parseISO(d.deadline), "MMM yyyy", { locale: lang === "ar" ? arLocale : undefined })}</div>
                      </div>
                    </div>
                    <Badge variant={days < 30 ? "destructive" : "secondary"} className="shrink-0">
                      {days} {t("daysLeft")}
                    </Badge>
                  </a>
                </Link>
              );
            })}
          </div>
        </Card>
      </section>

      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <SectionHeader title={t("resourcesHighlight")} link="/resources" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.data?.slice(0, 3).map((r) => (
            <Link key={r.id} href={`/resources/${r.id}`}>
              <a data-testid={`resource-${r.id}`}>
                <Card className="p-6 hover-elevate h-full">
                  <BookOpen className="size-6 text-[hsl(42,88%,58%)] mb-3" />
                  <h4 className="font-display font-bold text-lg mb-2">{pickLocalized(r, "title", lang)}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-3">{pickLocalized(r, "summary", lang)}</p>
                  <div className="mt-4 text-xs text-muted-foreground">{r.readMinutes} {t("readMin")}</div>
                </Card>
              </a>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-16">
        <Card className="p-8 md:p-12 hero-gradient text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at center, hsl(42 88% 58% / 0.5), transparent 60%)" }} />
          <div className="relative">
            <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-3">
              {lang === "ar" ? "احلم كبيراً. ابدأ اليوم." : "Dream big. Start today."}
            </h2>
            <p className="text-white/80 mb-6 max-w-xl mx-auto">
              {lang === "ar"
                ? "ScholarBot جاهز ليجيبك بأي لغة وفي أي وقت."
                : "ScholarBot is ready to answer any question, in any language, anytime."}
            </p>
            <Link href="/chat">
              <Button size="lg" className="bg-[hsl(42,88%,58%)] hover:bg-[hsl(42,88%,52%)] text-[hsl(220,47%,12%)] gap-2" data-testid="button-cta-chat">
                <MessageCircle className="size-4" />
                {t("heroCtaSecondary")}
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof GraduationCap; label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="size-10 rounded-lg bg-muted flex items-center justify-center mx-auto mb-2">
        <Icon className="size-5 text-[hsl(42,88%,58%)]" />
      </div>
      <div className="font-display text-2xl font-bold">{value.toLocaleString()}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function SectionHeader({ title, link }: { title: string; link?: string }) {
  const { t, lang } = useT();
  return (
    <div className="flex items-end justify-between mb-6">
      <h2 className="font-display text-2xl md:text-3xl font-extrabold">{title}</h2>
      {link && (
        <Link href={link}>
          <Button variant="ghost" size="sm" className="gap-1">
            {t("viewAll")}
            <ArrowRight className={`size-4 ${lang === "ar" ? "rotate-180" : ""}`} />
          </Button>
        </Link>
      )}
    </div>
  );
}

function Section({ title, link, children }: { title: string; link?: string; children: React.ReactNode }) {
  return (
    <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
      <SectionHeader title={title} link={link} />
      {children}
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{children}</div>;
}
