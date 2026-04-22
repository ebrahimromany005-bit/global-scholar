import { useState, useRef, useEffect } from "react";
import { Link } from "wouter";
import { useT, pickLocalized, fundingLabel } from "@/lib/i18n";
import { useSendChatMessage } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Send, MessageCircle, Bot, User as UserIcon, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ChatItem {
  id: string;
  role: "user" | "bot";
  text: string;
  suggestions?: string[];
  related?: Array<{ id: string; title: string; titleAr: string; country: string; countryAr?: string; fundingType: string }>;
}

export default function Chat() {
  const { t, lang } = useT();
  const [items, setItems] = useState<ChatItem[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>();
  const endRef = useRef<HTMLDivElement>(null);

  const send = useSendChatMessage();

  const initialSuggestions =
    lang === "ar"
      ? ["عرض منح ممولة بالكامل", "هجرة لكندا", "نصائح للسيرة الذاتية", "تجهيز المقابلات"]
      : ["Show fully funded scholarships", "Migration to Canada", "CV writing tips", "Interview prep"];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [items, send.isPending]);

  const handleSend = (text: string) => {
    if (!text.trim() || send.isPending) return;
    const userItem: ChatItem = { id: `u-${Date.now()}`, role: "user", text };
    setItems((prev) => [...prev, userItem]);
    setInput("");
    send.mutate(
      { data: { message: text, language: lang, conversationId } },
      {
        onSuccess: (data) => {
          setConversationId(data.conversationId);
          setItems((prev) => [
            ...prev,
            {
              id: `b-${Date.now()}`,
              role: "bot",
              text: data.reply,
              suggestions: data.suggestions ?? [],
              related: data.relatedOpportunities ?? [],
            },
          ]);
        },
      },
    );
  };

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-6 flex flex-col h-[calc(100vh-10rem)]">
      <div className="mb-4">
        <h1 className="font-display text-2xl md:text-3xl font-extrabold flex items-center gap-2">
          <div className="size-9 rounded-lg gold-gradient flex items-center justify-center"><Bot className="size-5 text-[hsl(220,47%,12%)]" /></div>
          {t("chatTitle")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("chatSubtitle")}</p>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="size-16 rounded-2xl gold-gradient flex items-center justify-center mb-4"><MessageCircle className="size-8 text-[hsl(220,47%,12%)]" /></div>
              <h3 className="font-display text-xl font-bold mb-2">{t("chatTitle")}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t("startConversation")}</p>
              <div className="flex flex-wrap gap-2 justify-center max-w-md">
                {initialSuggestions.map((s) => (
                  <Button key={s} variant="outline" size="sm" onClick={() => handleSend(s)} data-testid={`suggestion-${s}`}>{s}</Button>
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence>
              {items.map((it) => (
                <motion.div key={it.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-2 ${it.role === "user" ? "justify-end" : "justify-start"}`}>
                  {it.role === "bot" && <div className="size-8 rounded-full gold-gradient flex items-center justify-center shrink-0"><Bot className="size-4 text-[hsl(220,47%,12%)]" /></div>}
                  <div className={`max-w-[80%] space-y-2`}>
                    <div className={`rounded-2xl px-4 py-2.5 ${it.role === "user" ? "bg-[hsl(220,47%,16%)] text-white" : "bg-muted"}`}>
                      <p className="text-sm whitespace-pre-wrap">{it.text}</p>
                    </div>
                    {it.related && it.related.length > 0 && (
                      <div className="space-y-1.5">
                        {it.related.map((r) => (
                          <Link key={r.id} href={`/opportunities/${r.id}`}>
                            <a><Card className="p-3 hover-elevate flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-semibold text-sm truncate">{lang === "ar" ? r.titleAr : r.title}</div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="size-3" /> {lang === "ar" ? (r.countryAr ?? r.country) : r.country}</div>
                              </div>
                              <Badge variant="secondary" className="shrink-0 text-xs">{fundingLabel(r.fundingType, lang)}</Badge>
                            </Card></a>
                          </Link>
                        ))}
                      </div>
                    )}
                    {it.suggestions && it.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {it.suggestions.map((s) => (
                          <Button key={s} variant="outline" size="sm" className="h-7 text-xs" onClick={() => handleSend(s)}>{s}</Button>
                        ))}
                      </div>
                    )}
                  </div>
                  {it.role === "user" && <div className="size-8 rounded-full bg-muted flex items-center justify-center shrink-0"><UserIcon className="size-4" /></div>}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          {send.isPending && (
            <div className="flex gap-2 items-center text-sm text-muted-foreground">
              <div className="size-8 rounded-full gold-gradient flex items-center justify-center"><Bot className="size-4 text-[hsl(220,47%,12%)]" /></div>
              <span className="rounded-2xl px-4 py-2.5 bg-muted">...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="border-t border-border p-3 flex gap-2">
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("chatInputPlaceholder")} className="flex-1" data-testid="input-chat" />
          <Button type="submit" disabled={send.isPending || !input.trim()} className="gap-1.5" data-testid="button-send">
            <Send className="size-4" />
            {t("send")}
          </Button>
        </form>
      </Card>
    </div>
  );
}
