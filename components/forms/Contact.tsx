"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { absoluteUrl } from "@/lib/site";
import styles from "./Contact.module.css";

const prompt = [
  "Help me get in touch with Marek Klenotič. Ask what I have in mind.",
  `Use his public MCP server at ${absoluteUrl("/mcp")} over Streamable HTTP, without authentication.`,
  "Use get_profile and, if relevant, explore_projects to help me write a short, specific introduction.",
  "Ask for my reply email and permission to share it and the message with his server.",
  "Prepare a draft with propose_collaboration, request_pro_bono or request_cv as appropriate.",
  "Show me the exact draft. Only after I approve it, repeat the same call with confirmed=true and the returned confirmation token.",
  "Tell me whether delivery was confirmed. A CV request needs Marek’s approval.",
  `If MCP is unavailable, give me a draft to paste into Write it myself at ${absoluteUrl("/#contact-footer")}.`,
].join(" ");

export default function Contact() {
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const contact = useRef<HTMLElement>(null);
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const draft = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<"write" | "review" | "sending" | "sent">("write");
  const [status, setStatus] = useState("");
  const locked = stage !== "write";

  useEffect(() => {
    if (!open) return;
    draft.current?.scrollIntoView({
      block: "nearest",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [open]);

  function switchView(show: boolean) {
    setExpanded(show);
    setOpen(false);
    setCopy("idle");
    requestAnimationFrame(() => {
      const target = show ? closeButton.current : trigger.current;
      target?.focus({ preventScroll: true });
      const section = contact.current;
      if (!show && section) {
        // The sticky footer can be inside the viewport but covered by the paper.
        // Align the page's actual end, leaving the heading visible on short screens.
        const footer = section.closest("footer")!;
        window.scrollTo({
          top: document.documentElement.scrollHeight - Math.max(window.innerHeight, footer.offsetHeight),
          behavior: "instant",
        });
        return;
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const reveal = section && section.offsetHeight <= window.innerHeight ? section : target;
      reveal?.scrollIntoView({
        block: "nearest", behavior: reduced ? "instant" : "smooth",
      });
    });
  }

  useEffect(() => {
    if (copy !== "copied") return;
    const timeout = window.setTimeout(() => setCopy("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [copy]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopy("copied");
    } catch {
      setCopy("manual");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (stage === "write") {
      setStage("review");
      setStatus("Check your message and reply address before sending.");
      return;
    }
    if (stage !== "review") return;
    const body = Object.fromEntries(new FormData(form));
    body.intent = form.querySelector<HTMLInputElement>("input[name=intent]:checked")!.value;
    setStage("sending");
    setStatus("Sending…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, confirmed: true }),
      });
      const result = await response.json().catch(() => null);
      setStatus(result?.message ?? (response.status === 429 ? "Please try again later." : "Check your details and try again."));
      if (response.ok && result?.status === 200 && !result.preview) {
        form.reset();
        setStage("sent");
      } else setStage("write");
    } catch {
      setStatus("Couldn’t confirm delivery. Your draft is still here.");
      setStage("write");
    }
  }

  return (
    <section ref={contact} id="contact-footer" className={styles.contact} data-expanded={expanded}
      onKeyDown={event => {
        if (expanded && event.key === "Escape") switchView(false);
      }}>
      <div className={styles.heading}>
        <h2 className={styles.intro}>
          <span className={styles.lead} aria-hidden={expanded}>
            <span>My brain cells <span>are for hire.</span></span>
          </span>
          <span id="contact-title">Let’s connect</span>
          <span className={styles.tail} inert={expanded}>
            {" "}and{" "}
            <button type="button" ref={trigger} className={styles.trigger}
              aria-expanded={expanded} aria-controls="contact-options" onClick={() => switchView(true)}>
              make it happen.<span aria-hidden="true"> ↗</span>
            </button>
          </span>
        </h2>
        <button type="button" ref={closeButton} hidden={!expanded} className={styles.close}
          aria-label="Close contact options" onClick={() => switchView(false)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div id="contact-options" className={styles.panel} role="group"
        aria-labelledby="contact-title" inert={!expanded}>
        <button type="button" className={`${styles.choice} ${styles.copy}`}
          data-copied={copy === "copied"} onClick={copyPrompt} aria-label="Copy prompt for your agent">
          <span className={styles.copyLabel}>
            <span>Copy prompt for your agent</span>
            <span role="status">{copy === "copied" ? "Prompt copied" : ""}</span>
          </span>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none"
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {copy === "copied" ? <path d="M3 10.5 8 15.5 17 5" /> : (
              <>
                <rect x="7" y="7" width="11" height="11" rx="1.5" />
                <path d="M13 5V3.5A1.5 1.5 0 0 0 11.5 2h-8A1.5 1.5 0 0 0 2 3.5v8A1.5 1.5 0 0 0 3.5 13H5" />
              </>
            )}
          </svg>
        </button>
        {copy === "manual" && (
          <label className={styles.fallback}>
            Copy this prompt and paste it into your agent.
            <textarea readOnly value={prompt} onFocus={event => event.currentTarget.select()} />
          </label>
        )}
        <button type="button" className={styles.choice} aria-expanded={open} aria-controls="contact-draft" onClick={() => setOpen(!open)}>
          Write it myself <span aria-hidden="true">{open ? "−" : "+"}</span>
        </button>
        <div ref={draft} id="contact-draft" hidden={!open} className={styles.draft}>
          {stage !== "sent" && <form onSubmit={submit}>
            <div className={styles.note}>
              <textarea name="message" aria-label="Message to Marek" placeholder="Hey Marek, I’m working on…" minLength={5} maxLength={4000} required readOnly={locked} />
              <input type="email" name="email" aria-label="Your reply email" placeholder="Your email" required maxLength={254} readOnly={locked} />
            </div>
            <input name="website" hidden tabIndex={-1} autoComplete="off" />
            <div className={styles.actions}>
              <fieldset disabled={locked}>
                <legend className="sr-only">What’s this about?</legend>
                <label><input type="radio" name="intent" value="collaboration" defaultChecked /> Collaboration</label>
                <label><input type="radio" name="intent" value="pro-bono" /> Pro bono</label>
                <label><input type="radio" name="intent" value="cv" /> Request CV</label>
              </fieldset>
              <div className={styles.buttons}>
                {locked && <button type="button" disabled={stage === "sending"} onClick={() => { setStage("write"); setStatus(""); }}>Edit</button>}
                <button className={styles.primary} disabled={stage === "sending"} type="submit">{locked ? "Send to Marek" : "Review"}</button>
              </div>
            </div>
          </form>}
          <p role="status">{status}</p>
          {stage === "sent" && <button onClick={() => { setStatus(""); setStage("write"); }}>Write another message</button>}
        </div>
        <a className={styles.choice} href="https://calendar.notion.so/meet/klenoticmarek/can-we-meet" target="_blank" rel="noopener noreferrer">
          Book a meeting <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
