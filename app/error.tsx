"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Forum page error:", error);
  }, [error]);

  return (
    <main role="alert" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#111d2b", color: "#e4edf5" }}>
      <section style={{ width: "min(100%, 460px)", padding: 24, border: "1px solid #304a62", borderRadius: 16, background: "#192b3e" }}>
        <h1 style={{ marginTop: 0 }}>页面暂时没有正常加载</h1>
        <p style={{ lineHeight: 1.8, color: "#a2b7c9" }}>可能是网络中断或浏览器缓存异常。你可以先重新加载页面；如果仍然无法使用，请把此页面截图发给管理员。</p>
        <button onClick={() => reset()} style={{ minHeight: 46, padding: "10px 18px", border: 0, borderRadius: 10, background: "#477eae", color: "white" }}>重新加载页面</button>
        <button onClick={() => window.location.reload()} style={{ minHeight: 46, marginLeft: 8, padding: "10px 18px", border: "1px solid #54718c", borderRadius: 10, background: "transparent", color: "white" }}>刷新网站</button>
        {error.digest ? <p style={{ fontSize: 12, opacity: .7 }}>错误编号：{error.digest}</p> : null}
      </section>
    </main>
  );
}
