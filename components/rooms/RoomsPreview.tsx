"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import ViewToggle from "@/components/layout/ViewToggle";
import { scrollToSection } from "@/lib/scrollToSection";
import { rooms } from "@/lib/rooms/definitions";
import { createScene, type SceneController } from "@/lib/rooms/scene";
import { createVisit } from "@/lib/rooms/session";
import type { Hotspot, RoomId } from "@/lib/rooms/types";
import styles from "./RoomsPreview.module.css";

export default function RoomsPreview({ embedded = false }: { embedded?: boolean }) {
  const [roomId, setRoomId] = useState<RoomId>("office");
  const [nearby, setNearby] = useState<Hotspot | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [selected, setSelected] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const prompt = useRef<HTMLButtonElement>(null);
  const cameraExtent = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const overlayFooter = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneController | null>(null);
  const visit = useRef(createVisit());
  const room = rooms[roomId];
  const Root = embedded ? "section" : "main";
  const RoomHeading = embedded ? "h2" : "h1";
  const showProjects = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    scrollToSection("projects");
  };

  useEffect(() => {
    const element = canvas.current, button = prompt.current;
    if (!element || !button) return;
    const controller = createScene({
      canvas: element, prompt: button, room, player: visit.current[roomId],
      scaleReference: cameraExtent.current ?? undefined,
      hud: embedded ? { top: header.current, bottom: overlayFooter.current } : undefined,
      onReady: () => setStatus("ready"), onError: () => setStatus("error"),
      onNearby: hotspot => { setNearby(hotspot); setSelected(null); },
      onMove: () => setSelected(null),
      onActivate: hotspot => {
        if (hotspot.action.kind === "door") {
          setStatus("loading"); setNearby(null); setSelected(null); setRoomId(hotspot.action.room);
        } else setSelected(hotspot.label);
      },
    });
    scene.current = controller;
    return () => { controller.destroy(); scene.current = null; };
  }, [room, roomId, attempt, embedded]);

  return (
    <Root className={`${styles.preview}${embedded ? ` ${styles.homepage}` : ""}`}
      style={{ "--room-aspect": room.width / room.height } as CSSProperties}
      aria-label={embedded ? "Explore Marek's office and home" : undefined}>
      {embedded && <div ref={cameraExtent} className={styles.cameraExtent} aria-hidden />}
      <header ref={header} className={styles.header}>
        {embedded ? <div className={styles.identity}><h1>Marek Klenotič</h1><p>Digital operations · MarTech · GTM</p></div>
          : <Link href="/" className={styles.back} aria-label="Back to the website">↖ <span>mklen</span></Link>}
        <div className={styles.roomTitle}><RoomHeading>{room.label}</RoomHeading><p>{room.subtitle}</p></div>
        {!embedded && <span className={styles.previewTag}>Local preview</span>}
      </header>
      <div className={styles.stage} style={{ backgroundImage: `url(${room.poster})` }}>
        <canvas ref={canvas} tabIndex={0} className={styles.canvas} data-room={roomId}
          aria-label={`${room.label}. Interactive room. Use arrow keys or W A S D to walk, Enter to interact, Escape to stop.`}
          aria-describedby="room-controls">
          Explore Marek&apos;s {room.label.toLowerCase()}. Use the keyboard destinations below to approach objects.
        </canvas>
        <button ref={prompt} className={styles.prompt} hidden={!nearby || status !== "ready"}
          onClick={() => scene.current?.activate()}>
          {nearby?.label}<span aria-hidden>↵</span>
        </button>
        {status !== "ready" && <div className={styles.loading} role="status">
          {status === "loading" ? "Opening the door…" : <><p>The room couldn&apos;t load.</p><button onClick={() => { setStatus("loading"); setAttempt(value => value + 1); }}>Try again</button></>}
        </div>}
        {selected && <div className={styles.selected} role="status"><strong>{selected}</strong><span>You&apos;re in the right place.</span><button onClick={() => setSelected(null)} aria-label="Close interaction">×</button></div>}
      </div>
      <div ref={overlayFooter} className={embedded ? styles.overlayFooter : undefined}>
        <footer className={styles.controls} id="room-controls">
          <p><span className={styles.desktopHint}>Click to walk. <kbd>WASD</kbd> / <kbd>↑↓←→</kbd> to move. <kbd>Enter</kbd> to interact.</span><span className={styles.touchHint}>Tap to walk. Swipe to scroll.</span></p>
        </footer>
        <nav className={styles.destinations} aria-label="Keyboard destinations">
          {room.hotspots.map(hotspot => <button key={hotspot.id} onClick={() => scene.current?.walkTo(hotspot)}>Walk to: {hotspot.label}</button>)}
        </nav>
        {embedded ? <div className={styles.continue}>
          <ViewToggle />
          <a href="#projects" onClick={showProjects} className={styles.projectsLink}><span className={styles.desktopScrollLabel}>Scroll for projects</span><span className={styles.compactScrollLabel}>Projects</span><span aria-hidden>↓</span></a>
        </div> : <p className={styles.checkpoint}>Movement preview · Office and home are ready to explore. Their stories come next.</p>}
      </div>
      <span className={styles.srOnly} role="status" aria-live="polite">{nearby ? `Nearby: ${nearby.label}. Press Enter in the room or use the interaction button.` : ""}</span>
    </Root>
  );
}
