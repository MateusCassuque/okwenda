import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Okwenda — Agência de Turismo",
    short_name: "Okwenda",
    description:
      "Agência de turismo em Lubango, Huíla. Roteiros e pacotes nacionais, hotéis, transporte, guias e passagens aéreas.",
    start_url: "/",
    display: "standalone",
    background_color: "#071C33",
    theme_color: "#071C33",
    lang: "pt-PT",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
