"use client";

export const dynamic = "force-dynamic";

import { useState, useRef, useCallback } from "react";
import { useAuth } from "../../../features/auth/hooks/useAuth.js";
import logo from "../../../../public/logo.jpg";

export default function LoginPage() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Mouse spotlight on the white panel
  const leftPanelRef = useRef(null);
  const spotlightRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    if (!leftPanelRef.current || !spotlightRef.current) return;
    const rect = leftPanelRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.background = `radial-gradient(350px circle at ${x}px ${y}px, rgba(0,200,255,0.06) 0%, transparent 75%)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!spotlightRef.current) return;
    spotlightRef.current.style.background = "transparent";
  }, []);

  async function handleGoogleLogin() {
    setLoading(true);
    setError(null);
    try {
      await login();
    } catch (err) {
      // User closed the popup — silently re-enable the button, no error shown
      if (
        err.code === "auth/popup-closed-by-user" ||
        err.code === "auth/cancelled-popup-request"
      ) {
        setLoading(false);
        return;
      }
      setError(err.message ?? "Sign-in failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-[#06080f]">
      {/* ── LEFT — Form ── */}
      <div
        ref={leftPanelRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative flex flex-1 flex-col overflow-hidden bg-white"
      >
        {/* Dot grid layer */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(0,0,0,0.12) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        {/* Mouse spotlight layer */}
        <div
          ref={spotlightRef}
          className="pointer-events-none absolute inset-0 transition-[background] duration-150"
        />

        {/* Logo — top left */}
        <div className="relative z-10 p-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logo.src ?? logo}
            alt="Gekko Digital"
            style={{ height: "36px", width: "auto", objectFit: "contain" }}
          />
        </div>

        {/* Form — centred */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-8">
          <div className="w-full max-w-sm space-y-8">
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                Welcome back, Gekko.
              </h1>
              <p className="text-sm text-gray-400">
                Your stack misses you. Let&apos;s ship something.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-500">
                {error}
              </div>
            )}

            {/* Google button */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: "#06080f",
                color: "#fff",
                boxShadow:
                  "0 0 0 1px rgba(0,229,255,0.3), 0 0 20px rgba(0,229,255,0.08)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 0 0 1.5px rgba(0,229,255,0.7), 0 0 28px rgba(0,229,255,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow =
                  "0 0 0 1px rgba(0,229,255,0.3), 0 0 20px rgba(0,229,255,0.08)";
              }}
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  Signing you in…
                </>
              ) : (
                <>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5">
                      <path
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        fill="#EA4335"
                      />
                    </svg>
                  </span>
                  Continue with Google
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-400">
              Restricted to Gekko Digital team members only.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 p-8">
          <p className="text-xs text-gray-300">
            © {new Date().getFullYear()} Gekko Digital — A Gekko Group Company
          </p>
        </div>
      </div>

      {/* ── RIGHT — Dark neon panel ── */}
      <div
        className="relative hidden overflow-hidden lg:flex lg:flex-1"
        style={{ background: "#06080f" }}
      >
        {/* Neon boxy shapes */}
        <div
          className="absolute -top-10 -right-10 h-72 w-72 rounded-2xl"
          style={{
            border: "1.5px solid rgba(0,229,255,0.25)",
            boxShadow:
              "0 0 40px rgba(0,229,255,0.12), inset 0 0 40px rgba(0,229,255,0.04)",
            transform: "rotate(18deg)",
          }}
        />
        <div
          className="absolute top-16 right-10 h-48 w-48 rounded-xl"
          style={{
            background: "rgba(0,229,255,0.03)",
            border: "1px solid rgba(0,229,255,0.15)",
            boxShadow: "0 0 24px rgba(0,229,255,0.08)",
            transform: "rotate(10deg)",
          }}
        />
        <div
          className="absolute -bottom-16 -left-16 h-80 w-80 rounded-2xl"
          style={{
            border: "1.5px solid rgba(30,100,255,0.2)",
            boxShadow: "0 0 50px rgba(30,100,255,0.1)",
            transform: "rotate(-15deg)",
          }}
        />
        <div
          className="absolute top-1/3 left-10 h-24 w-24 rounded-xl"
          style={{
            background: "rgba(0,229,255,0.04)",
            border: "1px solid rgba(0,229,255,0.2)",
            boxShadow: "0 0 20px rgba(0,229,255,0.1)",
            transform: "rotate(-8deg)",
          }}
        />
        <div
          className="absolute bottom-1/3 left-1/4 h-12 w-52 rounded-lg"
          style={{
            background: "rgba(0,229,255,0.03)",
            border: "1px solid rgba(0,229,255,0.12)",
            boxShadow: "0 0 16px rgba(0,229,255,0.07)",
            transform: "rotate(6deg)",
          }}
        />
        <div
          className="absolute top-1/2 right-20 h-20 w-20 rounded-xl"
          style={{
            background: "rgba(0,229,255,0.05)",
            border: "1px solid rgba(0,229,255,0.3)",
            boxShadow: "0 0 30px rgba(0,229,255,0.15)",
            transform: "rotate(30deg)",
          }}
        />

        {/* Dot grid */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(0,229,255,0.12) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        {/* Glow orb */}
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(0,229,255,0.07) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex w-full flex-col justify-between p-14">
          {/* Spacer at top where badge was */}
          <div />

          {/* Centre headline */}
          <div className="space-y-5">
            <h2 className="text-4xl font-extrabold leading-tight text-white">
              Your company,
              <br />
              <span
                style={{
                  color: "#00e5ff",
                  textShadow: "0 0 20px rgba(0,229,255,0.4)",
                }}
              >
                one place.
              </span>
            </h2>
            <p
              className="max-w-xs text-sm leading-relaxed"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              Projects, people, leads, finance and GitHub — all in one hub built
              exclusively for the Gekko Digital team.
            </p>
          </div>

          {/* Bottom card */}
          <div
            className="rounded-2xl p-5"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(0,229,255,0.12)",
              boxShadow: "0 0 30px rgba(0,229,255,0.05)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="mb-3 flex items-center gap-2">
              <div
                className="h-px w-8"
                style={{
                  background: "linear-gradient(90deg, #00e5ff, transparent)",
                }}
              />
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: "rgba(0,229,255,0.6)" }}
              >
                Gekko Digital
              </span>
            </div>
            <p className="text-sm font-semibold text-white">
              A Gekko Group Company
            </p>
            <p
              className="mt-1 text-xs"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              Secure · Google SSO · Internal use only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
