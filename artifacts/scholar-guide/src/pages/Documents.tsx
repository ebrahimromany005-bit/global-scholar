import { useState } from "react";
import { useT } from "@/lib/i18n";
import { useClientId } from "@/hooks/useClientId";
import { useListDocuments, useCreateDocument, useDeleteDocument, getListDocumentsQueryKey } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, FileText, Trash2, Lock } from "lucide-react";

const TYPES = [
  { v: "cv", k: "docCv" as const },
  { v: "passport", k: "docPassport" as const },
  { v: "transcript", k: "docTranscript" as const },
  { v: "letter", k: "docLetter" as const },
  { v: "other", k: "docOther" as const },
];

export default function Documents() {
  const { t, lang } = useT();
  const clientId = useClientId();
  const qc = useQueryClient();
  const docs = useListDocuments({ clientId }, { query: { enabled: !!clientId, queryKey: getListDocumentsQueryKey({ clientId }) } });

  const create = useCreateDocument({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListDocumentsQueryKey({ clientId }) }) } });
  const del = useDeleteDocument({ mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListDocumentsQueryKey({ clientId }) }) } });

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("cv");
  const [notes, setNotes] = useState("");
  const [sizeKb, setSizeKb] = useState(0);

  const grouped = TYPES.map((tt) => ({ ...tt, docs: (docs.data ?? []).filter((d) => d.type === tt.v) }));

  const submit = () => {
    if (!name.trim()) return;
    create.mutate({ data: { clientId, name, type, notes: notes || undefined, sizeKb } });
    setName(""); setNotes(""); setSizeKb(0); setOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-8">
      <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold mb-2">{t("myDocuments")}</h1>
          <p className="text-muted-foreground">{lang === "ar" ? "نظّم كل وثائقك في مكان واحد" : "Organize all your application documents in one place."}</p>
        </div>
        <div className="flex gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" className="gap-2" disabled>
                <Lock className="size-4" />
                {lang === "ar" ? "مراجعة بالذكاء الاصطناعي" : "AI document review"}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t("premiumSoon")}</TooltipContent>
          </Tooltip>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-add-doc"><Plus className="size-4" /> {t("addDoc")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>{t("addDoc")}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">{t("docName")}</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} data-testid="input-doc-name" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">{t("docType")}</label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TYPES.map((tt) => <SelectItem key={tt.v} value={tt.v}>{t(tt.k)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">{t("size")} (KB)</label>
                  <Input type="number" value={sizeKb} onChange={(e) => setSizeKb(Number(e.target.value))} />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">{t("notes")}</label>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>{t("cancel")}</Button>
                <Button onClick={submit} data-testid="button-confirm-add-doc">{t("add")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {!docs.data?.length ? (
        <Card className="p-12 text-center">
          <FileText className="size-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">{t("noDocsYet")}</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {grouped.map((g) => g.docs.length === 0 ? null : (
            <div key={g.v}>
              <h3 className="font-semibold mb-3 flex items-center gap-2">{t(g.k)} <Badge variant="secondary">{g.docs.length}</Badge></h3>
              <div className="space-y-2">
                {g.docs.map((d) => (
                  <Card key={d.id} className="p-4 flex items-center justify-between gap-3 hover-elevate">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="size-5 text-[hsl(42,88%,58%)] shrink-0" />
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{d.name}</div>
                        {d.notes && <div className="text-xs text-muted-foreground line-clamp-1">{d.notes}</div>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      {d.sizeKb ? <span className="text-xs text-muted-foreground">{d.sizeKb} KB</span> : null}
                      <Button size="icon" variant="ghost" onClick={() => del.mutate({ id: d.id, params: { clientId } })} data-testid={`button-delete-doc-${d.id}`}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
