import type { MetadataRoute } from "next";
import { SITE_IS_INDEXABLE, SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(SITE_IS_INDEXABLE ? { sitemap: new URL("/sitemap.xml", SITE_URL).toString() } : {}),
  };
}
