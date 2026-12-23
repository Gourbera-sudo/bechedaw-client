"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  Heart,
  MapPin,
  Package,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tags,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { ButtonLink } from "@/components/button-link";
import { SafeImage } from "@/components/safe-image";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, errorMessage, formatPrice } from "@/lib/api";
import { cn } from "@/lib/utils";
import { IoSearch } from "react-icons/io5";

interface AssistantListing {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  category: string;
  description: string;
  image: string | null;
  isFeatured: boolean;
}

interface AssistantResponse {
  reply: string;
  listings: AssistantListing[];
  mode: "local" | "gemini";
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  listings?: AssistantListing[];
  mode?: "local" | "gemini";
  failed?: boolean;
}

const SUGGESTIONS = [
  {
    icon: Package,
    label: "Books under ₹500",
    prompt: "I'm looking for good books under ₹500. What do you have?",
  },
  {
    icon: Store,
    label: "Furniture for a new flat",
    prompt: "Help me furnish a small flat in Mumbai with pre-loved furniture.",
  },
  {
    icon: Sparkles,
    label: "Refurbished headphones",
    prompt: "Show me refurbished or like-new headphones under ₹3,000.",
  },
  {
    icon: ShoppingBag,
    label: "Gift ideas for a housewarming",
    prompt: "What's a thoughtful housewarming gift under ₹2,000?",
  },
];

const CAPABILITIES = [
  {
    icon: Sparkles,
    title: "Describe what you need",
    text: "Tell the assistant the item, budget, city or occasion — in your own words.",
  },
  {
    icon: Tags,
    title: "Get matched listings",
    text: "It searches live, approved Bechedaw listings and suggests the closest fits.",
  },
  {
    icon: ShieldCheck,
    title: "Shop safely",
    text: "Every listing is admin-moderated and paid securely through Bechedaw.",
  },
];

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function TypingBubble() {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Bot className="size-4" />
      </span>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-border/80 bg-card px-4 py-3 shadow-sm">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-bounce rounded-full bg-primary/60"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        <span className="ml-1.5 text-xs text-muted-foreground">
          Finding the best matches…
        </span>
      </div>
    </div>
  );
}

function AssistantListingCard({ listing }: { listing: AssistantListing }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition-shadow hover:shadow-md sm:flex-row">
      <Link
        href={`/listings/${listing.id}`}
        className="relative block h-36 w-full shrink-0 overflow-hidden bg-secondary sm:h-auto sm:w-40"
      >
        <SafeImage
          src={listing.image}
          alt={listing.title}
          imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {listing.isFeatured && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-brand-saffron px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-ink shadow-sm">
            <Sparkles className="size-3" /> Featured
          </span>
        )}
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/listings/${listing.id}`}
            className="line-clamp-2 font-heading text-sm font-semibold leading-snug hover:text-primary"
          >
            {listing.title}
          </Link>
          <p className="shrink-0 font-heading text-base font-semibold text-primary">
            {formatPrice(listing.price)}
          </p>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <StatusBadge value={listing.condition} />
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
            {listing.category}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
            <MapPin className="size-3" /> {listing.location}
          </span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {listing.description}
        </p>
        <div className="mt-auto pt-2.5">
          <ButtonLink
            href={`/listings/${listing.id}`}
            variant="outline"
            size="sm"
            className="h-8 rounded-full px-3.5 text-xs"
          >
            View listing <ArrowRight className="size-3.5" />
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (text.length < 2) {
      toast.info(
        "Tell the assistant a little more about what you're looking for.",
      );
      return;
    }
    if (text.length > 1000) {
      toast.info("Please keep your message under 1000 characters.");
      return;
    }
    if (sending) return;

    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: text,
    };
    const history = messages
      .filter((message) => !message.failed)
      .slice(-10)
      .map((message) => ({
        role: message.role,
        content: message.content.slice(0, 2000),
      }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSending(true);

    try {
      const res = await apiFetch<{ success: boolean; data: AssistantResponse }>(
        "/api/ai/assistant",
        {
          method: "POST",
          body: { message: text, history },
        },
      );
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: "assistant",
          content: res.data.reply,
          listings: res.data.listings,
          mode: res.data.mode,
        },
      ]);
    } catch (err) {
      const message = errorMessage(err);
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: "assistant",
          content: `Sorry, I couldn't search listings just now. ${message}`,
          failed: true,
        },
      ]);
      toast.error(message);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void ask(input);
    }
  };

  const reset = () => {
    if (sending) return;
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem]"
        style={{
          backgroundImage:
            "radial-gradient(36rem 22rem at 85% 0%, oklch(0.8 0.145 74 / 16%), transparent 62%), radial-gradient(30rem 22rem at 5% 20%, oklch(0.36 0.07 168 / 10%), transparent 60%)",
        }}
      />

      <div className="page-shell py-8 sm:py-12">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow">
            <Bot className="size-3.5" /> Bechedaw AI assistant
          </span>
          <h1 className="display-title mt-4">
            Describe it. We&apos;ll help you find it.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Your shopping buddy for pre-loved finds across India. Ask for a
            gift, a budget, a room or a hobby — the assistant searches live
            listings and explains its picks.
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
          {/* Chat panel */}
          <section className="flex min-h-[34rem] flex-col overflow-hidden rounded-[1.75rem] border border-border/80 bg-card/80 shadow-[0_24px_60px_-40px_oklch(0.3_0.06_168/45%)] backdrop-blur">
            <header className="flex items-center justify-between gap-3 border-b border-border/70 bg-card px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="relative flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <Bot className="size-5" />
                  <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-card bg-emerald-500" />
                </span>
                <div>
                  <p className="font-heading text-base font-semibold leading-tight">
                    Bechedaw Assistant
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Searches approved listings in real time
                  </p>
                </div>
              </div>
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={sending}
                  onClick={reset}
                  className="rounded-full text-muted-foreground"
                >
                  <RefreshCw className="size-3.5" /> New chat
                </Button>
              )}
            </header>

            <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
              {messages.length === 0 && !sending ? (
                <div className="flex h-full flex-col items-center justify-center gap-5 py-8 text-center">
                  <span className="flex size-16 items-center justify-center rounded-3xl bg-primary/8 text-primary">
                    <Sparkles className="size-7" />
                  </span>
                  <div className="max-w-md space-y-1.5">
                    <h2 className="font-heading text-xl font-semibold tracking-tight">
                      Namaste! What are you shopping for today?
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Try one of these ideas, or type your own question about
                      items, budgets or how Bechedaw works.
                    </p>
                  </div>
                  <div className="grid w-full max-w-lg gap-2 sm:grid-cols-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion.label}
                        type="button"
                        onClick={() => void ask(suggestion.prompt)}
                        className="group flex items-start gap-2.5 rounded-2xl border border-border/80 bg-background/70 p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-secondary/60"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand-saffron/25 text-brand-ink">
                          <suggestion.icon className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold group-hover:text-primary">
                            {suggestion.label}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                            “{suggestion.prompt}”
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((message) =>
                    message.role === "user" ? (
                      <div
                        key={message.id}
                        className="flex items-start justify-end gap-2.5"
                      >
                        <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-sm sm:max-w-[75%]">
                          {message.content}
                        </div>
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                          <User className="size-4" />
                        </span>
                      </div>
                    ) : (
                      <div
                        key={message.id}
                        className="flex items-start gap-2.5"
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-primary-foreground",
                            message.failed ? "bg-destructive" : "bg-primary",
                          )}
                        >
                          <Bot className="size-4" />
                        </span>
                        <div className="min-w-0 max-w-[92%] flex-1 space-y-3">
                          <div className="rounded-2xl rounded-tl-md border border-border/80 bg-card px-4 py-3 shadow-sm">
                            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                              {message.content}
                            </p>
                            {message.mode && (
                              <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                                {message.mode === "gemini" ? (
                                  <>
                                    <Sparkles className="size-3 text-primary" />{" "}
                                    Powered by Gemini
                                  </>
                                ) : (
                                  <>
                                    <BadgeCheck className="size-3 text-primary" />{" "}
                                    Smart local search — no external AI key
                                    needed
                                  </>
                                )}
                              </p>
                            )}
                            {message.failed && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="mt-2.5 rounded-full"
                                onClick={() => void ask(message.content)}
                              >
                                <RefreshCw className="size-3.5" /> Try again
                              </Button>
                            )}
                          </div>

                          {message.listings && message.listings.length > 0 && (
                            <div className="space-y-2.5">
                              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {message.listings.length} match
                                {message.listings.length === 1 ? "" : "es"} for
                                you
                              </p>
                              {message.listings.map((listing) => (
                                <AssistantListingCard
                                  key={listing.id}
                                  listing={listing}
                                />
                              ))}
                              <Link
                                href="/listings"
                                className="inline-flex items-center gap-1.5 px-1 text-xs font-semibold text-primary hover:underline"
                              >
                                Browse all listings{" "}
                                <ArrowRight className="size-3.5" />
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    ),
                  )}
                  {sending && <TypingBubble />}
                </>
              )}
              <div ref={endRef} />
            </div>

            <form
              onSubmit={submit}
              className="border-t border-border/70 bg-card px-4 py-4 sm:px-5"
            >
              <div className="flex items-end gap-2 rounded-2xl border border-input bg-background p-2 shadow-xs transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40">
                <Textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="e.g. A study table under ₹4,000 in Kolkata…"
                  aria-label="Message the Bechedaw assistant"
                  rows={1}
                  maxLength={1000}
                  disabled={sending}
                  className="max-h-32 min-h-10 flex-1 resize-none border-0 bg-transparent px-2 py-2 shadow-none focus-visible:ring-0 disabled:opacity-60"
                />
                <Button
                  type="submit"
                  disabled={sending || input.trim().length < 2}
                  className="h-10 shrink-0 rounded-xl px-4 font-semibold"
                >
                  <span>
                    <IoSearch />
                  </span>
                  <span className="hidden sm:inline">
                    {sending ? "Sending…" : "Search"}
                  </span>
                </Button>
              </div>
              <p className="mt-2 px-1 text-[11px] text-muted-foreground">
                Press Enter to send, Shift + Enter for a new line. The assistant
                only recommends live, approved listings — always inspect photos
                and description before buying.
              </p>
            </form>
          </section>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
              <h2 className="font-heading text-base font-semibold">
                How the assistant works
              </h2>
              <ul className="mt-3.5 space-y-3.5">
                {CAPABILITIES.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
                      <item.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {item.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
              <h2 className="font-heading text-base font-semibold">
                Try asking about
              </h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {[
                  "books under ₹300",
                  "like-new smartphone",
                  "sofa for a 2BHK",
                  "gift under ₹1,000",
                  "how do refunds work?",
                  "is this seller verified?",
                ].map((tip) => (
                  <button
                    key={tip}
                    type="button"
                    disabled={sending}
                    onClick={() => void ask(`Can you help me with: ${tip}`)}
                    className="rounded-full border border-border/80 bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:opacity-50"
                  >
                    {tip}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-[0_24px_60px_-36px_oklch(0.3_0.06_168/90%)]">
              <Heart className="size-5 text-brand-saffron" />
              <h2 className="mt-3 font-heading text-lg font-semibold leading-snug">
                Prefer browsing at your own pace?
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-primary-foreground/80">
                Explore categories, filter by budget and city, and save
                favourites to your wishlist.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <ButtonLink
                  href="/listings"
                  className="h-9 rounded-full bg-brand-saffron px-4 text-xs font-semibold text-brand-ink hover:bg-brand-saffron/90"
                >
                  Browse listings
                </ButtonLink>
                <ButtonLink
                  href="/categories"
                  variant="outline"
                  className="h-9 rounded-full border-white/25 bg-transparent px-4 text-xs font-semibold text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
                >
                  Categories
                </ButtonLink>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
