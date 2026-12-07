import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X, Send, RefreshCw, Leaf } from "lucide-react";
import { useLocation } from "wouter";
import { getLanguage, translate, useLanguage } from "@/lib/language";
import { readChatStream } from "@/lib/chat-stream";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  streaming?: boolean;
  error?: boolean;
  timestamp: Date;
}

const STARTER_PROMPTS = [
  "How do I join as a farmer?",
  "How do I buy carbon credits?",
  "How does MRV verification work?",
];

const STORAGE_KEY = "sf-chat-conversation-id";

const API_BASE = "/api/openai";

function formatTime(date: Date): string {
  return new Intl.DateTimeFormat(getLanguage() === "fr" ? "fr-FR" : "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

async function apiCreateConversation(signal?: AbortSignal): Promise<number> {
  const res = await fetch(`${API_BASE}/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "SikaFields Chat" }),
    signal,
  });
  if (!res.ok) throw new Error("Could not start a conversation. Please try again.");
  const data = await res.json();
  if (!Number.isSafeInteger(data.id) || data.id <= 0) throw new Error("Invalid conversation response.");
  return data.id as number;
}

async function apiLoadHistory(
  id: number,
): Promise<{ id: number; role: string; content: string; createdAt: string }[]> {
  const res = await fetch(`${API_BASE}/conversations/${id}`);
  if (!res.ok) throw new Error("not found");
  const data = await res.json();
  return data.messages;
}

async function apiDeleteConversation(id: number): Promise<void> {
  await fetch(`${API_BASE}/conversations/${id}`, { method: "DELETE" });
}

export default function ChatWidget() {
  const [location] = useLocation();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const convIdRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  const historyVersion = useRef(0);
  const lastPrompt = useRef("");

  const isHidden =
    location.startsWith("/admin") || location.includes("/studio");

  const isArticlePage =
    location.startsWith("/articles/") && !location.includes("/studio");

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!open || isHidden || convIdRef.current !== null) return;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    const id = Number(stored);
    if (!Number.isSafeInteger(id) || id <= 0) {
      localStorage.removeItem(STORAGE_KEY);
      return;
    }
    const version = ++historyVersion.current;
    setLoadingHistory(true);
    convIdRef.current = id;
    setConversationId(id);
    apiLoadHistory(id)
      .then((rawMsgs) => {
        if (historyVersion.current !== version || busyRef.current) return;
        const msgs: Message[] = rawMsgs.map((m) => ({
          id: String(m.id),
          role: m.role as "user" | "assistant",
          content: m.content,
          timestamp: new Date(m.createdAt),
        }));
        setMessages(msgs);
      })
      .catch(() => {
        if (historyVersion.current !== version) return;
        localStorage.removeItem(STORAGE_KEY);
        convIdRef.current = null;
        setConversationId(null);
      })
      .finally(() => {
        if (historyVersion.current === version) setLoadingHistory(false);
      });
  }, [open, isHidden]);

  useEffect(() => () => {
    abortRef.current?.abort();
    historyVersion.current += 1;
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || busyRef.current || loadingHistory) return;
      busyRef.current = true;
      lastPrompt.current = content.trim();
      const abort = new AbortController();
      abortRef.current = abort;
      let timedOut = false;
      const timeout = window.setTimeout(() => {
        timedOut = true;
        abort.abort();
      }, 90000);

      const userMsg: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content: content.trim(),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");

      const assistantMsgId = `assistant-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsgId,
          role: "assistant",
          content: "",
          streaming: true,
          timestamp: new Date(),
        },
      ]);
      setStreaming(true);

      const markDone = () =>
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, streaming: false } : m,
          ),
        );

      try {
        let convId = convIdRef.current;
        if (convId === null) {
          convId = await apiCreateConversation(abort.signal);
          convIdRef.current = convId;
          setConversationId(convId);
          localStorage.setItem(STORAGE_KEY, String(convId));
        }

        const send = (id: number) => fetch(`${API_BASE}/conversations/${id}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: content.trim(), language: getLanguage() }),
          signal: abort.signal,
        });
        let res = await send(convId);
        // A stored conversation can expire or be removed on another device.
        if (res.status === 404) {
          convId = await apiCreateConversation(abort.signal);
          convIdRef.current = convId;
          setConversationId(convId);
          localStorage.setItem(STORAGE_KEY, String(convId));
          res = await send(convId);
        }

        if (!res.ok || !res.body) throw new Error("Failed to send message");
        await readChatStream(res.body, (chunk) => {
          setMessages((prev) => prev.map((message) =>
            message.id === assistantMsgId ? { ...message, content: message.content + chunk } : message));
        });
        markDone();
      } catch (err) {
        if ((err as Error).name !== "AbortError" || timedOut) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content:
                      translate("Sorry, I'm having trouble connecting right now. Please try again or email us at info@sikafield.net."),
                    streaming: false,
                    error: true,
                  }
                : m,
            ),
          );
        }
      } finally {
        window.clearTimeout(timeout);
        markDone();
        if (abortRef.current === abort) {
          setStreaming(false);
          busyRef.current = false;
          abortRef.current = null;
        }
      }
    },
    [loadingHistory],
  );

  const handleNewChat = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = null;
    busyRef.current = false;
    historyVersion.current += 1;
    setLoadingHistory(false);
    const id = convIdRef.current;
    if (id !== null) {
      apiDeleteConversation(id).catch(() => {});
    }
    localStorage.removeItem(STORAGE_KEY);
    convIdRef.current = null;
    setConversationId(null);
    setMessages([]);
    setStreaming(false);
  }, []);

  if (isHidden) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const buttonBottomClass = isArticlePage
    ? "bottom-16 sm:bottom-5"
    : "bottom-5";

  const panelBottomClass = isArticlePage
    ? "sm:bottom-28 lg:bottom-24"
    : "sm:bottom-24";

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            className={`fixed z-50 flex flex-col overflow-hidden border border-orange-100 bg-white
              inset-x-0 bottom-0 rounded-t-2xl h-[90dvh]
              sm:inset-x-auto sm:left-4 sm:w-[370px] sm:h-[560px] sm:rounded-2xl sm:max-h-[calc(100dvh-7rem)]
              ${panelBottomClass}`}
            style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-[hsl(24,94%,52%)] text-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-sm leading-tight">Ask Sika</p>
                  <p className="text-[11px] text-orange-100 leading-tight">
                    AI Assistant · SikaFields
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleNewChat}
                  title="New chat"
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  title="Close"
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50">
              {messages.length === 0 && (
                <div className="flex flex-col items-center pt-6 pb-2 gap-4">
                  <div className="w-14 h-14 rounded-full bg-[hsl(24,94%,52%)] flex items-center justify-center shadow-lg">
                    <Leaf className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-gray-800 text-sm">
                      Hi, I'm Sika!
                    </p>
                    <p className="text-gray-500 text-xs mt-1 leading-relaxed max-w-[240px]">
                      Ask me anything about carbon credits, farmer programs, or
                      buying credits.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 w-full mt-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => sendMessage(translate(prompt, language))}
                        disabled={loadingHistory || streaming}
                        className="text-left text-xs px-3 py-2.5 rounded-xl border border-orange-200 bg-white text-orange-800 hover:bg-orange-50 hover:border-orange-400 transition-colors font-medium shadow-sm"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loadingHistory && <p className="text-center text-xs text-gray-500" role="status">Loading your conversation…</p>}
              <div aria-live="polite" aria-relevant="additions text" className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-[hsl(24,94%,52%)] flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <Leaf className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                  <div className="flex flex-col gap-0.5 max-w-[78%]">
                    <div
                      translate="no"
                      className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[hsl(24,94%,52%)] text-white rounded-br-sm"
                          : "bg-white text-gray-800 border border-gray-100 shadow-sm rounded-bl-sm"
                      }`}
                    >
                      {msg.content || (msg.streaming && <StreamingDots />)}
                      {msg.streaming && msg.content && (
                        <span className="inline-block w-1 h-3.5 ml-0.5 mb-[-2px] bg-current animate-pulse rounded-sm" />
                      )}
                    </div>
                    {msg.error && !streaming && (
                      <button type="button" onClick={() => sendMessage(lastPrompt.current)} className="text-left text-xs font-semibold text-orange-700 underline">
                        Try again
                      </button>
                    )}
                    <p
                      className={`text-[10px] text-gray-400 ${msg.role === "user" ? "text-right" : "text-left pl-1"}`}
                    >
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
              </div>

              <div ref={bottomRef} />
            </div>

            <div className="px-3 py-3 bg-white border-t border-gray-100 shrink-0">
              <div className="flex items-end gap-2 bg-gray-50 rounded-xl border border-gray-200 px-3 py-2 focus-within:border-orange-400 focus-within:ring-1 focus-within:ring-orange-200 transition-all">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Sika anything…"
                  rows={1}
                  disabled={streaming || loadingHistory}
                  aria-label={translate("Your message")}
                  className="flex-1 bg-transparent text-sm resize-none outline-none placeholder-gray-400 text-gray-800 max-h-24 leading-relaxed disabled:opacity-60"
                  style={{ minHeight: "24px" }}
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || streaming || loadingHistory}
                  aria-label={translate("Send message")}
                  className="w-8 h-8 rounded-lg bg-[hsl(24,94%,52%)] text-white flex items-center justify-center shrink-0 disabled:opacity-40 hover:bg-[hsl(24,94%,47%)] transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[10px] text-gray-400 text-center mt-1.5">
                Powered by SikaFields AI · Not financial or legal advice
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((v) => !v)}
        className={`fixed left-4 z-50 h-14 rounded-full bg-[hsl(24,94%,52%)] text-white shadow-xl flex items-center justify-center gap-2 hover:bg-[hsl(24,94%,47%)] transition-colors ${open ? "w-14" : "px-4"} ${buttonBottomClass}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{ boxShadow: "0 4px 20px rgba(234,88,12,0.45)" }}
        aria-label={open ? translate("Close chat") : translate("Open Sika AI chat")}
        title={open ? translate("Close chat") : translate("Ask Sika")}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="x"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span
              key="chat"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm font-semibold tracking-tight whitespace-nowrap">
                {translate("Ask Sika", language)}
              </span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </>
  );
}

function StreamingDots() {
  return (
    <span className="flex gap-1 items-center h-4">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }}
        />
      ))}
    </span>
  );
}
