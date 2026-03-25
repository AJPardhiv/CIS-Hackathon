import { motion } from "framer-motion";

function Navbar({ lastUpdated }) {
  return (
    <header className="border-b border-white/10 bg-black/35 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="h-9 w-9 rounded-lg border border-command-accent/40 bg-command-accent/10 shadow-panel" />
          <div>
            <h1 className="text-xl font-extrabold tracking-wide text-command-accent">API-Watch</h1>
            <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">India Logistics Command Center</p>
          </div>
        </motion.div>
        <div className="text-right text-xs text-slate-400">
          <p className="uppercase tracking-[0.16em]">Mission Feed</p>
          <p className="font-semibold text-slate-200">{lastUpdated}</p>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
