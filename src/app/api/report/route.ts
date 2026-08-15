import { NextResponse } from "next/server";
import { z } from "zod";

/**
 * Trust & safety report intake.
 * In this portfolio build the report is validated and logged server-side
 * (visible in Vercel function logs). In production this handler is where you
 * would persist to a database and notify the trust & safety team.
 */
const ReportSchema = z.object({
  jobId: z.string().min(1).max(80),
  jobTitle: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  reason: z.string().min(1).max(60),
  details: z.string().max(2000).optional(),
  email: z.union([z.string().email(), z.literal("")]).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const parsed = ReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid report.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const report = {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    ...parsed.data,
  };

  // Audit log — surfaces in `vercel logs` / local terminal.
  console.info("[safehire:report]", JSON.stringify(report));

  return NextResponse.json({
    ok: true,
    id: report.id,
    message: "Report received. Our trust & safety team will review it shortly.",
  });
}
