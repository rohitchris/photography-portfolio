"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Copy, Loader2, ExternalLink, Send } from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";
import { Reveal } from "./Reveal";
import { Parallax } from "./Parallax";

interface FormState {
  name: string;
  email: string;
  projectType: string;
  timeline: string;
  message: string;
}

const INITIAL_STATE: FormState = {
  name: "",
  email: "",
  projectType: siteConfig.inquiryTypes[0],
  timeline: "",
  message: "",
};

interface ContactSectionProps {
  albumUrl: string;
}

export function ContactSection({ albumUrl }: ContactSectionProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  const copyAlbumLink = async () => {
    try {
      await navigator.clipboard.writeText(albumUrl);
      setCopied(true);
      trackEvent("copy_album_link", { location: "contact" });
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedback(data.error || "Something went wrong. Please try again.");
        trackEvent("contact_submit", {
          status: "error",
          topic: form.projectType,
        });
        return;
      }

      setStatus("success");
      setFeedback(data.message || "Thank you — your note has been received.");
      trackEvent("contact_submit", {
        status: "success",
        topic: form.projectType,
      });
      setForm(INITIAL_STATE);
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again in a moment.");
      trackEvent("contact_submit", {
        status: "error",
        topic: form.projectType,
      });
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Left Info Column */}
          <Parallax speed={12} settleBottom mobileFactor={0.3} className="lg:col-span-5">
            <Reveal className="flex h-full flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--ink-secondary)]">
                    {siteConfig.availability}
                  </span>
                </div>

                <h2 className="mt-6 font-display text-[clamp(2.6rem,4.8vw,4.2rem)] font-light leading-[1.03] tracking-[-0.02em] text-[var(--ink)]">
                  Got a spot worth <em className="italic">tasting?</em>
                </h2>

                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  Share a hidden gem, recommend a dish, ask about licensing a
                  frame, or reach out to collaborate on a food feature.
                </p>

                {/* Live Album Link Block */}
                <div className="mt-10 border-y border-[var(--border)] py-6">
                  <p className="font-tech text-[10px] tracking-[0.18em] uppercase text-[var(--muted)]">
                    Live Photo Source
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    <a
                      href={albumUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() =>
                        trackEvent("outbound_album_click", {
                          location: "contact_heading",
                        })
                      }
                      className="inline-flex items-center gap-2 font-display text-2xl font-light text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
                    >
                      <ExternalLink className="h-4 w-4 text-[var(--accent)]" />
                      Google Photos Album
                    </a>
                    <button
                      type="button"
                      onClick={copyAlbumLink}
                      aria-label="Copy Google Photos album link"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1 font-tech text-[9.5px] tracking-[0.14em] uppercase text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy Link
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-2 font-tech text-[11px] text-[var(--muted)]">
                    {siteConfig.curator} · {siteConfig.tagline}
                  </p>
                </div>
              </div>

              <div className="mt-10">
                <a
                  href={albumUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackEvent("outbound_album_click", {
                      location: "contact_card",
                    })
                  }
                  className="group flex items-center justify-between border-b border-[var(--border)] pb-3 transition-colors hover:border-[var(--accent)]"
                >
                  <div>
                    <p className="font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]">
                      Shared Album
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                      {albumUrl.replace(/^https?:\/\//, "")}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[var(--muted)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                </a>
              </div>
            </Reveal>
          </Parallax>

          {/* Right Form Column */}
          <Parallax speed={-12} settleBottom mobileFactor={0.3} className="lg:col-span-7">
            <Reveal delay={100}>
              <form
                onSubmit={handleSubmit}
                className="border border-[var(--border)] bg-[var(--bg)] p-6 sm:p-10"
              >
                <div className="mb-8 flex items-center justify-between border-b border-[var(--border)] pb-4">
                  <span className="font-tech text-[10px] tracking-[0.2em] uppercase text-[var(--accent)]">
                    Note &amp; Recommendation
                  </span>
                  <span className="font-tech text-[10px] tracking-[0.14em] uppercase text-[var(--muted)]">
                    FooDelicious Desk
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="inquiry-name"
                      className="mb-2 block font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="inquiry-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-email"
                      className="mb-2 block font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="inquiry-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-type"
                      className="mb-2 block font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]"
                    >
                      Topic
                    </label>
                    <select
                      id="inquiry-type"
                      value={form.projectType}
                      onChange={(e) =>
                        setForm({ ...form, projectType: e.target.value })
                      }
                      className="w-full border-b border-[var(--border-strong)] bg-[var(--bg)] py-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    >
                      {siteConfig.inquiryTypes.map((type) => (
                        <option key={type} value={type} className="bg-[var(--bg)]">
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-timeline"
                      className="mb-2 block font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]"
                    >
                      Spot / City
                    </label>
                    <input
                      id="inquiry-timeline"
                      type="text"
                      value={form.timeline}
                      onChange={(e) =>
                        setForm({ ...form, timeline: e.target.value })
                      }
                      placeholder="Restaurant, café, or city"
                      className="w-full border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label
                    htmlFor="inquiry-message"
                    className="mb-2 block font-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]"
                  >
                    Message *
                  </label>
                  <textarea
                    id="inquiry-message"
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us what we should try next, or share details about a collaboration..."
                    className="w-full resize-none border-b border-[var(--border-strong)] bg-transparent py-2.5 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[var(--ink)] px-6 py-3 font-tech text-[11px] font-medium tracking-[0.16em] uppercase text-[var(--bg)] transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        Send Note
                      </>
                    )}
                  </button>

                  <span className="font-tech text-[10px] tracking-[0.12em] text-[var(--muted)]">
                    FooDelicious · Live Archive
                  </span>
                </div>

                {feedback && (
                  <p
                    role="status"
                    className={`mt-5 border-l-2 pl-4 text-sm leading-relaxed ${
                      status === "success"
                        ? "border-emerald-400 text-[var(--ink-secondary)]"
                        : "border-rose-400 text-rose-400"
                    }`}
                  >
                    {feedback}
                  </p>
                )}
              </form>
            </Reveal>
          </Parallax>
        </div>
      </div>
    </section>
  );
}
