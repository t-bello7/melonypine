import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cryptogram",
    short_name: "Cryptogram",
    description:
      "The fastest and secured way to invest & explore the market sector with access to stocks, commodities, indices and share CFDs through our transparent trading platform.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6b7c8",
    theme_color: "#f6b7c8",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
  };
}
