import { useT } from "@/lib/i18n";
import { useClientId, useInterests } from "@/hooks/useClientId";
import { useListSaved, useListCountries, useGetStatsBreakdown, getListSavedQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OpportunityCard } from "@/components/OpportunityCard";
import { User, Globe, Lock, Bookmark } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function Profile() {
  const { t, lang, toggleLang } = useT();
  const clientId = useClientId();
  const { interests, toggle } = useInterests();
  const saved = useListSaved({ clientId }, { query: { enabled: !!clientId, queryKey: getListSavedQueryKey({ clientId }) } });
  const countries = useListCountries();
  const breakdown = useGetStatsBreakdown();

  const fieldOptions = (breakdown.data?.byField ?? []).map((f) => ({ value: f.label, label: lang === "ar" ? f.labelAr : f.label }));
  const countryOptions = (countries.data ?? []).map((c) => ({ value: c.code, label: lang === "ar" ? c.nameAr : c.name }));

  const showComingSoon = () => toast({ title: t("comingSoon") });

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8 space-y-8">
      <Card className="p-6 flex items-center gap-4">
        <div className="size-16 rounded-full bg-muted flex items-center justify-center"><User className="size-8" /></div>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold">{t("guestMode")}</h1>
          <p className="text-sm text-muted-foreground">{t("guestNotice")}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={showComingSoon} data-testid="button-signin">{t("signIn")}</Button>
          <Button onClick={showComingSoon} data-testid="button-signup">{t("signUp")}</Button>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-xl font-bold mb-1">{t("yourInterests")}</h2>
        <p className="text-sm text-muted-foreground mb-4">{t("interestsHint")}</p>
        <div className="space-y-4">
          <div>
            <h4 className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{t("filterField")}</h4>
            <div className="flex flex-wrap gap-2">
              {fieldOptions.map((f) => (
                <Badge
                  key={f.value}
                  variant={interests.includes(f.value) ? "default" : "outline"}
                  className="cursor-pointer hover-elevate"
                  onClick={() => toggle(f.value)}
                  data-testid={`interest-field-${f.value}`}
                >
                  {f.label}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-xs uppercase tracking-wide text-muted-foreground mb-2">{t("filterCountry")}</h4>
            <div className="flex flex-wrap gap-2">
              {countryOptions.slice(0, 12).map((c) => (
                <Badge
                  key={c.value}
                  variant={interests.includes(c.value) ? "default" : "outline"}
                  className="cursor-pointer hover-elevate"
                  onClick={() => toggle(c.value)}
                  data-testid={`interest-country-${c.value}`}
                >
                  {c.label}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2"><Globe className="size-5" /> {t("appearance")}</h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold">{lang === "ar" ? "العربية" : "English"}</div>
            <div className="text-xs text-muted-foreground">{lang === "ar" ? "اضغط للتبديل إلى الإنجليزية" : "Tap to switch to Arabic"}</div>
          </div>
          <Button variant="outline" onClick={toggleLang}>{lang === "ar" ? "EN" : "العربية"}</Button>
        </div>
        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{t("appVersion")}</span>
          <Badge variant="secondary">1.0.0 · {t("free")}</Badge>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2"><Bookmark className="size-5" /> {t("savedOpportunities")}</h2>
        {!saved.data?.length ? (
          <p className="text-sm text-muted-foreground">{t("noSavedYet")}</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {saved.data.map((o) => <OpportunityCard key={o.id} opp={o} isSaved compact />)}
          </div>
        )}
      </Card>

      <div className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
        <Lock className="size-3" /> {t("premiumNotice")}
      </div>
    </div>
  );
}
