import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
});

interface Symptom {
  id: number;
  name: string;
  category: string;
}

const CATEGORIES = ["Physical", "Emotional", "Cognitive", "Sleep", "Other"];

function Dashboard() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string>("");
  const [user, setUser] = useState<{ name?: string }>({});
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState("");
  const [logDate, setLogDate] = useState(new Date().toISOString().split("T")[0]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load session data
  useEffect(() => {
    const sid = localStorage.getItem("periglow_session");
    const userData = localStorage.getItem("periglow_user");
    if (!sid) {
      router.navigate({ to: "/login" });
      return;
    }
    setSessionId(sid);
    if (userData) setUser(JSON.parse(userData));
  }, []);

  // Load symptoms and today's log
  useEffect(() => {
    if (!sessionId) return;

    const load = async () => {
      try {
        const { getSymptoms, getDailyLog } = await import("~/lib/symptoms");
        const symRes = await getSymptoms();
        setSymptoms(symRes.symptoms);

        // Load today's log
        const today = new Date().toISOString().split("T")[0];
        const logRes = await getDailyLog({ data: { sessionId, logDate: today } });
        if (logRes.log) {
          setSelectedSymptoms(new Set(logRes.log.symptomIds));
          setNotes(logRes.log.notes || "");
        }
      } catch (err) {
        console.error("Failed to load data", err);
      }
      setLoading(false);
    };
    load();
  }, [sessionId]);

  // Re-fetch when date changes
  useEffect(() => {
    if (!sessionId || loading) return;
    const loadDate = async () => {
      try {
        const { getDailyLog } = await import("~/lib/symptoms");
        const logRes = await getDailyLog({ data: { sessionId, logDate } });
        if (logRes.log) {
          setSelectedSymptoms(new Set(logRes.log.symptomIds));
          setNotes(logRes.log.notes || "");
        } else {
          setSelectedSymptoms(new Set());
          setNotes("");
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadDate();
  }, [logDate, sessionId, loading]);

  const toggleSymptom = (id: number) => {
    const next = new Set(selectedSymptoms);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedSymptoms(next);
    setSaved(false);
  };

  const handleSave = async () => {
    if (!sessionId) return;
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const { saveDailyLog } = await import("~/lib/symptoms");
      const res = await saveDailyLog({
        data: {
          sessionId,
          logDate,
          notes,
          symptomIds: Array.from(selectedSymptoms),
        },
      });
      if ("error" in res) {
        setError(res.error as string);
      } else {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      setError("Failed to save. Please try again.");
    }
    setSaving(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("periglow_session");
    localStorage.removeItem("periglow_user");
    router.navigate({ to: "/" });
  };

  const groupedSymptoms = CATEGORIES.map(cat => ({
    category: cat,
    items: symptoms.filter(s => s.category === cat),
  })).filter(g => g.items.length > 0);

  const todayStr = new Date().toISOString().split("T")[0];
  const isToday = logDate === todayStr;

  if (loading) {
    return (
      <div className="min-h-dvh bg-[#0a0a1a] flex items-center justify-center">
        <div className="neon-text-cyan text-lg animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#0a0a1a]">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-[#0a0a1a]/80 backdrop-blur-md border-b border-[#00f0ff]/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/dashboard" className="flex items-center gap-2">
            <span className="text-lg">✨</span>
            <span className="neon-text-cyan font-bold">PeriGlow</span>
          </a>
          <div className="flex items-center gap-4 text-sm">
            <a href="/dashboard" className="nav-link active">Tracker</a>
            <a href="/history" className="nav-link">History</a>
            <a href="/report" className="nav-link">Report</a>
            <span className="text-gray-600">|</span>
            <span className="text-gray-400 text-xs">{user.name || ""}</span>
            <button onClick={handleLogout} className="text-gray-500 hover:text-red-400 text-xs">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Date header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Daily Symptom Tracker</h1>
            <p className="text-gray-500 text-sm mt-1">{isToday ? "How are you feeling today?" : `Logging for ${logDate}`}</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              className="neon-input text-sm w-auto py-2 px-3"
            />
            {!isToday && (
              <button
                onClick={() => setLogDate(todayStr)}
                className="text-xs neon-text-cyan hover:underline"
              >
                Back to Today
              </button>
            )}
          </div>
        </div>

        {/* Error / Success */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm mb-6">
            {error}
          </div>
        )}
        {saved && (
          <div className="bg-[#39ff14]/10 border border-[#39ff14]/30 rounded-lg px-4 py-3 text-[#39ff14] text-sm mb-6 flex items-center gap-2">
            <span>✓</span>
            <span>Saved successfully for {logDate}</span>
          </div>
        )}

        {/* Stats bar */}
        <div className="glass-card px-5 py-3 mb-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-gray-400">
            <span className="neon-text-cyan font-bold">{selectedSymptoms.size}</span> / {symptoms.length} symptoms checked
          </span>
          <span className="text-sm text-gray-500">
            {((selectedSymptoms.size / symptoms.length) * 100).toFixed(0)}% tracked
          </span>
        </div>

        {/* Symptoms checklist by category */}
        <div className="space-y-6">
          {groupedSymptoms.map((group) => (
            <div key={group.category} className="glass-card p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-3">
                {group.category}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1">
                {group.items.map((symptom) => (
                  <label
                    key={symptom.id}
                    className={`neon-label rounded-lg transition-all ${
                      selectedSymptoms.has(symptom.id)
                        ? "bg-[#00f0ff]/10 border border-[#00f0ff]/30"
                        : "border border-transparent"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedSymptoms.has(symptom.id)}
                      onChange={() => toggleSymptom(symptom.id)}
                      className="neon-checkbox"
                    />
                    <span className={selectedSymptoms.has(symptom.id) ? "neon-text-cyan" : ""}>
                      {symptom.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Notes */}
        <div className="glass-card p-5 mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-3">
            Daily Notes
          </h2>
          <textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setSaved(false);
            }}
            placeholder="How are you feeling today? Any additional context..."
            className="neon-input min-h-[100px] resize-y"
          />
        </div>

        {/* Save button */}
        <div className="flex justify-center mt-8 mb-12">
          <button
            onClick={handleSave}
            disabled={saving}
            className="neon-btn neon-btn-lime text-lg py-3 px-10"
          >
            {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Today's Log"}
          </button>
        </div>
      </main>
    </div>
  );
}