import Dashboard from "./pages/Dashboard";
import { CommandCenterProvider } from "./context/CommandCenterContext";

function App() {
  return (
    <CommandCenterProvider>
      <Dashboard />
    </CommandCenterProvider>
  );
}

export default App;
