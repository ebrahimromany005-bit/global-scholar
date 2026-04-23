import { Link, useParams, useLocation } from "wouter";
import { useGetOpportunity, useGetAdmissionChance, useSaveOpportunity, useUnsaveOpportunity, useListSaved, useCreateApplication, getListSavedQueryKey, getListApplicationsQueryKey, getGetOpportunityQueryKey, getGetAdmissionChanceQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useT, pickLocalized, pickLocalizedArray, fundingLabel, typeLabel, statusLabel } from "@/lib/i18n";
import { useClientId } from "@/hooks/useClientId";
import { useQueryClient } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck, MapPin, Calendar, GraduationCap, ExternalLink, ArrowLeft, CheckCircle2, Users, TrendingUp } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { ar as arLocale } from "date-fns/locale";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export default function OpportunityDetail() {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useT();
  const [, setLocation] = useLocation();
  const clientId = useClientId();
  const qc = useQueryClient();

  const { data: opp, isLoading } = useGetOpportunity(id, { query: { queryKey: getGetOpportunityQueryKey(id), enabled: !!id } });
  const { data: chance } = useGetAdmissionChance(id, { query: { queryKey: getGetAdmissionChanceQueryKey(id), enabled: !!id } });
  const saved = useListSaved({ clientId }, { query: { enabled: !!clientId, queryKey: getListSavedQueryKey({ clientId }) } });
  const isSaved = !!saved.data?.some((o) => o.id === id);

  const save = useSaveOpportunity({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListSavedQueryKey({ clientId }) }) } });
  const unsave = useUnsaveOpportunity({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListSavedQueryKey({ clientId }) }) } });
  const createApp = useCreateApplication({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListApplicationsQueryKey({ clientId }) });
        toast({ title: lang === "ar" ? "تم تتبع الفرصة" : "Tracked!", description: lang === "ar" ? "تمت إضافتها إلى طلباتك." : "Added to your applications." });
        setTrackOpen(false);
        setLocation("/applications");
      },
    },
  });

  const [trackOpen, setTrackOpen] = useState(false);
  const [status, setStatus] = useState("interested");
  const [notes, setNotes] = useState("");

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-12 text-muted-foreground">{t("loading")}</div>;
  if (!opp) return <div className="max-w-4xl mx-auto px-4 py-12">{t("error")}</div>;

  const title = pickLocalized(opp, "title", lang);
  const country = pickLocalized(opp, "country", lang);
  const summary = pickLocalized(opp, "summary", lang);
  const description = pickLocalized(opp, "description", lang);
  const org = pickLocalized(opp, "organization", lang);
  const eligibility = pickLocalizedArray(opp, "eligibility", lang);
  const benefits = pickLocalizedArray(opp, "benefits", lang);
  const steps = pickLocalizedArray(opp, "applicationSteps", lang);
  const days = differenceInDays(parseISO(opp.deadline), new Date());

  const handleSave = () => {
    if (isSaved) unsave.mutate({ opportunityId: opp.id, params: { clientId } });
    else save.mutate({ data: { clientId, opportunityId: opp.id } });
  };

  const handleTrack = () => {
    createApp.mutate({ data: { clientId, opportunityId: opp.id, status: status as never, notes: notes || undefined } });
  };

  const chanceColor = chance?.level === "high" ? "hsl(178 60% 38%)" : chance?.level === "moderate" ? "hsl(42 88% 58%)" : "hsl(14 80% 55%)";

  return (
    <div>
      <section className="hero-gradient text-white">
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-10">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="text-white/80 hover:bg-white/10 mb-4 gap-1.5" data-testid="button-back">
            <ArrowLeft className={`size-4 ${lang === "ar" ? "rotate-180" : ""}`} />
            {t("back")}
          </Button>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge className="bg-white/15 backdrop-blur border-white/20 text-white">{typeLabel(opp.type, lang)}</Badge>
            <Badge className="bg-[hsl(42,88%,58%)] text-[hsl(220,47%,12%)]">{fundingLabel(opp.fundingType, lang)}</Badge>
            {opp.featured && <Badge variant="secondary">{lang === "ar" ? "مميزة" : "Featured"}</Badge>}
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-extrabold leading-tight mb-3">{title}</h1>
          {org && <p className="text-white/70 mb-2">{org}</p>}
          <p className="text-lg text-white/90 max-w-3xl">{summary}</p>

          <div className="flex flex-wrap gap-4 mt-6 text-sm text-white/80">
            <span className="flex items-center gap-1.5"><MapPin className="size-4" /> {country}</span>
            <span className="flex items-center gap-1.5"><GraduationCap className="size-4" /> {pickLocalized(opp, "field", lang)}</span>
            <span className="flex items-center gap-1.5"><Calendar className="size-4" /> {format(parseISO(opp.deadline), "PP", { locale: lang === "ar" ? arLocale : undefined })}</span>
            {opp.duration && <span>{t("duration")}: {opp.duration}</span>}
          </div>

          <div className="flex flex-wrap gap-2 mt-6">
            <Dialog open={trackOpen} onOpenChange={setTrackOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-[hsl(42,88%,58%)] hover:bg-[hsl(42,88%,52%)] text-[hsl(220,47%,12%)] gap-2" data-testid="button-track">
                  <CheckCircle2 className="size-4" />
                  {t("trackThis")}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t("trackThis")}</DialogTitle>
                  <DialogDescription>{title}</DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t("status")}</label>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["interested", "preparing", "submitted", "interview", "accepted", "rejected"].map((s) => (
                          <SelectItem key={s} value={s}>{statusLabel(s, lang)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">{t("notes")}</label>
                    <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setTrackOpen(false)}>{t("cancel")}</Button>
                  <Button onClick={handleTrack} data-testid="button-confirm-track">{t("save_action")}</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button size="lg" variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 gap-2" onClick={handleSave} data-testid="button-save-detail">
              {isSaved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
              {isSaved ? t("saved") : t("save")}
            </Button>

            {opp.officialUrl && (
              <a href={opp.officialUrl} target="_blank" rel="noreferrer noopener">
                <Button size="lg" variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 gap-2" data-testid="button-official">
                  <ExternalLink className="size-4" />
                  {t("applyNow")}
                </Button>
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 lg:px-8 py-10 grid lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-8">
          {description && (
            <div>
              <h2 className="font-display text-2xl font-bold mb-3">{lang === "ar" ? "نظرة عامة" : "About this opportunity"}</h2>
              <p className="text-muted-foreground leading-relaxed">{description}</p>
            </div>
          )}

          {eligibility.length > 0 && (
            <DetailList title={t("eligibility")} items={eligibility} />
          )}
          {benefits.length > 0 && (
            <DetailList title={t("benefits")} items={benefits} accent />
          )}
          {opp.requiredDocuments && opp.requiredDocuments.length > 0 && (
            <DetailList title={t("requiredDocuments")} items={opp.requiredDocuments} />
          )}
          {steps.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold mb-4">{t("applicationSteps")}</h2>
              <ol className="space-y-3">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <div className="size-7 rounded-full bg-[hsl(220,47%,16%)] text-white flex items-center justify-center text-sm font-semibold shrink-0">{i + 1}</div>
                    <p className="pt-0.5">{s}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          {chance && (
            <Card className="p-5">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><TrendingUp className="size-4" /> {t("admissionChance")}</h3>
              <div className="relative h-3 bg-muted rounded-full overflow-hidden mb-2">
                <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${chance.score}%`, background: chanceColor }} />
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl font-bold" style={{ color: chanceColor }}>{chance.score}%</span>
                <Badge variant="outline">{chance.level === "high" ? t("chanceHigh") : chance.level === "moderate" ? t("chanceModerate") : t("chanceLow")}</Badge>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1.5">
                {chance.factors.map((f, i) => <li key={i}>• {f}</li>)}
              </ul>
            </Card>
          )}

          <Card className="p-5 space-y-3">
            <Stat icon={Calendar} label={t("deadline")} value={format(parseISO(opp.deadline), "PP", { locale: lang === "ar" ? arLocale : undefined })} hint={`${days} ${t("daysLeft")}`} />
            <Stat icon={GraduationCap} label={t("degree")} value={opp.degreeLevel} />
            {opp.applicantsCount && (
              <Stat icon={Users} label={t("applicants")} value={opp.applicantsCount.toLocaleString()} />
            )}
            {opp.acceptanceRate ? (
              <Stat icon={TrendingUp} label={t("acceptanceRate")} value={`${Math.round(opp.acceptanceRate * 100)}%`} />
            ) : null}
          </Card>

          {opp.tags && opp.tags.length > 0 && (
            <Card className="p-5">
              <h3 className="font-semibold mb-2 text-sm">Tags</h3>
              <div className="flex flex-wrap gap-1.5">
                {opp.tags.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}
              </div>
            </Card>
          )}
        </aside>
      </section>
    </div>
  );
}

function DetailList({ title, items, accent }: { title: string; items: string[]; accent?: boolean }) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold mb-3">{title}</h2>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2.5">
            <CheckCircle2 className={`size-5 shrink-0 mt-0.5 ${accent ? "text-[hsl(178,60%,38%)]" : "text-[hsl(42,88%,58%)]"}`} />
            <span className="text-muted-foreground">{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stat({ icon: Icon, label, value, hint }: { icon: typeof Calendar; label: string; value: string; hint?: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="size-4 text-muted-foreground mt-0.5" />
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-semibold">{value}</div>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      </div>
    </div>
  );
}
