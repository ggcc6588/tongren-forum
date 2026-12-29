import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "同人论坛",
    short_name: "同人论坛",
    description: "同人文、同人图与同好交流社区",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#17151b",
    theme_color: "#17151b",
    lang: "zh-CN",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
