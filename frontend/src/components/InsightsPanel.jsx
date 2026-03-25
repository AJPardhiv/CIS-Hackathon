import { motion } from "framer-motion";

function statusBadge(status) {
  switch (status) {
    case "SAFE":
      return "bg-green-500/20 text-green-300 border-green-400/40";
    case "WARNING":
      return "bg-amber-500/20 text-amber-300 border-amber-400/40";
    default:
      return "bg-red-500/20 text-red-300 border-red-400/40";
  }
}

function InsightsPanel({
  shipments,
  selectedShipment,
  selectedShipmentId,
  onSelectShipment,
  onApproveReroute,
  onRejectReroute,
  loading
}) {
  const suggestion = selectedShipment?.suggestedAlternateRoute;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 rounded-2xl border border-white/10 bg-command-panel/90 p-4 shadow-panel backdrop-blur"
    >
      <h2 className="text-xs font-semibold uppercase tracking-[0.28em] text-command-accent">Insights & Analytics</h2>

      {selectedShipment ? (
        <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-bold text-slate-100">{selectedShipment.id}</p>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusBadge(selectedShipment.status)}`}>
              {selectedShipment.status}
            </span>
          </div>
          <p className="text-slate-300">{selectedShipment.origin} to {selectedShipment.destination}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-md border border-white/10 bg-black/20 p-2">Risk Score: <strong>{selectedShipment.riskScore}</strong></div>
            <div className="rounded-md border border-white/10 bg-black/20 p-2">ETA: <strong>{selectedShipment.etaMinutes} min</strong></div>
            <div className="rounded-md border border-white/10 bg-black/20 p-2">Delay: <strong>{selectedShipment.delayPrediction}</strong></div>
            <div className="rounded-md border border-white/10 bg-black/20 p-2">Cost Impact: <strong>INR {selectedShipment.costImpact}</strong></div>
          </div>
          <p className="mt-2 text-[11px] text-slate-300">Reason: {selectedShipment.reason}</p>
          <p className="mt-1 text-[11px] text-command-accent">AI: {selectedShipment.aiRecommendation}</p>

          {suggestion ? (
            <div className="mt-3 rounded-lg border border-command-accent/35 bg-command-accent/10 p-2">
              <p className="font-semibold text-command-accent">Suggested alternate: {suggestion.newRoute.name}</p>
              <p className="text-[11px] text-slate-300">
                ETA {suggestion.comparison.current.etaMinutes} -> {suggestion.comparison.alternate.etaMinutes} min
              </p>
              <p className="text-[11px] text-slate-300">
                Risk {suggestion.comparison.current.riskScore} -> {suggestion.comparison.alternate.riskScore}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => onApproveReroute(selectedShipment.id)}
                  className="flex-1 rounded-md border border-green-400/50 bg-green-500/15 px-2 py-1 text-[11px] font-semibold text-green-300 transition hover:bg-green-500/25 disabled:opacity-60"
                >
                  Approve Reroute
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => onRejectReroute(selectedShipment.id)}
                  className="flex-1 rounded-md border border-amber-400/60 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-300 transition hover:bg-amber-500/25 disabled:opacity-60"
                >
                  Reject (Manual Override)
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-[11px] text-slate-500">No AI reroute recommendation at current risk level.</p>
          )}
        </div>
      ) : null}

      <div className="max-h-[32vh] space-y-2 overflow-auto pr-1">
        {shipments.map((shipment) => (
          <article
            key={shipment.id}
            onClick={() => onSelectShipment(shipment.id)}
            className={`cursor-pointer rounded-xl border p-3 transition ${
              selectedShipmentId === shipment.id
                ? "border-command-accent/80 bg-command-accent/10"
                : "border-white/10 bg-black/25 hover:border-command-accent/35"
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-zinc-100">{shipment.id}</p>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusBadge(shipment.status)}`}>
                {shipment.status}
              </span>
            </div>
            <p className="text-xs text-zinc-300">{shipment.origin} to {shipment.destination}</p>
            <p className="mt-1 text-xs text-zinc-400">Risk: <span className="font-semibold text-zinc-200">{shipment.riskScore}</span></p>
            <p className="text-xs text-zinc-400">ETA: <span className="font-semibold text-zinc-200">{shipment.etaMinutes} min</span></p>
            <p className="text-xs text-zinc-400">Priority: <span className="font-semibold text-zinc-200">{shipment.priority}</span></p>
          </article>
        ))}
      </div>
    </motion.section>
  );
}

export default InsightsPanel;
