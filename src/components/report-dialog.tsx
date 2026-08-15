"use client";

import * as React from "react";
import { Flag, CheckCircle2, Loader2, Mail } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input, Textarea } from "@/components/ui/input";

const REASONS = [
  { value: "payment", label: "Asked me to pay money or a fee" },
  { value: "financial", label: "Requested bank / card / crypto details" },
  { value: "identity", label: "Requested ID documents (SSN, Aadhaar, passport)" },
  { value: "contact", label: "Suspicious contact (WhatsApp / personal email)" },
  { value: "impersonation", label: "Fake or impersonated company" },
  { value: "other", label: "Something else" },
];

const SUPPORT_EMAIL = "safety@safehire.example";

export function ReportDialog({
  jobId,
  jobTitle,
  company,
  trigger,
}: {
  jobId: string;
  jobTitle: string;
  company: string;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [details, setDetails] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );

  const reset = () => {
    setReason("");
    setDetails("");
    setEmail("");
    setStatus("idle");
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, jobTitle, company, reason, details, email }),
      });
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    `Report: ${jobTitle} at ${company}`,
  )}&body=${encodeURIComponent(
    `Job ID: ${jobId}\nReason: ${
      REASONS.find((r) => r.value === reason)?.label ?? "(not specified)"
    }\nDetails: ${details || "(none)"}`,
  )}`;

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setTimeout(reset, 200);
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button variant="outline" size="sm">
            <Flag className="h-4 w-4" strokeWidth={1.75} />
            Report this job
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        {status === "done" ? (
          <div className="flex flex-col items-center py-4 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="h-7 w-7 text-success" strokeWidth={2} />
            </div>
            <DialogTitle className="mt-4">Report received</DialogTitle>
            <DialogDescription className="mt-2 max-w-sm">
              Thank you for helping keep SafeHire safe. Our trust &amp; safety team
              reviews every report, usually within 24 hours. If this posting broke
              the rules, we&apos;ll take it down.
            </DialogDescription>
            <DialogClose asChild>
              <Button className="mt-6">Done</Button>
            </DialogClose>
          </div>
        ) : (
          <form onSubmit={submit}>
            <DialogHeader>
              <DialogTitle>Report this job</DialogTitle>
              <DialogDescription>
                Reporting{" "}
                <span className="font-medium text-foreground">{jobTitle}</span> at{" "}
                <span className="font-medium text-foreground">{company}</span>. If a
                recruiter ever asks you for money or financial details,{" "}
                <span className="font-medium text-foreground">
                  do not pay and report it here
                </span>
                .
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="report-reason">What&apos;s wrong?</Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id="report-reason">
                    <SelectValue placeholder="Choose a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    {REASONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="report-details">Details (optional)</Label>
                <Textarea
                  id="report-details"
                  placeholder="What happened? Include any messages, links, or requests for money."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  maxLength={1000}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="report-email">Your email (optional)</Label>
                <Input
                  id="report-email"
                  type="email"
                  placeholder="you@example.com — only if you'd like a follow-up"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {status === "error" && (
                <p className="text-sm text-danger">
                  Something went wrong sending your report. You can also email us
                  directly at{" "}
                  <a href={mailto} className="font-medium underline">
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </p>
              )}
            </div>

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="ghost"
                asChild
                className="sm:mr-auto"
              >
                <a href={mailto}>
                  <Mail className="h-4 w-4" strokeWidth={1.75} />
                  Email support instead
                </a>
              </Button>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" variant="danger" disabled={!reason || status === "sending"}>
                {status === "sending" ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2} />
                ) : (
                  <Flag className="h-4 w-4" strokeWidth={1.75} />
                )}
                Submit report
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
