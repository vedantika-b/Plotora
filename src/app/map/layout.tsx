import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/map",
  "Plot Map in Udhampur | Find Land and Properties",
  "Explore approved plots with saved locations on the Jasvi Properties map in Udhampur, Jammu and Kashmir.",
  "/site-video-poster.jpg",
  ["plot map Udhampur", "plots for sale in Udhampur", "land in Jammu and Kashmir"],
);

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
