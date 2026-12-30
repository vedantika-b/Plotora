import ProjectsClient from "./ProjectsClient";
import { getApprovedProjects } from "@/lib/listing-data";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const rows = await getApprovedProjects();
  return (
    <ProjectsClient
      initialRows={rows ?? []}
      initialMessage={rows === null ? "Supabase is not configured." : ""}
    />
  );
}
