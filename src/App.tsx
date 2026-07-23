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
import { useEffect } from "react";
import { seedDemoData } from "@/store/seedData";

const App = () => {
  useEffect(() => {
    seedDemoData();
  }, []);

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
