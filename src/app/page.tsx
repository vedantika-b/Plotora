import HomeClient from "./HomeClient";
import { getHomepageListings } from "@/lib/listing-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const listings = await getHomepageListings();
  return <HomeClient initialPlots={listings?.plots ?? []} initialProjects={listings?.projects ?? []} />;
}
