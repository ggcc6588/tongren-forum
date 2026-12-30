import type { Metadata, Viewport } from "next";
import PwaRegister from "./pwa-register";
import "./style.css";

export const metadata: Metadata = {
  title: "同人论坛｜让热爱，自由相遇",
  description: "同人文、同人图与同好交流社区",
  applicationName: "同人论坛",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "同人论坛" },
  formatDetection: { telephone: false },
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050f24"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body><PwaRegister />{children}</body></html>;
}