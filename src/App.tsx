import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import CreateEvent from "./pages/CreateEvent";
import EventPage from "./pages/EventPage";
import AIAnalysis from "./pages/AIAnalysis";
import FacilitatorDashboard from "./pages/FacilitatorDashboard";
import Index from "./pages/Index";
import { useEffect, useState } from "react";
import { initialize } from "@/store/actionPlanStore";
import { seedDemoData } from "@/store/seedData";

const App = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await initialize();
      await seedDemoData();
      setReady(true);
    })();
  }, []);

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <p className="text-gray-500 text-lg">Carregant dades...</p>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="/create" element={<CreateEvent />} />
            <Route path="/event/:eventId" element={<EventPage />} />
            <Route path="/analysis/:eventId" element={<AIAnalysis />} />
            <Route path="/dashboard/:eventId" element={<FacilitatorDashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
};

export default App;
