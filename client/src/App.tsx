import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import BramJournal from "./pages/BramJournal";
import Chronicle from "./pages/Chronicle";

function App() {
  const isBramJournal = window.location.pathname === "/bram";

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        {isBramJournal ? <BramJournal /> : <Chronicle />}
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
