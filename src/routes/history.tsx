import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/history")({
  component: History,
});

function History() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState("");
  const [user, setUser] = useState<{ name?: string }>({});
  const [view, setView] = useState<"week" | "month">("week");
  const [weekData, setWeekData] = useState<{
    weekStart: string;
    weekEnd: string;
    symptoms: { symptom_id: number; name: string; category: string; count: number }[];
    notes: { log_date: string; notes: string }[];
  } | null>(null);
  const [monthData, setMonthData] = useState<{
    month: string;
    symptoms: { symptom_id: number; name: string; category: string; count: number }[];
    dailyCounts: { log_date: string; count: number }[];
    notes: { log_date: string; notes: string }[];
    totalLoggedDays: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const today = now.toISOString().split("T")[0];

  useEffect(() => {
    const sid = localStorage.getItem("periglow_session");
    const userData = localStorage.getItem("periglow_user");
    if (!sid) { router.navigate({ to: "/login" }); return; }
    setSessionId(sid);
    if (userData) setUser(JSON.parse(userData));
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    setLoading(true);

    const load = async () => {
      try {
        const { getWeekRecap, getMonthRecap } = await import("~/lib/symptoms");

        if (view === "week") {
          const data = await getWeekRecap({ data: { sessionId, endDate: today } });
          setWeekData(data as any);
        } else {
          const data = await getMonthRecap({ data: { sessionId, month: currentMonth } });
          setMonthData(data as any);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    load();
  }, [sessionId, view]);

  const handleLogout = () => {
    localStorage.removeItem("periglow_session");
    localStorage.removeItem("periglow_user");
    router.navigate({ to: "/" });
  };

  const getFrequencyColor = (count: number, total: number) => {
    const pct = count / total;
    if (pct >= 0.8) return "text-red-400 bg-red-500/10";
    if (pct >= 0.5) return "text-[#ffaa00] bg-[#ffaa00]/10";
    if (pct >= 0.2) return "text-[#00f0ff] bg-[#00f0ff]/10";
    return "text-gray-500 bg-gray-500/5";
  };

  const categoryColors: Record<string, string> = {
    Physical: "border-l-[#00f0ff]",
    Emotional: "border-l-[#ff00aa]",
    Cognitive: "border-l-[#b44dff]",
    Sleep: "border-l-[#39ff14]",
    Other: "border-l-[#ffaa00]",
  };

  return (
    <div className="min-h-dvh bg-[#0a0a1a]">
      <nav className="sticky top-0 z-50 bg-[#0a0a1a]/80 backdrop-blur-md border-b border-[#00f0ff]/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/dashboard" className="flex items-center gap-2">
            <span className="text-lg">✨</span>
            <span className="neon-text-cyan font-bold">PeriGlow</span>
          </a>
          <div className="flex items-center gap-4 text-sm">
            <a href="/dashboard" className="nav-link">Tracker</a>
            <a href="/history" className="nav-link active">History</a>
            <a href="/report" className="nav-link">Report</a>
            <span className="text-gray-600">|</span>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 text-xs">Logout</button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Symptom History</h1>
            <p className="text-gray-500 text-sm mt-1">View your symptom patterns over time</p>
          </div>
          <div className="flex glass-card p-1 gap-1">
            <button
              onClick={() => setView("week")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                view === "week" ? "bg-[#00f0ff]/15 neon-text-cyan" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setView("month")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                view === "month" ? "bg-[#ff00aa]/15 neon-text-pink" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Month
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="neon-text-cyan animate-pulse">Loading...</div>
          </div>
        ) : view === "week" && weekData ? (
          <>
            {/* Week Header */}
            <div className="glass-card p-5 mb-6">
              <h2 className="neon-text-cyan font-semibold mb-1">
                Week of {new Date(weekData.weekStart).toLocaleDateString()} – {new Date(weekData.weekEnd).toLocaleDateString()}
              </h2>
              <p className="text-gray-500 text-sm">{weekData.symptoms.length} symptoms tracked this week</p>
            </div>

            {/* Symptom frequency */}
            <div className="space-y-2">
              {weekData.symptoms.length === 0 && (
                <div className="glass-card p-8 text-center text-gray-500">
                  No symptoms logged this week. Start tracking on the dashboard!
                </div>
              )}
              {weekData.symptoms.map((sym) => (
                <div key={sym.symptom_id} className={`glass-card p-4 flex items-center justify-between border-l-4 ${categoryColors[sym.category] || "border-l-[#00f0ff]"}`}>
                  <div>
                    <span className="text-white font-medium">{sym.name}</span>
                    <span className="text-gray-600 text-xs ml-2">{sym.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {Array.from({ length: 7 }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-3 h-3 rounded-sm ${
                            i < sym.count ? "bg-[#00f0ff]" : "bg-gray-800"
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`px-2.5 py-0.5 rounded text-xs font-medium ${getFrequencyColor(sym.count, 7)}`}>
                      {sym.count}/7 days
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Notes */}
            {weekData.notes.length > 0 && (
              <div className="glass-card p-5 mt-6">
                <h3 className="neon-text-amber font-semibold mb-3">Week Notes</h3>
                <div className="space-y-2">
                  {weekData.notes.map((n) => (
                    <div key={n.log_date} className="text-sm text-gray-400">
                      <span className="text-gray-500 font-mono text-xs">{n.log_date}</span> — {n.notes}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : view === "month" && monthData ? (
          <>
            {/* Month Header */}
            <div className="glass-card p-5 mb-6">
              <h2 className="neon-text-pink font-semibold mb-1">
                {new Date(monthData.month + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </h2>
              <p className="text-gray-500 text-sm">
                {monthData.totalLoggedDays} days logged · {monthData.symptoms.length} symptoms tracked
              </p>
            </div>

            {/* Top symptoms */}
            <div className="glass-card p-5 mb-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-4">Top Symptoms</h3>
              {monthData.symptoms.slice(0, 10).map((sym, idx) => (
                <div key={sym.symptom_id} className="flex items-center gap-3 py-2 border-b border-[#00f0ff]/5 last:border-0">
                  <span className="text-gray-600 text-xs w-6">{idx + 1}.</span>
                  <span className="flex-1 text-white text-sm">{sym.name}</span>
                  <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00f0ff] to-[#ff00aa] rounded-full"
                      style={{ width: `${(sym.count / monthData.totalLoggedDays) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-16 text-right">{sym.count}/{monthData.totalLoggedDays} days</span>
                </div>
              ))}
              {monthData.symptoms.length === 0 && (
                <p className="text-gray-500 text-center py-4">No symptoms logged this month.</p>
              )}
            </div>

            {/* Notes */}
            {monthData.notes.length > 0 && (
              <div className="glass-card p-5">
                <h3 className="neon-text-amber font-semibold mb-3">Monthly Notes</h3>
                <div className="space-y-2">
                  {monthData.notes.map((n) => (
                    <div key={n.log_date} className="text-sm text-gray-400">
                      <span className="text-gray-500 font-mono text-xs">{n.log_date}</span> — {n.notes}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}