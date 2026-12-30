import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/plots",
  "Plots for Sale in Udhampur | Residential Land",
  "Browse approved residential and commercial plots for sale in Udhampur, Jammu and Kashmir. Explore locations, prices, areas and availability.",
  "/site-video-poster.jpg",
  ["plots for sale in Udhampur", "residential plots in Udhampur", "land for sale in Udhampur", "buy plot in Udhampur"],
);

export default function PlotsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
