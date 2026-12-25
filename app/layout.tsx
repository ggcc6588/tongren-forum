import "./style.css";
export const metadata = { title: "同人论坛", description: "全球同人爱好者交流社区" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
