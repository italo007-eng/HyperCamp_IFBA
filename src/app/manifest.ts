import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HyperCamp · IFBA Irecê",
    short_name: "HyperCamp",
    description: "O app dos estudantes do Campus Irecê.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0d0f17",
    theme_color: "#0d0f17",
    lang: "pt-BR",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
