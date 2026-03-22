import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import SOSButton from "@/components/SOSButton";
import OfflineBanner from "@/components/OfflineBanner";
import Index from "@/pages/Index";
import Symptoms from "@/pages/Symptoms";
import Hospitals from "@/pages/Hospitals";
import Dashboard from "@/pages/Dashboard";
import Chat from "@/pages/Chat";
import NotFound from "@/pages/NotFound";
import { useLanguage, useTheme, useOnlineStatus, useAccessibility, useHistory } from "@/hooks/useAppStore";

const queryClient = new QueryClient();

const AppContent = () => {
  const [lang, setLang] = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const online = useOnlineStatus();
  const { largeText, toggleLargeText } = useAccessibility();
  const { history, addEntry, clearHistory } = useHistory();

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        // Trigger SOS - scroll to bottom where SOS button lives
        document.querySelector("[title='SOS Emergency']")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      <Navbar
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        largeText={largeText}
        toggleLargeText={toggleLargeText}
      />
      <OfflineBanner online={online} lang={lang} />
      <Routes>
        <Route path="/" element={<Index lang={lang} />} />
        <Route path="/symptoms" element={<Symptoms lang={lang} onResult={addEntry} />} />
        <Route path="/hospitals" element={<Hospitals lang={lang} />} />
        <Route path="/dashboard" element={<Dashboard lang={lang} history={history} clearHistory={clearHistory} />} />
        <Route path="/chat" element={<Chat lang={lang} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <SOSButton />
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
