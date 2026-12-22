import type { MetadataRoute } from "next";
import { config } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/", "/api/share/"], disallow: ["/api/", "/*/account", "/*/track/", "/*/thank-you", "/*/reset-password"] }, sitemap: `${config.url}/sitemap.xml` };
}
