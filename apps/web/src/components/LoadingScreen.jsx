"use client";

import logo from "../../public/logo.jpg";

/**
 * Full-page branded loading screen.
 * Shown during initial auth resolution and any global loading state.
 *
 * @param {{ message?: string }} props
 */
export function LoadingScreen({ message = "Loading…" }) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8"
      style={{ background: "#06080f" }}
    >
      {/* Dot grid background */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(0,229,255,0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* Glow orb */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(0,229,255,0.07) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        {/* Logo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo.src ?? logo}
          alt="Gekko Digital"
          style={{ height: "40px", width: "auto", objectFit: "contain" }}
        />

        {/* Neon spinner */}
        <div
          className="h-8 w-8 animate-spin rounded-full border-2"
          style={{
            borderColor: "rgba(0,229,255,0.15)",
            borderTopColor: "#00e5ff",
            boxShadow: "0 0 12px rgba(0,229,255,0.4)",
          }}
        />

        {/* Message */}
        <p
          className="text-xs font-medium uppercase tracking-widest"
          style={{ color: "rgba(0,229,255,0.5)" }}
        >
          {message}
        </p>
      </div>
    </div>
  );
}
