import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useListOpportunities, useListCountries, useListSaved, getListSavedQueryKey } from "@workspace/api-client-react";
import { OpportunityCard } from "@/components/OpportunityCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useT } from "@/lib/i18n";
import { useClientId } from "@/hooks/useClientId";
import { Search as SearchIcon, Filter, Lock, X } from "lucide-react";

const FIELDS = ["Engineering", "Computer Science", "Medicine", "Business", "Sciences", "Social Sciences", "Education", "Other"];
const DEGREES = ["Bachelor", "Master", "PhD", "Work Visa", "Migration", "Any"];
const FUNDING = ["full", "partial", "tuition", "stipend", "visa", "work"];
const LANGS = ["English", "Arabic", "French", "German", "Japanese", "Korean", "Spanish"];

export default function SearchPage() {
  const { t, lang } = useT();
  const [location, setLocation] = useLocation();
  const clientId = useClientId();
  const countries = useListCountries();
  const saved = useListSaved({ clientId }, { query: { enabled: !!clientId, queryKey: getListSavedQueryKey({ clientId }) } });
  const savedIds = new Set((saved.data ?? []).map((o) => o.id));

  const initialParams = useMemo(() => {
    const sp = new URLSearchParams(location.includes("?") ? location.split("?")[1] : window.location.search);
    return {
      q: sp.get("q") ?? "",
      type: sp.get("type") ?? "all",
      country: sp.get("country") ?? "all",
      field: sp.get("field") ?? "all",
      degreeLevel: sp.get("degreeLevel") ?? "all",
      fundingType: sp.get("fundingType") ?? "all",
      language: sp.get("language") ?? "all",
      sort: sp.get("sort") ?? "recent",
    };
  }, []);

  const [filters, setFilters] = useState(initialParams);
  const [offset, setOffset] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setOffset(0);
  }, [filters]);

  const params = useMemo(() => {
    const p: Record<string, string | number> = { limit: 12, offset };
    if (filters.q) p.q = filters.q;
    if (filters.type !== "all") p.type = filters.type;
    if (filters.country !== "all") p.country = filters.country;
    if (filters.field !== "all") p.field = filters.field;
    if (filters.degreeLevel !== "all") p.degreeLevel = filters.degreeLevel;
    if (filters.fundingType !== "all") p.fundingType = filters.fundingType;
    if (filters.language !== "all") p.language = filters.language;
    if (filters.sort) p.sort = filters.sort;
    return p;
  }, [filters, offset]);

  const { data, isLoading } = useListOpportunities(params as never);

  const set = (k: keyof typeof filters, v: string) => setFilters((f) => ({ ...f, [k]: v }));
  const reset = () =>
    setFilters({ q: "", type: "all", country: "all", field: "all", degreeLevel: "all", fundingType: "all", language: "all", sort: "recent" });

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">{t("navSearch")}</h1>
        <p className="text-muted-foreground">{lang === "ar" ? "ابحث وصفّ الفرص حسب احتياجاتك" : "Find and filter opportunities to match your goals"}</p>
      </div>

      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <SearchIcon className={`absolute top-1/2 -translate-y-1/2 size-4 text-muted-foreground ${lang === "ar" ? "right-3" : "left-3"}`} />
          <Input
            value={filters.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder={t("searchPlaceholder")}
            className={`h-11 ${lang === "ar" ? "pr-10" : "pl-10"}`}
            data-testid="input-search"
          />
        </div>
        <Button variant="outline" className="gap-2 lg:hidden" onClick={() => setShowFilters((s) => !s)}>
          <Filter className="size-4" />
        </Button>
      </div>

      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        <aside className={`space-y-4 ${showFilters ? "block" : "hidden lg:block"}`}>
          <Card className="p-4 space-y-4">
            <FilterBlock label={t("filterType")}>
              <Select value={filters.type} onValueChange={(v) => set("type", v)}>
                <SelectTrigger data-testid="select-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filterAll")}</SelectItem>
                  <SelectItem value="scholarship">{t("typeScholarship")}</SelectItem>
                  <SelectItem value="migration">{t("typeMigration")}</SelectItem>
                </SelectContent>
              </Select>
            </FilterBlock>

            <FilterBlock label={t("filterCountry")}>
              <Select value={filters.country} onValueChange={(v) => set("country", v)}>
                <SelectTrigger data-testid="select-country"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filterAll")}</SelectItem>
                  {countries.data?.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {lang === "ar" ? c.nameAr : c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FilterBlock>

            <FilterBlock label={t("filterField")}>
              <Select value={filters.field} onValueChange={(v) => set("field", v)}>
                <SelectTrigger data-testid="select-field"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filterAll")}</SelectItem>
                  {FIELDS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </FilterBlock>

            <FilterBlock label={t("filterDegree")}>
              <Select value={filters.degreeLevel} onValueChange={(v) => set("degreeLevel", v)}>
                <SelectTrigger data-testid="select-degree"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filterAll")}</SelectItem>
                  {DEGREES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </FilterBlock>

            <FilterBlock label={t("filterFunding")}>
              <Select value={filters.fundingType} onValueChange={(v) => set("fundingType", v)}>
                <SelectTrigger data-testid="select-funding"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filterAll")}</SelectItem>
                  {FUNDING.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </FilterBlock>

            <FilterBlock label={t("filterLanguage")}>
              <Select value={filters.language} onValueChange={(v) => set("language", v)}>
                <SelectTrigger data-testid="select-language"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("filterAll")}</SelectItem>
                  {LANGS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
            </FilterBlock>

            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="w-full flex items-center justify-between text-xs text-muted-foreground p-2 rounded-md border border-dashed">
                  <span>{lang === "ar" ? "تصفية متقدمة بالذكاء الاصطناعي" : "AI-powered smart filters"}</span>
                  <Lock className="size-3" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{t("premiumSoon")}</TooltipContent>
            </Tooltip>

            <Button variant="outline" className="w-full gap-2" onClick={reset} data-testid="button-clear-filters">
              <X className="size-4" />
              {t("clearFilters")}
            </Button>
          </Card>
        </aside>

        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm text-muted-foreground">
              {data ? `${data.total} ${t("resultsCount")}` : t("loading")}
            </div>
            <Select value={filters.sort} onValueChange={(v) => set("sort", v)}>
              <SelectTrigger className="w-44" data-testid="select-sort"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">{t("sortRecent")}</SelectItem>
                <SelectItem value="deadline">{t("sortDeadline")}</SelectItem>
                <SelectItem value="popular">{t("sortPopular")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isLoading ? (
            <div className="text-center py-20 text-muted-foreground">{t("loading")}</div>
          ) : !data?.items.length ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">{t("noResults")}</p>
              <Button variant="outline" onClick={reset}>{t("clearFilters")}</Button>
            </Card>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {data.items.map((o) => (
                  <OpportunityCard key={o.id} opp={o} isSaved={savedIds.has(o.id)} />
                ))}
              </div>
              {data.total > 12 && (
                <div className="flex justify-center gap-2 mt-8">
                  <Button variant="outline" disabled={offset === 0} onClick={() => setOffset((o) => Math.max(0, o - 12))}>
                    {lang === "ar" ? "السابق" : "Previous"}
                  </Button>
                  <Badge variant="secondary" className="px-4 py-2">{Math.floor(offset / 12) + 1} / {Math.ceil(data.total / 12)}</Badge>
                  <Button variant="outline" disabled={offset + 12 >= data.total} onClick={() => setOffset((o) => o + 12)}>
                    {lang === "ar" ? "التالي" : "Next"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
