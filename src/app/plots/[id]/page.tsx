import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlotDetailsClient from "./PlotDetailsClient";
import { getPlot } from "@/lib/listing-data";
import { pageMetadata } from "@/lib/seo";
import { imageUrl, supabase } from "@/lib/supabase";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const plot = await getPlot(id);
  if (!plot) {
    return {
      ...pageMetadata(
        `/plots/${encodeURIComponent(id)}`,
        "Plot listing in Udhampur",
        "View plot details and availability in Udhampur, Jammu and Kashmir.",
        null,
        ["plots for sale in Udhampur", "residential land in Jammu and Kashmir"],
      ),
      robots: { index: false, follow: true },
    };
  }
  const location = [plot.locality, plot.city, plot.city ? "Jammu and Kashmir" : ""].filter(Boolean).join(", ");
  const status = plot.availability === "Sold" ? "Sold" : plot.availability === "Available" ? "Available" : "Listing details";
  const typeAndNumber = `${plot.type || "Plot"} ${plot.plot_number}${plot.project_name ? `, ${plot.project_name}` : ""}`;
  const title = plot.availability === "Available"
    ? `${typeAndNumber} for Sale in ${plot.city || "Udhampur"}`
    : `${typeAndNumber} in ${plot.city || "Udhampur"}`;
  const detail = plot.description?.trim();
  const descriptionParts = [
    `${typeAndNumber} in ${location || "Udhampur"}.`,
    `${status}.`,
    plot.area_sqft != null ? `${plot.area_sqft} sq ft.` : "",
    plot.dimensions ? `${plot.dimensions}.` : "",
    plot.price != null ? `₹${Number(plot.price).toLocaleString("en-IN")}.` : "",
    detail || "",
  ].filter(Boolean);
  const fullDescription = descriptionParts.join(" ");
  const description = fullDescription.length > 160 ? `${fullDescription.slice(0, 157).trimEnd()}…` : fullDescription;
  const image = plot.property_images?.[0]?.path ? imageUrl(plot.property_images[0].path) : undefined;
  return pageMetadata(
    `/plots/${encodeURIComponent(id)}`,
    title,
    description,
    image ?? null,
    [plot.availability === "Available" ? "plots for sale" : "plot details", plot.city, plot.type, "Udhampur", "Jammu and Kashmir"].filter(Boolean),
  );
}

export default async function PlotPage({ params }: Props) {
  const { id } = await params;
  const plot = await getPlot(id);
  if (supabase && !plot) notFound();
  return <PlotDetailsClient initialPlot={plot} />;
}
