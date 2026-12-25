import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";

import "./globals.css";
import { BoutonWhatsApp } from "@/components/BoutonWhatsApp";
import { LandingPage } from "@/pages/LandingPage";
import { BoutiquePage } from "@/pages/BoutiquePage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { useAnalyticsPageViews } from "@/lib/analytics";

const AnalyticsPageViews = () => {
  useAnalyticsPageViews();
  return null;
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <AnalyticsPageViews />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/boutique" element={<BoutiquePage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="*" element={<LandingPage />} />
      </Routes>
      <BoutonWhatsApp />
      <Toaster position="top-center" richColors closeButton />
    </BrowserRouter>
  </StrictMode>
);
