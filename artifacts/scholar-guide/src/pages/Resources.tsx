import { useState } from "react";
import { Link } from "wouter";
import { useT, pickLocalized } from "@/lib/i18n";
import { useListResources } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Briefcase, Users, MapPin, FileCheck, Globe, DollarSign } from "lucide-react";
import { motion } from "framer-motion";

const CATS = [
  { v: "all", k: "filterAll" as const, icon: BookOpen },
  { v: "cv", k: "catCv" as const, icon: Briefcase },
  { v: "interview", k: "catInterview" as const, icon: Users },
  { v: "country-selection", k: "catCountry" as const, icon: MapPin },
  { v: "visa", k: "catVisa" as const, icon: FileCheck },
  { v: "language", k: "catLanguage" as const, icon: Globe },
  { v: "finance", k: "catFinance" as const, icon: DollarSign },
];

export default function Resources() {
  const { t, lang } = useT();
  const [cat, setCat] = useState("all");
  const { data } = useListResources(cat === "all" ? {} : { category: cat });

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">{t("resourcesTitle")}</h1>
        <p className="text-muted-foreground">{t("resourcesSubtitle")}</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4">
        {CATS.map((c) => {
          const Icon = c.icon;
          return (
            <Button
              key={c.v}
              variant={cat === c.v ? "default" : "outline"}
              size="sm"
              onClick={() => setCat(c.v)}
              className="gap-1.5 shrink-0"
              data-testid={`button-cat-${c.v}`}
            >
              <Icon className="size-3.5" />
              {t(c.k)}
            </Button>
          );
        })}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data?.map((r, i) => (
          <motion.div key={r.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Link href={`/resources/${r.id}`}>
              <a data-testid={`resource-card-${r.id}`}>
                <Card className="p-6 hover-elevate h-full flex flex-col">
                  <Badge variant="secondary" className="self-start mb-3">{r.category}</Badge>
                  <h3 className="font-display font-bold text-xl mb-2 leading-tight">{pickLocalized(r, "title", lang)}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">{pickLocalized(r, "summary", lang)}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{r.readMinutes} {t("readMin")}</span>
                    <span className="font-semibold text-[hsl(42,88%,58%)]">{t("open")} →</span>
                  </div>
                </Card>
              </a>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
