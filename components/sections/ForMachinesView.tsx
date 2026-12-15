"use client";

import { useEffect, useRef, useState } from "react";
import { useViewMode } from "@/hooks/useViewMode";
import { absoluteUrl } from "@/lib/site";
import styles from "./AgentPanel.module.css";

const tools = [
  ["get_profile", "Read my background and reviews"],
  ["explore_projects", "Search published projects"],
  ["search_knowledge", "Search public notes"],
  ["request_cv", "Ask me to review a CV request"],
  ["propose_collaboration", "Draft a collaboration email"],
  ["request_pro_bono", "Draft a pro bono request"],
];

function Copy({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState("");
  return <button onClick={async () => {
    try { await navigator.clipboard.writeText(value); setStatus("Copied"); }
    catch { setStatus("Select the text to copy"); }
    setTimeout(() => setStatus(""), 2200);
  }}>{status || label}</button>;
}

function Panel({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const modal = ref.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modal.showModal();
    return () => { modal.close(); document.body.style.overflow = previous; };
  }, []);
  const endpoint = window.location.origin + "/mcp";
  const prompt = "Read " + absoluteUrl("/index.html.md") + " and " + absoluteUrl("/for-machines.md") +
    ". Ask what I’m working on, find relevant examples, and draft a short introduction to Marek. Show me the message and ask before sending anything.";
  return (
    <dialog ref={ref} onCancel={close} className={styles.panel} aria-labelledby="agents-title">
      <header><h2 id="agents-title">For agents</h2><button onClick={close}>Close</button></header>
      <p>Paste this into your assistant to get started.</p>
      <blockquote>{prompt}</blockquote>
      <Copy label="Copy prompt" value={prompt} />
      <h3>Connect via MCP</h3>
      <p>In your assistant’s connector settings, add a remote server using Streamable HTTP. Paste this URL and select no authentication.</p>
      <div className={styles.endpoint}><code>{endpoint}</code><Copy value={endpoint} label="Copy URL" /></div>
      {window.location.origin !== new URL(absoluteUrl("/")).origin && <p>This is a preview address. Local servers are only reachable by clients on your machine.</p>}
      <dl>{tools.map(([name, description]) => <div key={name}><dt>{name}</dt><dd>{description}</dd></div>)}</dl>
      <p>Drafts go to the server for review. Ask your assistant to show you the exact email before approving delivery.</p>
      <footer><a href="/for-machines.md">Markdown profile</a><a href="/agents.md">Connection guide</a></footer>
    </dialog>
  );
}

export default function ForMachinesView() {
  const { mode, toggle } = useViewMode();
  return mode === "machines" ? <Panel close={toggle} /> : null;
}
