import { Link } from "wouter";
import { useT } from "@/lib/i18n";
import { useListCountries, useGetStatsBreakdown } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Globe2 } from "lucide-react";
import { motion } from "framer-motion";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, Cell } from "recharts";

export default function MapPage() {
  const { t, lang } = useT();
  const countries = useListCountries();
  const breakdown = useGetStatsBreakdown();

  const sorted = [...(countries.data ?? [])].sort((a, b) => b.count - a.count);
  const colors = ["hsl(220 47% 22%)", "hsl(42 88% 58%)", "hsl(178 60% 38%)", "hsl(14 80% 55%)", "hsl(264 50% 50%)"];

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2 flex items-center gap-3">
          <Globe2 className="size-8 text-[hsl(42,88%,58%)]" />
          {t("worldMapTitle")}
        </h1>
        <p className="text-muted-foreground">{t("worldMapSubtitle")}</p>
      </div>

      <div className="rounded-2xl map-grid-gradient p-8 mb-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle, hsl(42 88% 58% / 0.3) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="relative grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {sorted.map((c, i) => (
            <motion.div
              key={c.code}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
            >
              <Link href={`/search?country=${c.code}`}>
                <a data-testid={`country-${c.code}`}>
                  <Card className="p-4 hover-elevate text-center bg-white/95">
                    <div className="text-3xl mb-1">{c.flag}</div>
                    <div className="font-semibold text-sm leading-tight">{lang === "ar" ? c.nameAr : c.name}</div>
                    <div className="mt-2 flex justify-center gap-1 flex-wrap">
                      <Badge variant="secondary" className="text-xs">{c.count}</Badge>
                    </div>
                  </Card>
                </a>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {breakdown.data && (
        <Card className="p-6">
          <h3 className="font-display text-xl font-bold mb-4">{t("byRegion")}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={breakdown.data.byRegion} layout="vertical">
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey={lang === "ar" ? "labelAr" : "label"} stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 11 }} width={120} />
              <RTooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {breakdown.data.byRegion.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
