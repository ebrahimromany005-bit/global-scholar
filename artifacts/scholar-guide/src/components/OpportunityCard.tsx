import { Link } from "wouter";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck, MapPin, Calendar, GraduationCap, Sparkles } from "lucide-react";
import { useT, pickLocalized, fundingLabel, typeLabel } from "@/lib/i18n";
import { useSaveOpportunity, useUnsaveOpportunity, getListSavedQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useClientId } from "@/hooks/useClientId";
import { format, parseISO, differenceInDays } from "date-fns";
import { ar as arLocale } from "date-fns/locale";

interface Opp {
  id: string;
  type: string;
  title: string;
  titleAr: string;
  organization?: string;
  organizationAr?: string;
  country: string;
  countryAr?: string;
  countryCode: string;
  summary: string;
  summaryAr: string;
  fundingType: string;
  deadline: string;
  degreeLevel: string;
  field: string;
  fieldAr?: string;
  duration?: string;
  imageUrl?: string;
  tags?: string[];
  featured?: boolean;
  difficulty?: string;
}

export function OpportunityCard({ opp, isSaved = false, compact = false }: { opp: Opp; isSaved?: boolean; compact?: boolean }) {
  const { t, lang } = useT();
  const clientId = useClientId();
  const qc = useQueryClient();

  const save = useSaveOpportunity({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListSavedQueryKey({ clientId }) }),
    },
  });
  const unsave = useUnsaveOpportunity({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListSavedQueryKey({ clientId }) }),
    },
  });

  const title = pickLocalized(opp, "title", lang);
  const country = pickLocalized(opp, "country", lang);
  const summary = pickLocalized(opp, "summary", lang);
  const org = pickLocalized(opp, "organization", lang);
  const field = pickLocalized(opp, "field", lang);

  const days = differenceInDays(parseISO(opp.deadline), new Date());
  const dateLabel = format(parseISO(opp.deadline), "PP", { locale: lang === "ar" ? arLocale : undefined });

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!clientId) return;
    if (isSaved) {
      unsave.mutate({ opportunityId: opp.id, params: { clientId } });
    } else {
      save.mutate({ data: { clientId, opportunityId: opp.id } });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
    >
      <Link href={`/opportunities/${opp.id}`}>
        <a className="block h-full" data-testid={`card-opportunity-${opp.id}`}>
          <Card className="overflow-hidden h-full hover-elevate flex flex-col group">
            <div className={`relative ${compact ? "h-32" : "h-44"} overflow-hidden hero-gradient`}>
              <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ background: "radial-gradient(circle at top right, hsl(42 88% 58%), transparent 60%)" }} />
              <div className="absolute inset-0 p-4 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <Badge className="bg-white/15 backdrop-blur border-white/20 text-white hover:bg-white/20">
                    {typeLabel(opp.type, lang)}
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleSave}
                    className="h-8 w-8 bg-white/15 backdrop-blur hover:bg-white/25 text-white"
                    data-testid={`button-save-${opp.id}`}
                  >
                    {isSaved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
                  </Button>
                </div>
                <div className="space-y-1">
                  {opp.featured && (
                    <Badge variant="secondary" className="gap-1 text-xs">
                      <Sparkles className="size-3" /> {lang === "ar" ? "مميزة" : "Featured"}
                    </Badge>
                  )}
                  <div className="flex items-center gap-1.5 text-white/90 text-xs">
                    <MapPin className="size-3.5" />
                    {country}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 flex flex-col gap-3 flex-1">
              <div>
                <h3 className="font-display font-bold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                  {title}
                </h3>
                {org && <p className="text-xs text-muted-foreground mt-1">{org}</p>}
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{summary}</p>

              <div className="flex flex-wrap gap-1.5 text-xs">
                <Badge variant="outline" className="gap-1">
                  <GraduationCap className="size-3" /> {field}
                </Badge>
                <Badge variant="outline">{fundingLabel(opp.fundingType, lang)}</Badge>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div className="flex items-center gap-1.5 text-xs">
                  <Calendar className="size-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">{dateLabel}</span>
                </div>
                {days >= 0 && (
                  <Badge variant={days < 30 ? "destructive" : "secondary"} className="text-xs">
                    {days === 0 ? t("today") : `${days} ${t("daysLeft")}`}
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        </a>
      </Link>
    </motion.div>
  );
}
