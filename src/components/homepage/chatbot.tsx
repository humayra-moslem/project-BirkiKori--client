"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Send, Sparkles, X } from "lucide-react";
import { apiPost } from "@/lib/api";
import { formatBDT } from "@/lib/roles";
import type { Listing } from "@/types/market";

interface Msg { role: "user" | "assistant"; content: string; listings?: Listing[] }

export default function BikriKoriAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "আসসালামু আলাইকুম! I'm the BikriKori Assistant. Tell me what you're looking for — e.g. “used iPhone under 30000 BDT in Dhaka” — and I'll search real listings for you." },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isLoading, isOpen]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    setMessages((p) => [...p, { role: "user", content: text }]);
    setInput(""); setError(""); setIsLoading(true);
    try {
      const data = await apiPost<{ reply: string; listings: Listing[] }>("/api/ai-assistant/chat", { message: text });
      setMessages((p) => [...p, { role: "assistant", content: data.reply, listings: data.listings }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assistant is unavailable right now. Please browse listings instead.");
    } finally { setIsLoading(false); }
  };

  return (
    <>
      <button
        type="button" onClick={() => setIsOpen((v) => !v)} aria-label="Open BikriKori Assistant"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#073B36] px-4 py-3 font-bold text-white shadow-xl transition hover:bg-emerald-800"
      >
        {isOpen ? <X size={18} /> : <Sparkles size={18} className="text-amber-400" />}
        <span className="hidden text-sm sm:inline">BikriKori Assistant</span>
      </button>
      {isOpen && (
        <div className="fixed bottom-20 right-5 z-50 flex h-[480px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900">
          <div className="flex items-center gap-2 bg-[#073B36] px-4 py-3 text-white">
            <Sparkles size={18} className="text-amber-400" />
            <div>
              <p className="text-sm font-bold leading-tight">BikriKori Assistant</p>
              <p className="text-[11px] text-stone-300">Finds real listings · never invents prices</p>
            </div>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${m.role === "user" ? "bg-emerald-800 text-white" : "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-100"}`}>
                  <p className="whitespace-pre-line">{m.content}</p>
                  {m.listings && m.listings.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {m.listings.map((l) => (
                        <Link key={l._id} href={`/listings/${l._id}`} onClick={() => setIsOpen(false)} className="block rounded-xl bg-white p-2 text-stone-800 shadow-sm hover:ring-2 hover:ring-amber-400 dark:bg-stone-900 dark:text-stone-100">
                          <span className="flex items-center justify-between gap-2">
                            <span className="line-clamp-1 font-bold">{l.title}</span>
                            <span className="shrink-0 font-extrabold text-emerald-800 dark:text-emerald-300">{formatBDT(l.price)}</span>
                          </span>
                          <span className="text-xs text-stone-400">{l.condition} · {l.location || "Bangladesh"}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-stone-400"><Loader2 size={16} className="animate-spin" /> Searching real listings…</div>
            )}
            {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-950/40">{error}</p>}
            <div ref={endRef} />
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t border-stone-200 p-3 dark:border-stone-700">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="I need a used bike under 80000…" className="w-full rounded-full border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 dark:border-stone-700 dark:bg-stone-900" />
            <button type="submit" disabled={isLoading} aria-label="Send" className="rounded-full bg-emerald-800 p-2.5 text-white transition hover:bg-emerald-700 disabled:opacity-60"><Send size={17} /></button>
          </form>
        </div>
      )}
    </>
  );
}
