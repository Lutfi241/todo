const labels = { daily: "Harian", weekly: "Mingguan", monthly: "Bulanan", yearly: "Tahunan" };

export default function RecurrenceBadge({ recurrence }) {
  if (!recurrence || recurrence === "none") return null;
  return (
    <span className="text-[10px] font-mono uppercase tracking-wide border border-sage-500/40 text-sage-400 bg-sage-500/10 rounded px-1.5 py-0.5">
      ↻ {labels[recurrence]}
    </span>
  );
}
