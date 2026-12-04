import type { Metadata } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";

/** Invite links preview as "Join Sunday Runners on Saturday" in WhatsApp / iMessage. */
export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  try {
    // Pass the URL explicitly: Next inlines NEXT_PUBLIC_* in our code at build time, not inside node_modules.
    const p = await fetchQuery(api.squads.preview, { code }, { url: process.env.NEXT_PUBLIC_CONVEX_URL });
    if (p) {
      const title = `Join ${p.name} on Saturday`;
      const description = `${p.creatorName} invited you. ${p.memberCount} ${p.memberCount === 1 ? "friend" : "friends"}, one real-world card a week. Photo or it didn't happen.`;
      return {
        title,
        description,
        openGraph: { title, description, url: `/join/${code}`, images: [{ url: "/og.png", width: 1200, height: 630 }] },
        twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
      };
    }
  } catch {
    /* fall back to the site-wide preview */
  }
  return { title: "You're invited to Saturday" };
}

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
