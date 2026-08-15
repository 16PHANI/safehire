import { NextResponse } from "next/server";
import { DEFAULT_FILTERS, filterJobs, getAllJobs } from "@/lib/jobs";

/**
 * Read-only jobs API.
 *   GET /api/jobs            -> all postings (with risk assessments)
 *   GET /api/jobs?q=python   -> keyword-filtered
 */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = params.get("q") ?? "";
  const verifiedOnly = params.get("verified") === "true";

  const all = getAllJobs();
  const jobs = filterJobs(all, {
    ...DEFAULT_FILTERS,
    q,
    verifiedOnly,
    sort: q ? "relevance" : "newest",
  });

  return NextResponse.json({
    count: jobs.length,
    total: all.length,
    jobs,
  });
}
