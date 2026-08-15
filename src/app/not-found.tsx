import Link from "next/link";
import { Compass, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
        <Compass className="h-8 w-8" strokeWidth={1.5} />
      </span>
      <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight">
        404
      </h1>
      <p className="mt-2 text-muted-foreground">
        We couldn&apos;t find that page. The role may have closed, or the link
        may be broken.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Back to jobs
        </Link>
      </Button>
    </div>
  );
}
