import { useParams } from "wouter";
import { useT, pickLocalized } from "@/lib/i18n";
import { useGetResource, getGetResourceQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function ResourceDetail() {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useT();
  const { data, isLoading } = useGetResource(id, { query: { queryKey: getGetResourceQueryKey(id), enabled: !!id } });

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-12 text-muted-foreground">{t("loading")}</div>;
  if (!data) return <div className="max-w-3xl mx-auto px-4 py-12">{t("error")}</div>;

  const title = pickLocalized(data, "title", lang);
  const summary = pickLocalized(data, "summary", lang);
  const content = pickLocalized(data, "content", lang);

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8">
      <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="gap-1.5 mb-4" data-testid="button-back">
        <ArrowLeft className={`size-4 ${lang === "ar" ? "rotate-180" : ""}`} />
        {t("back")}
      </Button>
      <Badge variant="secondary" className="mb-3 gap-1"><BookOpen className="size-3" /> {data.category}</Badge>
      <h1 className="font-display text-4xl font-extrabold mb-3 leading-tight">{title}</h1>
      <p className="text-lg text-muted-foreground mb-6">{summary}</p>
      <div className="text-sm text-muted-foreground border-y border-border py-3 mb-8">
        {data.readMinutes} {t("readMin")}
      </div>
      <article className="prose prose-lg dark:prose-invert max-w-none">
        {content.split("\n").filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
      </article>
    </div>
  );
}
