import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

const simulationButtons = [
  {
    label: "Traffic Surge (Bangalore)",
    type: "traffic_surge",
    city: "Bangalore",
    tone: "border-amber-400/45 bg-amber-500/10 text-amber-200"
  },
  {
    label: "Monsoon (Mumbai)",
    type: "monsoon",
    city: "Mumbai",
    tone: "border-cyan-400/45 bg-cyan-500/10 text-cyan-200"
  },
  {
    label: "Monsoon (Chennai)",
    type: "monsoon",
    city: "Chennai",
    tone: "border-blue-400/45 bg-blue-500/10 text-blue-200"
  },
  {
    label: "Highway Block (State Border)",
    type: "highway_block",
    city: "Delhi",
    tone: "border-rose-400/45 bg-rose-500/10 text-rose-200"
  }
];

const priorities = ["High", "Medium", "Low"];

function ControlPanel({ shipments, selectedShipment, selectedShipmentId, routes, loading, actions }) {
  const [mode, setMode] = useState("edit");
  const [form, setForm] = useState({
    id: "",
    origin: "Hyderabad",
    destination: "Bangalore",
    priority: "Medium"
  });
  const [editForm, setEditForm] = useState({
    origin: "Hyderabad",
    destination: "Bangalore",
    priority: "Medium"
  });

  useEffect(() => {
    if (!selectedShipment) {
      return;
    }

    setEditForm({
      origin: selectedShipment.origin,
      destination: selectedShipment.destination,
      priority: selectedShipment.priority
    });
  }, [selectedShipment]);

  const routeOptions = useMemo(() => {
    if (!selectedShipment) {
      return [];
    }
    return routes.filter(
      (route) => route.origin === selectedShipment.origin && route.destination === selectedShipment.destination
    );
  }, [routes, selectedShipment]);

  const cityOptions = useMemo(
    () => ["Hyderabad", "Bangalore", "Mumbai", "Delhi", "Chennai", "Kolkata"],
    []
  );

  const handleCreate = async (event) => {
    event.preventDefault();
    await actions.createShipment(form);
    setForm({ id: "", origin: "Hyderabad", destination: "Bangalore", priority: "Medium" });
    setMode("edit");
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!selectedShipment) {
      return;
    }

    await actions.updateShipment(selectedShipment.id, {
      origin: editForm.origin,
      destination: editForm.destination,
      priority: editForm.priority,
      currentRouteId: selectedShipment.currentRouteId
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 rounded-2xl border border-white/10 bg-command-panel/90 p-4 shadow-panel backdrop-blur"
    >
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-command-accent">Disruption Simulation</h2>
        <div className="grid gap-2">
          {simulationButtons.map((button) => (
            <button
              key={button.label}
              type="button"
              disabled={loading}
              onClick={() => actions.simulate(button.type, button.city)}
              className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition hover:-translate-y-0.5 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60 ${button.tone}`}
            >
              {button.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 p-3">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">Shipment Management</h3>
          <div className="flex gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={`rounded-md border px-2 py-1 ${mode === "edit" ? "border-command-accent text-command-accent" : "border-white/15 text-slate-300"}`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setMode("create")}
              className={`rounded-md border px-2 py-1 ${mode === "create" ? "border-command-accent text-command-accent" : "border-white/15 text-slate-300"}`}
            >
              Create
            </button>
          </div>
        </div>

        {mode === "create" ? (
          <form className="grid gap-2" onSubmit={handleCreate}>
            <input
              value={form.id}
              onChange={(event) => setForm((prev) => ({ ...prev, id: event.target.value }))}
              placeholder="Shipment ID (optional)"
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            />
            <select
              value={form.origin}
              onChange={(event) => setForm((prev) => ({ ...prev, origin: event.target.value }))}
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            >
              {cityOptions.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <select
              value={form.destination}
              onChange={(event) => setForm((prev) => ({ ...prev, destination: event.target.value }))}
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            >
              {cityOptions.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <select
              value={form.priority}
              onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value }))}
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={loading}
              className="mt-1 rounded-md border border-command-accent/60 bg-command-accent/20 px-3 py-2 text-xs font-semibold text-command-accent transition hover:bg-command-accent/30 disabled:opacity-60"
            >
              Create Shipment
            </button>
          </form>
        ) : (
          <form className="grid gap-2" onSubmit={handleUpdate}>
            <select
              value={selectedShipmentId}
              onChange={(event) => actions.selectShipment(event.target.value)}
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            >
              {shipments.map((shipment) => (
                <option key={shipment.id} value={shipment.id}>{shipment.id}</option>
              ))}
            </select>

            <select
              value={editForm.origin}
              onChange={(event) => setEditForm((prev) => ({ ...prev, origin: event.target.value }))}
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            >
              {cityOptions.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>

            <select
              value={editForm.destination}
              onChange={(event) => setEditForm((prev) => ({ ...prev, destination: event.target.value }))}
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            >
              {cityOptions.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>

            <select
              value={editForm.priority}
              onChange={(event) => setEditForm((prev) => ({ ...prev, priority: event.target.value }))}
              className="rounded-md border border-white/20 bg-black/30 px-2 py-2 text-xs outline-none focus:border-command-accent"
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading || !selectedShipment}
                className="flex-1 rounded-md border border-emerald-400/50 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-60"
              >
                Save Shipment
              </button>
              <button
                type="button"
                disabled={loading || !selectedShipment}
                onClick={() => selectedShipment && actions.deleteShipment(selectedShipment.id)}
                className="flex-1 rounded-md border border-rose-400/50 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-60"
              >
                Delete Shipment
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="rounded-xl border border-white/10 bg-black/20 p-3">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-300">Route Management</h3>
        {!selectedShipment ? (
          <p className="text-xs text-slate-400">Select a shipment to assign alternate routes.</p>
        ) : (
          <div className="space-y-2">
            {routeOptions.map((route) => (
              <button
                key={route.id}
                type="button"
                disabled={loading}
                onClick={() => actions.assignRoute(selectedShipment.id, route.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                  selectedShipment.currentRouteId === route.id
                    ? "border-command-accent/70 bg-command-accent/15 text-command-accent"
                    : "border-white/15 bg-black/20 text-slate-300 hover:border-command-accent/40"
                }`}
              >
                <p className="font-semibold">{route.name}</p>
                <p className="text-[11px] text-slate-400">
                  {route.distanceKm} km | Base ETA {route.baseEtaMinutes} min
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}

export default ControlPanel;
