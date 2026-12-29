import "./style.css";
export const metadata = { title: "同人网站｜在故事与热爱之间相遇", description: "同人文、同人图与同好交流社区" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
