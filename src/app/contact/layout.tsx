import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/contact",
  "Contact | Udhampur",
  "Contact Jasvi Properties in Udhampur about buying a plot, listing land, or learning more about a property.",
  "/site-video-poster.jpg",
  ["contact Jasvi Properties", "property dealers in Udhampur", "buy plot in Udhampur"],
);

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
