import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const [showFeatures, setShowFeatures] = useState(false);

  return (
    <div className="min-h-dvh bg-[#0a0a1a] overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-[#00f0ff] opacity-[0.03] blur-[100px]" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-[#ff00aa] opacity-[0.03] blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#b44dff] opacity-[0.02] blur-[120px]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✨</span>
          <span className="neon-text-cyan text-xl font-bold tracking-tight">PeriGlow</span>
        </div>
        <div className="flex items-center gap-3">
          <a href="/login" className="nav-link text-sm">Log in</a>
          <a href="/signup" className="neon-btn text-sm py-2 px-4">Get Started</a>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 flex flex-col items-center justify-center px-6 pt-20 pb-32 max-w-6xl mx-auto">
        <div className="glass-card px-4 py-1.5 mb-8 inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#39ff14] pulse-glow" />
          <span className="text-xs text-gray-400 tracking-wider uppercase">For Perimenopause</span>
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-center max-w-4xl leading-tight">
          Understand Your{" "}
          <span className="neon-text-cyan">Symptoms</span>
          <br />
          <span className="neon-text-pink">Empower</span> Your{" "}
          <span className="neon-text-amber">Healthcare</span>
        </h1>

        <p className="text-lg sm:text-xl text-gray-400 text-center max-w-2xl mt-6 leading-relaxed">
          Track 34 curated perimenopause symptoms with a vibrant, easy-to-use tracker. 
          Get clear weekly and monthly reports you can share directly with your doctor — 
          turning subjective feelings into objective patterns.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mt-10">
          <a href="/signup" className="neon-btn text-lg py-3 px-8 group">
            Start Tracking Free
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </a>
          <button
            onClick={() => setShowFeatures(!showFeatures)}
            className="neon-btn neon-btn-pink text-lg py-3 px-8"
          >
            {showFeatures ? "Show Less ↑" : "See Features ↓"}
          </button>
        </div>

        {/* Features */}
        {showFeatures && (
          <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full animate-fade-in-up">
            <div className="glass-card p-6">
              <div className="text-3xl mb-3">📋</div>
              <h3 className="neon-text-cyan font-semibold mb-2">34 Curated Symptoms</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Expert-selected symptoms specific to perimenopause — from hot flashes to brain fog.
              </p>
            </div>
            <div className="glass-card p-6">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="neon-text-pink font-semibold mb-2">Weekly & Monthly Recaps</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                See patterns emerge with frequency tracking and trend visualizations.
              </p>
            </div>
            <div className="glass-card p-6">
              <div className="text-3xl mb-3">👩‍⚕️</div>
              <h3 className="neon-text-lime font-semibold mb-2">Doctor-Ready Reports</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Export clean PDF reports with symptom data for your next appointment.
              </p>
            </div>
            <div className="glass-card p-6">
              <div className="text-3xl mb-3">🌙</div>
              <h3 className="neon-text-amber font-semibold mb-2">Daily Notes</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Add personal notes alongside your symptom data for full context.
              </p>
            </div>
            <div className="glass-card p-6">
              <div className="text-3xl mb-3">🎨</div>
              <h3 className="neon-text-purple font-semibold mb-2">Beautiful Neon Design</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Dark mode with vibrant neon accents that makes tracking feel good.
              </p>
            </div>
            <div className="glass-card p-6">
              <div className="text-3xl mb-3">🔒</div>
              <h3 className="neon-text-cyan font-semibold mb-2">Private & Secure</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Your health data stays private with secure authentication.
              </p>
            </div>
          </div>
        )}

        {/* Free tier info */}
        <div className="mt-16 glass-card p-6 sm:p-8 w-full max-w-2xl text-center">
          <h2 className="neon-text-lime text-2xl font-bold mb-4">Free to Start</h2>
          <p className="text-gray-400 mb-6">
            Track your symptoms and get 3 months of history free. 
            Upgrade anytime for unlimited history, PDF exports, and custom insights.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
            <div className="glass-card p-4 flex-1 max-w-[200px] mx-auto">
              <div className="neon-text-cyan font-bold text-lg">Free</div>
              <div className="text-gray-400">$0</div>
              <ul className="text-gray-500 mt-2 space-y-1 text-xs">
                <li>✓ Daily symptom tracking</li>
                <li>✓ 3 months history</li>
                <li>✓ Weekly recaps</li>
              </ul>
            </div>
            <div className="glass-card p-4 flex-1 max-w-[200px] mx-auto border-[#ff00aa]">
              <div className="neon-text-pink font-bold text-lg">Premium</div>
              <div className="text-gray-400">$4.99/mo</div>
              <ul className="text-gray-500 mt-2 space-y-1 text-xs">
                <li>✓ Unlimited history</li>
                <li>✓ PDF doctor reports</li>
                <li>✓ Custom insights</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#00f0ff]/10 py-6 text-center">
        <p className="text-gray-600 text-sm">
          Made with ❤️ for the perimenopause community
        </p>
      </footer>
    </div>
  );
}