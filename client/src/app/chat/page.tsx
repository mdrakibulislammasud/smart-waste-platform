
"use client";

import Link from "next/link";
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  Check,
  Copy,
  Leaf,
  Loader2,
  MessageCircle,
  Plus,
  Recycle,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  User,
  WifiOff,
} from "lucide-react";

import CreatorProfileCard from "@/components/site/creator-profile-card";

type Message = {
  role: "user" | "model";
  content: string;
};

const suggestions = [
  {
    icon: Recycle,
    title: "Recycling guide",
    description: "Which waste items can usually be recycled?",
  },
  {
    icon: ShieldCheck,
    title: "Waste preparation",
    description: "How should I prepare plastic bottles for collection?",
  },
  {
    icon: Truck,
    title: "Pickup process",
    description: "Explain the EcoCollect pickup process.",
  },
];


/**
 * Detect questions asking about the assistant's creator,
 * maker, builder, or developer.
 * Supports common English and Bengali variations.
 */
function isCreatorQuestion(question: string): boolean {
  const normalizedQuestion = question
    .toLowerCase()
    .trim()
    .replace(/[?!.,،؛؟]/g, "")
    .replace(/\s+/g, " ");

  // English question patterns
  const englishPatterns = [
    // Who made / created / built / developed you?
    /\bwho\s+(made|make|create|created|build|built|develop|developed)\s+(you|u)\b/,
    /\bwho\s+(made|make|create|created|build|built|develop|developed)\s+(this\s+)?(ai|assistant|chatbot)\b/,

    // Who is your creator / maker / developer?
    /\bwho\s+(is|are)\s+your\s+(creator|maker|developer|builder)\b/,
    /\bwho'?s\s+your\s+(creator|maker|developer|builder)\b/,

    // Tell me about your creator / developer
    /\btell\s+me\s+about\s+your\s+(creator|maker|developer|builder)\b/,

    // Direct creator-related questions
    /\b(your|the)\s+(creator|maker|developer|builder)\b/,
    /\bwho\s+(created|built|developed|made)\s+ecocollect\b/,
    /\bwho\s+(is|are)\s+behind\s+(you|ecocollect)\b/,
  ];

  // Bengali question patterns
  const bengaliPatterns = [
    "তোমাকে কে বানিয়েছে",
    "তোমাকে কে বানিয়েছে",
    "তোমাকে কে বানাইছে",
    "তোমাকে কে তৈরি করেছে",
    "তোমাকে কে বানালো",
    "কে তোমাকে বানিয়েছে",
    "কে তোমাকে বানিয়েছে",
    "কে তোমাকে তৈরি করেছে",

    "তোমার creator কে",
    "তোমার ক্রিয়েটর কে",
    "তোমার নির্মাতা কে",
    "তোমার তৈরিকারী কে",
    "তোমার developer কে",
    "তোমার ডেভেলপার কে",
    "তোমার maker কে",

    "এই ai কে তৈরি করেছে",
    "এই এআই কে তৈরি করেছে",
    "এই ai কে বানিয়েছে",
    "এই এআই কে বানিয়েছে",

    "এই chatbot কে তৈরি করেছে",
    "এই চ্যাটবট কে তৈরি করেছে",
    "এই assistant কে তৈরি করেছে",
    "এই অ্যাসিস্ট্যান্ট কে তৈরি করেছে",

    "ইকোকলেক্ট কে তৈরি করেছে",
    "ইকোকলেক্ট কে বানিয়েছে",
    "ইকোকলেক্ট অ্যাসিস্ট্যান্ট কে তৈরি করেছে",

    "তোমার creator সম্পর্কে বলো",
    "তোমার developer সম্পর্কে বলো",
    "তোমার নির্মাতা সম্পর্কে বলো",
    "তোমার তৈরিকারী সম্পর্কে বলো",

    "তোমাকে কারা তৈরি করেছে",
    "তোমাকে কারা বানিয়েছে",
    "তোমার নির্মাতা সম্পর্কে জানতে চাই",
  ];

  const matchesEnglish = englishPatterns.some((pattern) =>
    pattern.test(normalizedQuestion)
  );

  const matchesBengali = bengaliPatterns.some((pattern) =>
    normalizedQuestion.includes(pattern)
  );

  return matchesEnglish || matchesBengali;
}


export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copyError, setCopyError] = useState("");

  const chatAreaRef = useRef<HTMLElement>(null);
  const assistantMessageRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Smoothly scroll to the newest assistant answer.
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    const chatArea = chatAreaRef.current;
    const assistantMessage = assistantMessageRef.current;

    if (
      lastMessage?.role !== "model" ||
      !chatArea ||
      !assistantMessage
    ) {
      return;
    }

    let frame = 0;
    const startTop = chatArea.scrollTop;

    const targetTop = Math.max(
      0,
      assistantMessage.getBoundingClientRect().top -
        chatArea.getBoundingClientRect().top +
        chatArea.scrollTop -
        16
    );

    const distance = targetTop - startTop;

    if (Math.abs(distance) < 8) return;

    const duration = 520;
    let startTime: number | null = null;

    const animateScroll = (time: number) => {
      if (startTime === null) startTime = time;

      const progress = Math.min(
        (time - startTime) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      chatArea.scrollTop = startTop + distance * eased;

      if (progress < 1) {
        frame = window.requestAnimationFrame(animateScroll);
      }
    };

    frame = window.requestAnimationFrame(animateScroll);

    return () => window.cancelAnimationFrame(frame);
  }, [messages]);

  // Automatically resize the message input.
  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(
      textarea.scrollHeight,
      128
    )}px`;
  }, [input]);

  async function sendMessage(
    text = input,
    retry = false
  ) {
    const content = text.trim();

    if (!content || loading) return;

    const baseMessages =
      retry && messages[messages.length - 1]?.role === "user"
        ? messages.slice(0, -1)
        : messages;

    const next: Message[] = [
      ...baseMessages,
      { role: "user", content },
    ];

    setMessages(next);
    setInput("");
    setError("");
    setCopyError("");
    setLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: next.slice(-12),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ??
            "The assistant could not respond. Please try again."
        );
      }

      if (
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error(
          "The assistant returned an empty response. Please try again."
        );
      }

      setMessages((current) => [
        ...current,
        {
          role: "model",
          content: data.reply,
        },
      ]);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLTextAreaElement>
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  function clearChat() {
    if (loading) return;

    setMessages([]);
    setInput("");
    setError("");
    setCopyError("");
    setCopiedIndex(null);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  async function copyAnswer(
    content: string,
    index: number
  ) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);
      setCopyError("");
    } catch {
      setCopyError(
        "Could not copy this answer. Please try again."
      );
    }
  }

  return (
    <main className="flex min-h-[calc(100dvh-76px)] items-center justify-center bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-emerald-100/70 via-[#f4f8f4] to-[#edf5ef] p-2 sm:p-4 lg:p-6">
      <div className="mx-auto flex h-[calc(100dvh-92px)] min-h-[520px] max-h-[920px] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-[0_25px_80px_-25px_rgba(6,78,59,0.22)] sm:rounded-[2rem]">

        {/* Header */}
        <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-emerald-950/[0.06] bg-white/95 px-3 py-3 backdrop-blur-xl sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Link
              href="/"
              aria-label="Back to home"
              className="grid size-9 shrink-0 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 sm:size-10"
            >
              <ArrowLeft size={18} />
            </Link>

            <div className="relative grid size-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-800 text-white shadow-lg shadow-emerald-700/20 sm:size-12">
              <Leaf size={23} />
              <span className="absolute -bottom-1 -right-1 size-3.5 rounded-full border-2 border-white bg-green-400" />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold tracking-tight text-slate-900 sm:text-base">
                EcoCollect Assistant
              </h1>

              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium text-emerald-700 sm:text-xs">
                <Sparkles size={12} />
                Your smart recycling companion
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={clearChat}
              disabled={loading || messages.length === 0}
              title="Start a new chat"
              aria-label="Start a new chat"
              className="flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:px-3"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">
                New chat
              </span>
            </button>
          </div>
        </header>

        {/* Chat messages */}
        <section
          ref={chatAreaRef}
          aria-live="polite"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none] bg-[#f9fcf9] px-3 py-5 sm:px-7 sm:py-8 lg:px-10"
        >
          <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-6">

            {/* Welcome screen */}
            {messages.length === 0 ? (
              <div className="my-auto flex w-full flex-col items-center py-5 text-center">
                <div className="relative mb-6">
                  <div className="grid size-20 place-items-center rounded-[1.8rem] bg-gradient-to-br from-emerald-100 to-green-200 text-emerald-800 shadow-inner sm:size-24">
                    <Bot size={42} strokeWidth={1.6} />
                  </div>

                  <span className="absolute -right-2 -top-2 grid size-9 place-items-center rounded-xl border-4 border-[#f9fcf9] bg-emerald-700 text-white shadow-md">
                    <Sparkles size={15} />
                  </span>
                </div>

                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-emerald-800 shadow-sm sm:text-xs">
                  <Leaf size={13} />
                  A cleaner tomorrow starts here
                </div>

                <h2 className="max-w-2xl text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                  Let&apos;s make our planet
                  <span className="block bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
                    a little greener.
                  </span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                  Your friendly AI assistant is here to help you
                  understand recycling, manage waste responsibly,
                  and explore the EcoCollect pickup process.
                </p>

                <div className="mt-9 w-full max-w-3xl">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-left text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Explore what you can ask
                    </p>

                    <span className="text-[10px] font-medium text-slate-400">
                      Quick suggestions
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {suggestions.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.title}
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            void sendMessage(item.description)
                          }
                          className="group flex min-h-36 flex-col rounded-2xl border border-emerald-950/[0.07] bg-white p-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/5 disabled:opacity-50 sm:p-5"
                        >
                          <span className="mb-4 grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
                            <Icon size={19} />
                          </span>

                          <span className="text-sm font-extrabold text-slate-800">
                            {item.title}
                          </span>

                          <span className="mt-1 text-xs leading-5 text-slate-500">
                            {item.description}
                          </span>

                          <span className="mt-auto flex items-center gap-1 pt-3 text-xs font-bold text-emerald-700">
                            Ask now
                            <ArrowUpRight
                              size={14}
                              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-medium text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck
                      size={13}
                      className="text-emerald-600"
                    />
                    Responsible recycling guidance
                  </span>

                  <span className="flex items-center gap-1.5">
                    <MessageCircle
                      size={13}
                      className="text-emerald-600"
                    />
                    AI powered assistance
                  </span>
                </div>
              </div>
            ) : (
              <>
                <div className="mx-auto flex items-center gap-3 py-1">
                  <span className="h-px w-8 bg-emerald-200" />

                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Conversation
                  </span>

                  <span className="h-px w-8 bg-emerald-200" />
                </div>

                {messages.map((message, index) => {
                  const showCreatorProfile =
                    message.role === "model" &&
                    index > 0 &&
                    messages[index - 1]?.role === "user" &&
                    isCreatorQuestion(
                      messages[index - 1].content
                    );

                  return (
                    <div
                      key={`${index}-${message.role}`}
                      ref={
                        message.role === "model" &&
                        index === messages.length - 1
                          ? assistantMessageRef
                          : undefined
                      }
                      className={`flex w-full ${
                        message.role === "user"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`flex max-w-[96%] items-end gap-2 sm:max-w-[85%] sm:gap-3 ${
                          message.role === "user"
                            ? "flex-row-reverse"
                            : "flex-row"
                        }`}
                      >
                        <span
                          className={`grid size-8 shrink-0 place-items-center rounded-xl sm:size-9 ${
                            message.role === "user"
                              ? "bg-slate-200 text-slate-600"
                              : "bg-gradient-to-br from-emerald-500 to-emerald-800 text-white shadow-sm"
                          }`}
                        >
                          {message.role === "user" ? (
                            <User size={16} />
                          ) : (
                            <Bot size={18} />
                          )}
                        </span>

                        <div className="min-w-0">
                          <div
                            className={`rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm sm:px-5 ${
                              message.role === "user"
                                ? "rounded-br-md bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-emerald-900/10"
                                : "rounded-bl-md border border-slate-100 bg-white text-slate-700 shadow-slate-900/[0.03]"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">
                              {message.content}
                            </p>
                          </div>

                          {/* Creator profile appears only for creator questions */}
                          {showCreatorProfile && (
                            <div className="mt-4 w-full">
                              <CreatorProfileCard />
                            </div>
                          )}

                          {message.role === "model" && (
                            <div className="mt-2 flex items-center gap-2 pl-1">
                              <button
                                type="button"
                                onClick={() =>
                                  void copyAnswer(
                                    message.content,
                                    index
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-700"
                                aria-label="Copy answer"
                              >
                                {copiedIndex === index ? (
                                  <>
                                    <Check size={13} />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy size={13} />
                                    Copy answer
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {/* Loading indicator */}
            {loading && (
              <div className="flex items-end gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-800 text-white shadow-sm">
                  <Bot size={18} />
                </span>

                <div
                  className="w-full max-w-sm rounded-2xl rounded-bl-md border border-slate-100 bg-white p-4 shadow-sm"
                  role="status"
                  aria-label="Assistant is preparing a response"
                >
                  <span className="mb-3 block text-xs font-semibold text-emerald-700">
                    Preparing your answer…
                  </span>

                  <div className="h-3 w-4/5 animate-pulse rounded bg-slate-200" />
                  <div className="mt-2 h-3 w-full animate-pulse rounded bg-slate-100" />
                  <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            )}

            {/* API error */}
            {error && (
              <div
                role="alert"
                className="ml-10 max-w-xl rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 shadow-sm"
              >
                <div className="flex items-center gap-2 font-bold">
                  <WifiOff size={16} />
                  Something went wrong
                </div>

                <p className="mt-2 leading-6">{error}</p>

                <button
                  type="button"
                  onClick={() => {
                    const last = messages[messages.length - 1];

                    if (last?.role === "user") {
                      void sendMessage(last.content, true);
                    }
                  }}
                  disabled={
                    loading ||
                    messages[messages.length - 1]?.role !== "user"
                  }
                  className="mt-3 rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-bold transition hover:bg-rose-200 disabled:opacity-50"
                >
                  Try again
                </button>
              </div>
            )}

            {copyError && (
              <p
                role="alert"
                className="text-center text-xs text-rose-600"
              >
                {copyError}
              </p>
            )}
          </div>
        </section>

        {/* Message composer */}
        <footer className="relative z-10 shrink-0 border-t border-emerald-950/[0.06] bg-white px-3 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="mx-auto max-w-4xl">
            {messages.length > 0 && (
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-400">
                  {messages.length} messages in this conversation
                </span>

                <button
                  type="button"
                  onClick={clearChat}
                  disabled={loading}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                >
                  <Trash2 size={12} />
                  Clear chat
                </button>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="group flex items-end gap-2 rounded-2xl border border-slate-200 bg-[#f8faf8] p-2 transition-all duration-200 focus-within:border-emerald-400 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(16,185,129,0.08)] sm:gap-3 sm:p-2.5"
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={4000}
                placeholder="Ask EcoCollect anything..."
                aria-label="Your message"
                className="max-h-32 min-h-11 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-3 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-md shadow-emerald-800/15 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-800/20 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
              >
                {loading ? (
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </form>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-[10px] text-slate-400 sm:text-[11px]">
                Powered by EcoCollect AI
              </p>
            </div>

            <p className="mt-2 text-center text-[10px] leading-5 text-slate-400">
              General recycling guidance only. Never share passwords or payment details.
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
