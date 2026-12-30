import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/projects",
  "Land and Plot Projects in Udhampur",
  "Explore approved residential and commercial land projects in Udhampur and nearby areas, with plot availability shown clearly.",
  "/site-video-poster.jpg",
  ["land projects in Udhampur", "residential land in Jammu and Kashmir", "plots for sale in Udhampur"],
);

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
