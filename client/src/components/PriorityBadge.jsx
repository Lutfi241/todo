const styles = {
  high: "border-rose-500/40 text-rose-400 bg-rose-500/10",
  medium: "border-ember-500/40 text-ember-400 bg-ember-500/10",
  low: "border-dusk-400/40 text-dusk-400 bg-dusk-400/10",
  none: "",
};

const labels = { high: "Tinggi", medium: "Sedang", low: "Rendah" };

export default function PriorityBadge({ priority }) {
  if (!priority || priority === "none") return null;
  return (
    <span className={`text-[10px] font-mono uppercase tracking-wide border rounded px-1.5 py-0.5 ${styles[priority]}`}>
      {labels[priority]}
    </span>
  );
}
