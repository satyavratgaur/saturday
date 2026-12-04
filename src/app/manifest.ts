import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Saturday",
    short_name: "Saturday",
    description: "One real-world card a week for your group chat. Photo or it didn't happen.",
    start_url: "/squads",
    display: "standalone",
    background_color: "#FFF4E6",
    theme_color: "#FFF4E6",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
