import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 1800;

// New Life Church Phnom Penh: the same public channel feed the iPhone app reads (YouTubeSermons.swift).
const FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=UCHzr_CacIUCtKbItU_MjiSA";

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const pick = (block: string, tag: string) => {
  const m = block.match(new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)</" + tag + ">"));
  return m ? decode(m[1].trim()) : "";
};

export async function GET() {
  try {
    const res = await fetch(FEED, { next: { revalidate: 1800 } });
    if (!res.ok) throw new Error("feed " + res.status);
    const xml = await res.text();
    const videos = (xml.match(/<entry>[\s\S]*?<\/entry>/g) || [])
      .map((e) => ({
        id: pick(e, "yt:videoId"),
        title: pick(e, "title"),
        published: pick(e, "published"),
        summary: pick(e, "media:description").slice(0, 2000),
      }))
      .filter((v) => /^[A-Za-z0-9_-]{11}$/.test(v.id));
    return NextResponse.json({ videos }, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400" } });
  } catch {
    return NextResponse.json({ videos: [], error: "unavailable" }, { status: 502 });
  }
}
