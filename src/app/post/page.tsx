import type { Metadata } from "next";
import { PostJobForm } from "@/components/post-job-form";

export const metadata: Metadata = {
  title: "Post a job",
  description:
    "Post a role on SafeHire. Every posting is scanned for recruitment-fraud signals in real time before it can go live.",
};

export default function PostPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Post a job
        </h1>
        <p className="mt-3 text-muted-foreground">
          Reach great candidates — and earn their trust. As you type, SafeHire
          scans your posting for scam signals and shows exactly what applicants
          will see. Clean postings only.
        </p>
      </div>
      <div className="mt-10">
        <PostJobForm />
      </div>
    </div>
  );
}
