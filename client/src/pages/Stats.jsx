import { useEffect, useState } from "react";
import { api } from "../api/client";
import StreakLedger from "../components/StreakLedger";

export default function Stats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.stats().then(setStats);
  }, []);

  if (!stats) return null;

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-xl sm:text-2xl text-paper-100 mb-6">Statistik</h1>

      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6">
        <div className="bg-ink-900 border border-ink-700 rounded p-3 sm:p-5 min-w-0">
          <p className="text-ink-600 text-[10px] sm:text-xs font-mono uppercase tracking-wide mb-1 sm:mb-2">Selesai</p>
          <p className="font-display text-2xl sm:text-4xl text-ember-400">{stats.completed}</p>
        </div>
        <div className="bg-ink-900 border border-ink-700 rounded p-3 sm:p-5 min-w-0">
          <p className="text-ink-600 text-[10px] sm:text-xs font-mono uppercase tracking-wide mb-1 sm:mb-2">Belum selesai</p>
          <p className="font-display text-2xl sm:text-4xl text-paper-100">{stats.pending}</p>
        </div>
        <div className="bg-ink-900 border border-ink-700 rounded p-3 sm:p-5 min-w-0">
          <p className="text-ink-600 text-[10px] sm:text-xs font-mono uppercase tracking-wide mb-1 sm:mb-2">Terlambat</p>
          <p className="font-display text-2xl sm:text-4xl text-rose-400">{stats.overdue}</p>
        </div>
      </div>

      <div className="bg-ink-900 border border-ink-700 rounded p-3 sm:p-5 mb-6">
        <p className="text-ink-600 text-xs font-mono uppercase tracking-wide mb-3">
          Jejak penyelesaian · 18 minggu terakhir
        </p>
        <StreakLedger heatmap={stats.heatmap} />
      </div>

      <div className="bg-ink-900 border border-ink-700 rounded p-5 mb-6">
        <p className="text-ink-600 text-xs font-mono uppercase tracking-wide mb-3">Tingkat penyelesaian</p>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-3 bg-ink-800 rounded overflow-hidden">
            <div className="h-full bg-ember-500 transition-all" style={{ width: `${completionRate}%` }} />
          </div>
          <span className="font-mono text-sm text-paper-100">{completionRate}%</span>
        </div>
      </div>

      <div className="bg-ink-900 border border-ink-700 rounded p-5">
        <p className="text-ink-600 text-xs font-mono uppercase tracking-wide mb-4">Tugas belum selesai per prioritas</p>
        <div className="flex flex-col gap-2">
          {["high", "medium", "low", "none"].map((p) => (
            <div key={p} className="flex items-center gap-3">
              <span className="text-paper-200 text-sm w-20 capitalize">{p === "none" ? "tanpa" : p}</span>
              <div className="flex-1 h-2 bg-ink-800 rounded overflow-hidden">
                <div
                  className="h-full bg-ember-500"
                  style={{ width: `${stats.pending > 0 ? (stats.byPriority[p] / stats.pending) * 100 : 0}%` }}
                />
              </div>
              <span className="text-ink-600 text-xs font-mono">{stats.byPriority[p]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
