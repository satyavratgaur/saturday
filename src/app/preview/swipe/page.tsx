"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SwipeDeck, MatchReveal } from "@/components/SwipeDeck";
import { Screen, Wordmark } from "@/components/ui";
import { CARD_POOL } from "../../../../convex/cardPool";

/**
 * Try the swipe without an account: /preview/swipe (add ?theme=night).
 * Six cards from the real pool; the "squad" is you plus 4 simulated friends.
 */
export default function SwipePreview() {
  const [round, setRound] = useState(0);
  const deck = useMemo(() => {
    const keys = ["run_dawn", "food_theirpick", "hike_predawn", "photo_golden", "water_buddy", "city_endofline"];
    const cards = keys.map((k) => CARD_POOL.find((c) => c.key === k)).filter((c): c is (typeof CARD_POOL)[number] => !!c);
    // Rotate each round so "Swipe again" starts on a different card.
    const r = round % cards.length;
    return [...cards.slice(r), ...cards.slice(0, r)].map((card) => ({ id: card.key, card }));
  }, [round]);
  const [result, setResult] = useState<null | { key: string; yes: number }>(null);

  function finish(picks: { id: string; yes: boolean }[]) {
    // 4 pretend friends who like whatever is earlier in the deck a bit more.
    const tally = deck.map((d, i) => ({
      key: d.id,
      yes: (picks.find((p) => p.id === d.id)?.yes ? 1 : 0) + [3, 2, 2, 1, 1, 0][i] - (Math.random() < 0.4 ? 1 : 0),
    }));
    tally.sort((a, b) => b.yes - a.yes);
    setResult({ key: tally[0].key, yes: Math.max(1, Math.min(5, tally[0].yes)) });
  }

  const winner = result ? deck.find((d) => d.id === result.key)?.card : null;

  return (
    <Screen>
      <header className="flex items-center justify-between pt-2">
        <Link href="/">
          <Wordmark className="text-xl" />
        </Link>
        <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold text-muted">Preview · Sunday Runners</span>
      </header>

      {!winner ? (
        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-widest text-sun">Week 4 · Pick the card</p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Would you do it?</h1>
          <p className="mb-6 mt-1 text-muted">Swipe right on the ones you&apos;d actually do. The squad&apos;s favourite becomes this week&apos;s one card.</p>
          <SwipeDeck key={round} items={deck} onSwipe={() => {}} onDone={finish} />
        </div>
      ) : (
        <div className="mt-8">
          <MatchReveal card={winner} yes={result!.yes} of={5} />
          <button
            className="mt-8 w-full rounded-2xl bg-surface-2 py-4 font-bold"
            onClick={() => {
              setResult(null);
              setRound((r) => r + 1);
            }}
          >
            Swipe again
          </button>
        </div>
      )}
    </Screen>
  );
}
