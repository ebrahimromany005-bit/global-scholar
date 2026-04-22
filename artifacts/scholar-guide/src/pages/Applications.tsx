import { useT, statusLabel } from "@/lib/i18n";
import { useClientId } from "@/hooks/useClientId";
import { useListApplications, useGetApplicationsSummary, useUpdateApplication, useDeleteApplication, getListApplicationsQueryKey, getGetApplicationsSummaryQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Trash2, Edit, ArrowRight, ClipboardList, CheckCircle2 } from "lucide-react";
import { format, parseISO, differenceInDays } from "date-fns";
import { ar as arLocale } from "date-fns/locale";

const STATUSES = ["interested", "preparing", "submitted", "interview", "accepted", "rejected"] as const;
type Status = (typeof STATUSES)[number];

const COL_COLOR: Record<Status, string> = {
  interested: "hsl(220 12% 60%)",
  preparing: "hsl(42 88% 58%)",
  submitted: "hsl(220 47% 40%)",
  interview: "hsl(264 50% 60%)",
  accepted: "hsl(178 60% 42%)",
  rejected: "hsl(14 70% 55%)",
};

export default function Applications() {
  const { t, lang } = useT();
  const clientId = useClientId();
  const qc = useQueryClient();
  const apps = useListApplications({ clientId }, { query: { enabled: !!clientId, queryKey: getListApplicationsQueryKey({ clientId }) } });
  const summary = useGetApplicationsSummary({ clientId }, { query: { enabled: !!clientId, queryKey: getGetApplicationsSummaryQueryKey({ clientId }) } });

  const updateApp = useUpdateApplication({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListApplicationsQueryKey({ clientId }) });
        qc.invalidateQueries({ queryKey: getGetApplicationsSummaryQueryKey({ clientId }) });
      },
    },
  });
  const deleteApp = useDeleteApplication({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListApplicationsQueryKey({ clientId }) });
        qc.invalidateQueries({ queryKey: getGetApplicationsSummaryQueryKey({ clientId }) });
      },
    },
  });

  const grouped = STATUSES.reduce<Record<Status, typeof apps.data>>((acc, s) => {
    acc[s] = (apps.data ?? []).filter((a) => a.status === s);
    return acc;
  }, {} as Record<Status, typeof apps.data>);

  const total = apps.data?.length ?? 0;
  const accepted = grouped.accepted?.length ?? 0;
  const inProgress = (grouped.preparing?.length ?? 0) + (grouped.submitted?.length ?? 0) + (grouped.interview?.length ?? 0);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">{t("myApplications")}</h1>
        <p className="text-muted-foreground">{lang === "ar" ? "تابع طلباتك خطوة بخطوة" : "Track every application from idea to admission."}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <SummaryCard label={t("totalApplications")} value={total} />
        <SummaryCard label={t("inProgress")} value={inProgress} />
        <SummaryCard label={t("successRate")} value={total ? `${Math.round((accepted / total) * 100)}%` : "—"} />
      </div>

      {!apps.data?.length ? (
        <Card className="p-12 text-center">
          <ClipboardList className="size-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">{t("noApplicationsYet")}</p>
          <Link href="/search">
            <Button className="gap-2" data-testid="button-find-opps">{t("addApp")} <ArrowRight className="size-4 rtl:rotate-180" /></Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {STATUSES.map((s) => (
            <Card key={s} className="overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between" style={{ borderTopColor: COL_COLOR[s], borderTopWidth: 3 }}>
                <h3 className="font-semibold">{statusLabel(s, lang)}</h3>
                <Badge variant="secondary">{grouped[s]?.length ?? 0}</Badge>
              </div>
              <div className="p-3 space-y-3 min-h-[120px]">
                {grouped[s]?.map((a) => (
                  <AppCard
                    key={a.id}
                    app={a}
                    onUpdate={(patch) => updateApp.mutate({ id: a.id, data: { clientId, ...patch } as never })}
                    onDelete={() => deleteApp.mutate({ id: a.id, params: { clientId } })}
                  />
                ))}
                {grouped[s]?.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">—</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {summary.data?.upcomingDeadlines && summary.data.upcomingDeadlines.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
            <CheckCircle2 className="size-5 text-[hsl(42,88%,58%)]" />
            {t("upcomingDeadlines")}
          </h2>
          <Card className="divide-y divide-border">
            {summary.data.upcomingDeadlines.map((a) => {
              const days = a.deadline ? differenceInDays(parseISO(a.deadline), new Date()) : null;
              const title = lang === "ar" ? a.opportunityTitleAr ?? a.opportunityTitle : a.opportunityTitle;
              return (
                <Link key={a.id} href={`/opportunities/${a.opportunityId}`}>
                  <a className="flex items-center justify-between p-4 hover-elevate">
                    <div>
                      <div className="font-semibold">{title}</div>
                      <div className="text-xs text-muted-foreground">{a.country}</div>
                    </div>
                    {days !== null && days >= 0 && <Badge variant={days < 30 ? "destructive" : "secondary"}>{days} {t("daysLeft")}</Badge>}
                  </a>
                </Link>
              );
            })}
          </Card>
        </section>
      )}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number | string }) {
  return (
    <Card className="p-5">
      <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
      <div className="text-3xl font-display font-bold mt-1">{value}</div>
    </Card>
  );
}

function AppCard({ app, onUpdate, onDelete }: { app: { id: string; opportunityId: string; opportunityTitle?: string; opportunityTitleAr?: string; status: string; progress: number; notes?: string; deadline?: string; country?: string }; onUpdate: (p: { status?: string; progress?: number; notes?: string }) => void; onDelete: () => void }) {
  const { t, lang } = useT();
  const [editOpen, setEditOpen] = useState(false);
  const [status, setStatus] = useState(app.status);
  const [notes, setNotes] = useState(app.notes ?? "");
  const title = lang === "ar" ? app.opportunityTitleAr ?? app.opportunityTitle ?? "" : app.opportunityTitle ?? "";

  return (
    <div className="rounded-md border border-border p-3 bg-card">
      <Link href={`/opportunities/${app.opportunityId}`}>
        <a className="block">
          <h4 className="font-semibold text-sm leading-tight mb-1 line-clamp-2">{title}</h4>
          {app.country && <div className="text-xs text-muted-foreground mb-2">{app.country}</div>}
        </a>
      </Link>
      <Progress value={app.progress} className="h-1.5 mb-2" />
      {app.notes && <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{app.notes}</p>}
      <div className="flex gap-1">
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1" data-testid={`button-edit-${app.id}`}>
              <Edit className="size-3" /> {t("edit")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t("edit")}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1 block">{t("status")}</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s}>{statusLabel(s, lang)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">{t("notes")}</label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)}>{t("cancel")}</Button>
              <Button onClick={() => { onUpdate({ status, notes }); setEditOpen(false); }}>{t("save_action")}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1 text-destructive" onClick={onDelete} data-testid={`button-delete-${app.id}`}>
          <Trash2 className="size-3" />
        </Button>
      </div>
    </div>
  );
}
