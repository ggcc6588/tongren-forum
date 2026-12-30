"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export default function PwaRegister() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    let activeRegistration: ServiceWorkerRegistration | null = null;
    const refreshWorker = () => {
      if (document.visibilityState === "visible") void activeRegistration?.update().catch(() => undefined);
    };
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then((registration) => {
        activeRegistration = registration;
        void registration.update().catch(() => undefined);
      }).catch((error) => {
        console.error("Service worker registration failed:", error);
      });
      document.addEventListener("visibilitychange", refreshWorker);
      window.addEventListener("focus", refreshWorker);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      document.removeEventListener("visibilitychange", refreshWorker);
      window.removeEventListener("focus", refreshWorker);
    };
  }, []);

  async function installApp() {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setInstallPrompt(null);
      return;
    }
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setIosHelp((value) => !value);
  }

  if (installed) return null;
  const isIos = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);

  return (
    <div className="pwa-install-wrap">
      <button className="pwa-install-button" onClick={installApp}>
        {installPrompt ? "安装APP" : isIos ? "添加到桌面" : "安装APP"}
      </button>
      {iosHelp && (
        <div className="pwa-install-help">
          {isIos ? "在 Safari 中打开本网站，点击底部“分享”图标，再选择“添加到主屏幕”。" : "打开浏览器右上角菜单，选择“安装应用”或“添加到主屏幕”。"}
          <button onClick={() => setIosHelp(false)} aria-label="关闭">知道了</button>
        </div>
      )}
    </div>
  );
}
