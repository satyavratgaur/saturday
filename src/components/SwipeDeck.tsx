"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardData } from "./Card";

export type DeckItem = { id: string; card: CardData };

const THRESHOLD = 90; // px of horizontal drag that counts as a swipe
const FLING_MS = 280;

/**
 * Tinder-style deck. Drag (mouse or touch), tap ✕ / ✓, or use ← / →.
 * The deck keeps its own order once mounted, so server updates never reshuffle it mid-swipe.
 */
export function SwipeDeck({
  items: initialItems,
  onSwipe,
  onDone,
}: {
  items: DeckItem[];
  onSwipe: (id: string, yes: boolean) => void;
  onDone?: (picks: { id: string; yes: boolean }[]) => void;
}) {
  const [items] = useState(initialItems);
  const [index, setIndex] = useState(0);
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exiting, setExiting] = useState<null | "left" | "right">(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const picks = useRef<{ id: string; yes: boolean }[]>([]);

  const top = items[index];

  const commit = useCallback(
    (yes: boolean) => {
      if (!top || exiting) return;
      setExiting(yes ? "right" : "left");
      try {
        navigator.vibrate?.(12);
      } catch {
        /* not supported */
      }
      window.setTimeout(() => {
        onSwipe(top.id, yes);
        picks.current = [...picks.current, { id: top.id, yes }];
        setExiting(null);
        setDx(0);
        setDy(0);
        const next = index + 1;
        setIndex(next);
        if (next >= items.length) onDone?.(picks.current);
      }, FLING_MS);
    },
    [top, exiting, onSwipe, index, items.length, onDone],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") commit(true);
      if (e.key === "ArrowLeft") commit(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commit]);

  if (!top) return null;

  const visible = items.slice(index, index + 3);
  const tx = exiting === "right" ? window.innerWidth * 1.2 : exiting === "left" ? -window.innerWidth * 1.2 : dx;
  const rot = exiting ? (exiting === "right" ? 24 : -24) : dx / 14;
  const yesOpacity = Math.min(Math.max(dx / THRESHOLD, 0), 1);
  const noOpacity = Math.min(Math.max(-dx / THRESHOLD, 0), 1);

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-muted">
        <span>
          Card {index + 1} of {items.length}
        </span>
        <span className="flex gap-1">
          {items.map((it, i) => (
            <span key={it.id} className={`h-1.5 w-5 rounded-full ${i < index ? "bg-ink" : i === index ? "bg-sun" : "bg-line"}`} />
          ))}
        </span>
      </div>

      <div className="relative grid">
        {visible
          .map((it, depth) => ({ it, depth }))
          .reverse()
          .map(({ it, depth }) => {
            const isTop = depth === 0;
            const style: React.CSSProperties = isTop
              ? {
                  transform: `translate(${tx}px, ${exiting ? dy : dy * 0.3}px) rotate(${rot}deg)`,
                  transition: dragging ? "none" : `transform ${FLING_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`,
                  touchAction: "none",
                  cursor: dragging ? "grabbing" : "grab",
                }
              : {
                  transform: `translateY(${depth * 12}px) scale(${1 - depth * 0.05})`,
                  transition: `transform ${FLING_MS}ms ease`,
                };
            return (
              <div
                key={it.id}
                className="[grid-area:1/1]"
                style={{ ...style, zIndex: 10 - depth }}
                onPointerDown={
                  isTop
                    ? (e) => {
                        if (exiting) return;
                        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                        start.current = { x: e.clientX, y: e.clientY };
                        setDragging(true);
                      }
                    : undefined
                }
                onPointerMove={
                  isTop
                    ? (e) => {
                        if (!start.current) return;
                        setDx(e.clientX - start.current.x);
                        setDy(e.clientY - start.current.y);
                      }
                    : undefined
                }
                onPointerUp={
                  isTop
                    ? () => {
                        start.current = null;
                        setDragging(false);
                        if (dx > THRESHOLD) commit(true);
                        else if (dx < -THRESHOLD) commit(false);
                        else {
                          setDx(0);
                          setDy(0);
                        }
                      }
                    : undefined
                }
                onPointerCancel={
                  isTop
                    ? () => {
                        start.current = null;
                        setDragging(false);
                        setDx(0);
                        setDy(0);
                      }
                    : undefined
                }
              >
                <Card card={it.card} />
                {isTop && (
                  <>
                    <span
                      className="pointer-events-none absolute left-5 top-16 -rotate-12 rounded-xl border-4 border-ok bg-bg px-3 py-1 font-display text-3xl font-extrabold text-ok"
                      style={{ opacity: yesOpacity }}
                    >
                      I&apos;M IN
                    </span>
                    <span
                      className="pointer-events-none absolute right-5 top-16 rotate-12 rounded-xl border-4 border-danger bg-bg px-3 py-1 font-display text-3xl font-extrabold text-danger"
                      style={{ opacity: noOpacity }}
                    >
                      NAH
                    </span>
                  </>
                )}
              </div>
            );
          })}
      </div>

      <div className="mt-8 flex items-center justify-center gap-6">
        <button
          type="button"
          aria-label="Nah"
          onClick={() => commit(false)}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-3xl font-bold text-danger shadow-lg ring-2 ring-line transition active:scale-90"
        >
          ✕
        </button>
        <button
          type="button"
          aria-label="I'm in"
          onClick={() => commit(true)}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-4xl font-bold text-accent-ink shadow-lg transition active:scale-90"
        >
          ✓
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-faint">Swipe right if you&apos;d actually do it · ← → on a keyboard</p>
    </div>
  );
}

/** "It's a match" reveal for the card the squad picked. */
export function MatchReveal({ card, yes, of }: { card: CardData; yes: number; of: number }) {
  return (
    <div className="rise text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-sun">This week&apos;s card</p>
      <h2 className="mt-1 font-display text-5xl font-extrabold tracking-tight">It&apos;s a match</h2>
      <p className="mt-2 text-muted">
        {yes} of {of} swiped right
      </p>
      <div className="mt-6 text-left">
        <Card card={card} tilt={-2} />
      </div>
    </div>
  );
}
