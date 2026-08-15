import type { MetadataRoute } from "next";
import { getAllJobs } from "@/lib/jobs";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/safety", "/post", "/saved", "/docs", "/about"].map(
    (path) => ({
      url: `${siteUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    }),
  );

  const jobRoutes = getAllJobs()
    .filter((j) => j.verified)
    .map((job) => ({
      url: `${siteUrl}/jobs/${job.slug}`,
      lastModified: new Date(job.postedAt),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

  return [...staticRoutes, ...jobRoutes];
}
