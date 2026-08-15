import type { Metadata } from "next";
import { SavedJobsList } from "@/components/saved-jobs-list";

export const metadata: Metadata = {
  title: "Saved jobs",
  description: "Roles you've saved on SafeHire, stored on your device.",
};

export default function SavedPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Saved jobs
        </h1>
        <p className="mt-3 text-muted-foreground">
          Your shortlist, kept on this device.
        </p>
      </div>
      <SavedJobsList />
    </div>
  );
}
