import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import MapView from "../components/MapView";
import ControlPanel from "../components/ControlPanel";
import InsightsPanel from "../components/InsightsPanel";
import { useCommandCenter } from "../context/CommandCenterContext";

function Dashboard() {
  const { shipments, routes, loading, busy, error, selectedShipment, selectedShipmentId, lastUpdated, actions } =
    useCommandCenter();

  return (
    <div className="min-h-screen bg-command-bg text-slate-100">
      <Navbar lastUpdated={lastUpdated} />
      <main className="mx-auto max-w-[1440px] px-4 py-5 md:px-8">
        {error ? (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="flex h-[72vh] items-center justify-center">
            <div className="animate-pulse text-sm uppercase tracking-[0.3em] text-command-accent">Loading India command grid...</div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 gap-4 xl:grid-cols-[1.3fr_1fr]"
          >
            <MapView
              shipments={shipments}
              selectedShipmentId={selectedShipment?.id}
              onSelectShipment={actions.selectShipment}
            />

            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1">
              <ControlPanel
                shipments={shipments}
                selectedShipmentId={selectedShipmentId}
                selectedShipment={selectedShipment}
                routes={routes}
                loading={busy}
                actions={actions}
              />
              <InsightsPanel
                shipments={shipments}
                selectedShipmentId={selectedShipmentId}
                selectedShipment={selectedShipment}
                onSelectShipment={actions.selectShipment}
                onApproveReroute={actions.approveReroute}
                onRejectReroute={actions.rejectReroute}
                loading={busy}
              />
            </div>
          </motion.div>
        )}
      </main>
      <div
        className="pointer-events-none fixed bottom-3 right-4 select-none text-xs font-semibold tracking-[0.28em] text-slate-200/20 mix-blend-overlay md:bottom-5 md:right-8"
        aria-hidden="true"
      >
        2420080001
      </div>
    </div>
  );
}

export default Dashboard;
