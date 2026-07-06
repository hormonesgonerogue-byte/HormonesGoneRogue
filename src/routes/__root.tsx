import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "~/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "PeriGlow — Perimenopause Symptom Tracker" },
      { name: "description", content: "Track your perimenopause symptoms with a vibrant, neon-themed daily tracker. Get clear recaps to share with your doctor." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" },
    ],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-dvh items-center justify-center bg-[#0a0a1a]">
      <div className="text-center glass-card p-12">
        <h1 className="neon-text-cyan text-6xl font-bold mb-4">404</h1>
        <p className="text-gray-400 text-lg mb-6">This page doesn't exist yet.</p>
        <a href="/" className="neon-btn">Go Home</a>
      </div>
    </div>
  ),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-[#0a0a1a]">
        {children}
        <Scripts />
      </body>
    </html>
  );
}