import { NextResponse } from "next/server";
import { assessText } from "@/lib/scam";
import type { ScanInput } from "@/lib/types";

/**
 * Live scam-detection endpoint. Powers the "Post a job" preview and can be
 * called by any client to score arbitrary posting text.
 *
 *   POST /api/scam-check   { title?, description?, contactEmail?, ... }
 *   GET  /api/scam-check?q=some+text
 */
export async function POST(request: Request) {
  let body: ScanInput;
  try {
    body = (await request.json()) as ScanInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const assessment = assessText(body ?? {});
  return NextResponse.json({ ...assessment, scannedAt: new Date().toISOString() });
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const assessment = assessText({ description: q });
  return NextResponse.json({ ...assessment, scannedAt: new Date().toISOString() });
}
