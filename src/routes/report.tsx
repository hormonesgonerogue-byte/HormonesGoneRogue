import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/report")({
  component: Report,
});

function Report() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState("");
  const [user, setUser] = useState<{ id?: string; name?: string; email?: string }>({});
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [reportData, setReportData] = useState<{
    symptoms: { symptom_id: number; name: string; category: string; count: number }[];
    notes: { log_date: string; notes: string }[];
    totalDays: number;
    startDate?: string;
    endDate?: string;
    month?: string;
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
        if (period === "week") {
          const data = await getWeekRecap({ data: { sessionId, endDate: today } });
          setReportData(data as any);
        } else {
          const data = await getMonthRecap({ data: { sessionId, month: currentMonth } });
          setReportData(data as any);
        }
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    load();
  }, [sessionId, period]);

  const handlePrint = () => {
    window.print();
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Physical": return "#00f0ff";
      case "Emotional": return "#ff00aa";
      case "Cognitive": return "#b44dff";
      case "Sleep": return "#39ff14";
      default: return "#ffaa00";
    }
  };

  const doctorInfo = {
    name: "______",
    clinic: "______",
    date: new Date().toLocaleDateString(),
  };

  return (
    <div className="min-h-dvh bg-[#0a0a1a]">
      {/* Navbar - hidden on print */}
      <nav className="no-print sticky top-0 z-50 bg-[#0a0a1a]/80 backdrop-blur-md border-b border-[#00f0ff]/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/dashboard" className="flex items-center gap-2">
            <span className="text-lg">✨</span>
            <span className="neon-text-cyan font-bold">PeriGlow</span>
          </a>
          <div className="flex items-center gap-4 text-sm">
            <a href="/dashboard" className="nav-link">Tracker</a>
            <a href="/history" className="nav-link">History</a>
            <a href="/report" className="nav-link active">Report</a>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Controls - hidden on print */}
        <div className="no-print flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Doctor Report</h1>
            <p className="text-gray-500 text-sm mt-1">Print or share with your healthcare provider</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="glass-card p-1 flex gap-1">
              <button
                onClick={() => setPeriod("week")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  period === "week" ? "bg-[#00f0ff]/15 neon-text-cyan" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                This Week
              </button>
              <button
                onClick={() => setPeriod("month")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  period === "month" ? "bg-[#ff00aa]/15 neon-text-pink" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                This Month
              </button>
            </div>
            <button onClick={handlePrint} className="neon-btn neon-btn-amber text-sm">
              🖨️ Print / Save PDF
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="neon-text-cyan animate-pulse">Loading...</div>
          </div>
        ) : reportData ? (
          <>
            {/* Report Content - prints cleanly */}
            <div className="glass-card p-6 sm:p-8 md:p-10" id="report-content">
              {/* Header */}
              <div className="border-b border-[#00f0ff]/20 pb-6 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-white">PeriGlow Symptom Report</h1>
                    <p className="text-gray-400 text-sm mt-1">Perimenopause Symptom Tracker</p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    <p>Report Date: {doctorInfo.date}</p>
                  </div>
                </div>
              </div>

              {/* Patient Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 p-4 bg-[#0a0a1a]/50 rounded-lg border border-[#00f0ff]/10">
                <div>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">Patient</span>
                  <p className="text-white font-medium">{user.name || "______"}</p>
                </div>
                <div>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">Email</span>
                  <p className="text-white">{user.email || "______"}</p>
                </div>
                <div>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">Doctor</span>
                  <p className="text-white">{doctorInfo.name}</p>
                </div>
                <div>
                  <span className="text-gray-500 text-xs uppercase tracking-wider">Clinic</span>
                  <p className="text-white">{doctorInfo.clinic}</p>
                </div>
              </div>

              {/* Period */}
              <div className="mb-6">
                <h2 className="neon-text-cyan font-semibold text-lg mb-1">
                  {period === "week"
                    ? `Weekly Recap: ${reportData.startDate} – ${reportData.endDate}`
                    : `Monthly Recap: ${new Date((reportData as any).month + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
                </h2>
                <p className="text-gray-500 text-sm">
                  {reportData.symptoms.length} symptoms tracked · {reportData.totalDays} day period
                </p>
              </div>

              {/* Symptom frequency table */}
              <table className="w-full mb-6">
                <thead>
                  <tr className="border-b border-[#00f0ff]/20 text-left">
                    <th className="pb-2 text-xs uppercase tracking-wider text-gray-500 font-medium">Symptom</th>
                    <th className="pb-2 text-xs uppercase tracking-wider text-gray-500 font-medium">Category</th>
                    <th className="pb-2 text-xs uppercase tracking-wider text-gray-500 font-medium text-right">Frequency</th>
                    <th className="pb-2 text-xs uppercase tracking-wider text-gray-500 font-medium text-right">% of Days</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.symptoms.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-gray-500">No symptoms logged in this period.</td>
                    </tr>
                  ) : (
                    reportData.symptoms.map((sym) => (
                      <tr key={sym.symptom_id} className="border-b border-[#00f0ff]/5">
                        <td className="py-2.5 text-white">{sym.name}</td>
                        <td className="py-2.5">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              background: `${getCategoryColor(sym.category)}15`,
                              color: getCategoryColor(sym.category),
                              border: `1px solid ${getCategoryColor(sym.category)}30`,
                            }}
                          >
                            {sym.category}
                          </span>
                        </td>
                        <td className="py-2.5 text-right text-gray-300">{sym.count}/{reportData.totalDays}</td>
                        <td className="py-2.5 text-right">
                          <span className="font-medium" style={{ color: getCategoryColor(sym.category) }}>
                            {((sym.count / reportData.totalDays) * 100).toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {/* Notes section */}
              {reportData.notes && reportData.notes.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-3">Patient Notes</h3>
                  <div className="space-y-2">
                    {reportData.notes.map((n) => (
                      <div key={n.log_date} className="text-sm text-gray-400 bg-[#0a0a1a]/30 p-3 rounded-lg">
                        <span className="text-gray-500 font-mono text-xs block mb-1">{n.log_date}</span>
                        {n.notes}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer info */}
              <div className="mt-8 pt-4 border-t border-[#00f0ff]/10 text-xs text-gray-600">
                <p>Generated by PeriGlow — Perimenopause Symptom Tracker</p>
                <p>This report is intended for informational purposes and should be reviewed with your healthcare provider.</p>
              </div>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}