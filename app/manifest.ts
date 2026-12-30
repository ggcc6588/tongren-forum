import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "同人论坛",
    short_name: "同人",
    description: "同人文、同人图与同好交流社区",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#050f24",
    theme_color: "#050f24",
    lang: "zh-CN",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}