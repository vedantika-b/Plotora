import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectClient from "./ProjectClient";
import { getProject } from "@/lib/listing-data";
import { pageMetadata } from "@/lib/seo";
import { imageUrl, supabase } from "@/lib/supabase";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const project = await getProject(id);
  if (!project) {
    return {
      ...pageMetadata(
        `/projects/${encodeURIComponent(id)}`,
        "Land project in Udhampur",
        "View land project details in Udhampur, Jammu and Kashmir.",
        null,
        ["land projects in Udhampur", "residential land in Jammu and Kashmir"],
      ),
      robots: { index: false, follow: true },
    };
  }
  const location = [project.city, project.city ? "Jammu and Kashmir" : ""].filter(Boolean).join(", ");
  const description = project.description
    ? `${project.description.trim().slice(0, 145)}${project.description.trim().length > 145 ? "…" : ""}`
    : `Explore ${project.type || "land"} project ${project.name} in ${location || "Udhampur"}, with plot availability and project details.`;
  const image = project.image_path ? imageUrl(project.image_path) : undefined;
  return pageMetadata(
    `/projects/${encodeURIComponent(id)}`,
    `${project.name} | ${location || "Udhampur"}`,
    description,
    image ?? null,
    [project.type, "land project", project.city, "Udhampur", "Jammu and Kashmir"].filter(Boolean),
  );
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const project = await getProject(id);
  if (supabase && !project) notFound();
  return <ProjectClient initialProject={project} />;
}
