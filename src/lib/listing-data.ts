import { cache } from "react";
import { supabase } from "@/lib/supabase";

export const getPlot = cache(async (id: string) => {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("properties")
    .select("*, property_images(path)")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  if (error) {
    throw new Error(`Could not load plot for server rendering: ${error.message}`);
  }
  return data;
});

export const getProject = cache(async (id: string) => {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("projects")
    .select("*, properties(*)")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();
  if (error) {
    throw new Error(`Could not load project for server rendering: ${error.message}`);
  }
  return data;
});

export const getHomepageListings = cache(async () => {
  if (!supabase) return null;
  const [plots, projects] = await Promise.all([
    supabase
      .from("properties")
      .select("*, property_images(path)")
      .eq("status", "approved")
      .eq("availability", "Available")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("*")
      .eq("status", "approved")
      .order("featured", { ascending: false })
      .limit(3),
  ]);
  if (plots.error) throw new Error(`Could not load homepage plots: ${plots.error.message}`);
  if (projects.error) throw new Error(`Could not load homepage projects: ${projects.error.message}`);
  return { plots: plots.data ?? [], projects: projects.data ?? [] };
});

export const getApprovedPlots = cache(async () => {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("properties")
    .select("*, property_images(path)")
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load plot listings: ${error.message}`);
  return data ?? [];
});

export const getApprovedProjects = cache(async () => {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("projects")
    .select("*, properties(price,availability,status)")
    .eq("status", "approved");
  if (error) throw new Error(`Could not load project listings: ${error.message}`);
  return data ?? [];
});
