import type { MetadataRoute } from "next";
import { SITE } from "@/lib/data";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "MEE6 alternatives",
    description: "Free and fairer alternatives to MEE6 for Discord servers.",
    start_url: "/",
    display: "browser",
    background_color: "#0e1114",
    theme_color: "#0e1114",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
