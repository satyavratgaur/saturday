"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Gate } from "@/components/Gate";
import { Card, CardData } from "@/components/Card";
import { SwipeDeck } from "@/components/SwipeDeck";
import { useInvite } from "@/components/Invite";
import { BottomBar, Button, ErrorText, Screen, Spinner, errMsg } from "@/components/ui";

export default function DraftPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <Gate>
      <Draft squadId={id as Id<"squads">} />
    </Gate>
  );
}

function Draft({ squadId }: { squadId: Id<"squads"> }) {
  const router = useRouter();
  const data = useQuery(api.weeks.draft, { squadId });
  const ensureDraft = useMutation(api.weeks.ensureDraft);
  const vote = useMutation(api.weeks.vote);
  const lock = useMutation(api.weeks.lock);
  const redeal = useMutation(api.weeks.redeal);
  const [reswipe, setReswipe] = useState(0); // bump to swipe the whole deck again
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const invite = useInvite(data && "inviteCode" in data ? (data.inviteCode ?? "") : "", data && "squadName" in data ? (data.squadName ?? "") : "");

  // No week yet (or last one done) → deal.
  useEffect(() => {
    if (data && data.week === null) void ensureDraft({ squadId }).catch((e) => setErr(errMsg(e)));
  }, [data, ensureDraft, squadId]);

  // Already live/done → go to the week screen.
  useEffect(() => {
    if (data?.week && data.week.status !== "drafting") router.replace(`/s/${squadId}`);
  }, [data, router, squadId]);

  if (err && (!data || data.week === null))
    return (
      <Screen title="Something went wrong" back="/squads">
        <p className="text-muted">We couldn&apos;t deal this week&apos;s cards.</p>
        <ErrorText>{err}</ErrorText>
        <div className="mt-6">
          <Button
            onClick={() => {
              setErr("");
              void ensureDraft({ squadId }).catch((e) => setErr(errMsg(e)));
            }}
          >
            Try again
          </Button>
        </div>
      </Screen>
    );
  if (!data || data.week === null || data.week.status !== "drafting") return <Spinner />;

  const cands = data.candidates.filter((c) => c.card);
  const unswiped = cands.filter((c) => c.myVote === null);
  const showDeck = reswipe > 0 ? !finished : unswiped.length > 0 && !finished;
  const deckItems = (reswipe > 0 ? cands : unswiped).map((c) => ({ id: c._id, card: c.card as CardData }));
  const myYes = cands.filter((c) => c.myVote === true);

  async function doLock() {
    setErr("");
    setBusy(true);
    try {
      await lock({ weekId: data!.week!._id });
      router.replace(`/s/${squadId}`);
    } catch (e) {
      setErr(errMsg(e));
      setBusy(false);
    }
  }

  return (
    <Screen title={data.squadName} back="/squads">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-sun">Week {data.week.weekNo} · Pick the card</p>
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight">Would you do it?</h2>
        </div>
        <button className="shrink-0 rounded-full bg-surface-2 px-3 py-1.5 text-sm font-semibold" onClick={invite.share}>
          {invite.copied ? "Copied ✓" : "＋ Invite"}
        </button>
      </div>
      <p className="mt-1 text-muted">Swipe right on the ones you&apos;d actually do. The squad&apos;s favourite becomes this week&apos;s one card.</p>

      {data.memberCount < 3 && (
        <button className="mt-3 w-full rounded-2xl bg-hero px-4 py-3 text-left text-hero-ink" onClick={invite.share}>
          <span className="font-display font-extrabold">It&apos;s just {data.memberCount === 1 ? "you" : `${data.memberCount} of you`}.</span>{" "}
          <span className="text-sm opacity-80">{invite.copied ? "Link copied ✓" : "Tap to share the invite link →"}</span>
        </button>
      )}

      <div className="mt-6">
        {showDeck ? (
          <SwipeDeck
            key={reswipe}
            items={deckItems}
            onSwipe={(id, yes) => {
              vote({ candidateId: id as Id<"candidates">, yes }).catch((e) => setErr(errMsg(e)));
            }}
            onDone={() => setFinished(true)}
          />
        ) : (
          <div className="rise">
            <div className="rounded-3xl bg-surface p-5 text-center ring-1 ring-line">
              <p className="text-4xl">🙌</p>
              <p className="mt-2 font-display text-2xl font-extrabold">You&apos;re in</p>
              <p className="mt-1 text-muted">
                {data.votedCount} of {data.memberCount} swiped so far. The most-wanted card becomes the week.
              </p>
              <button
                className="mt-3 text-sm font-semibold text-muted underline"
                onClick={() => {
                  setFinished(false);
                  setReswipe((n) => n + 1);
                }}
              >
                Swipe again
              </button>
            </div>
            {myYes.length > 0 && (
              <div className="mt-6 space-y-3">
                <p className="text-sm font-bold uppercase tracking-widest text-muted">Your right swipes</p>
                {myYes.map((c) => (
                  <Card key={c._id} card={c.card as CardData} compact />
                ))}
              </div>
            )}
            {myYes.length === 0 && <p className="mt-6 text-center text-sm text-muted">You swiped left on everything. Picky. 👀</p>}
          </div>
        )}
      </div>

      {data.canRedeal && (
        <div className="mt-6 text-center">
          <button className="text-sm font-semibold text-muted underline" onClick={() => redeal({ weekId: data.week!._id }).catch((e) => setErr(errMsg(e)))}>
            Deal different cards
          </button>
        </div>
      )}

      <ErrorText>{err}</ErrorText>

      {data.isCreator && !showDeck && (
        <BottomBar>
          <Button onClick={doLock} disabled={busy || data.votedCount === 0}>
            {busy ? "Picking…" : `Reveal the match · ${data.votedCount} swiped`}
          </Button>
        </BottomBar>
      )}
    </Screen>
  );
}
