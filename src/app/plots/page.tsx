import PlotsClient from "./PlotsClient";
import { getApprovedPlots } from "@/lib/listing-data";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export const dynamic = "force-dynamic";

export default async function PlotsPage({ searchParams }: Props) {
  const [params, rows] = await Promise.all([searchParams, getApprovedPlots()]);
  const q = typeof params.q === "string" ? params.q : "";
  return (
    <PlotsClient
      initialRows={rows ?? []}
      initialQuery={q}
      initialMessage={rows === null ? "Supabase is not configured." : ""}
    />
  );
}
