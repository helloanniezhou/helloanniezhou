import React, { useEffect, useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import TwoColumnLayout from "./components/TwoColumnLayout";
import AboutPage from "./pages/AboutPage";
import PersonalProjectsPage from "./pages/PersonalProjectsPage";
import ArtworkPage from "./pages/ArtworkPage";
import ResumePage from "./pages/ResumePage";
import CrmPage from "./pages/CrmPage";
import ProjectSlides from "./pages/ProjectSlides";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import DesignSystemPage from "./pages/DesignSystemPage";
import SketchbookPage from "./pages/SketchbookPage";
import ScrollReveal from "./components/ScrollReveal";
import InkTrail from "./components/InkTrail";

function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

function ProtectImages() {
  useEffect(() => {
    const tagImage = (img) => {
      if (img.getAttribute("nopin") !== "nopin") img.setAttribute("nopin", "nopin");
      if (img.getAttribute("data-pin-nopin") !== "true") img.setAttribute("data-pin-nopin", "true");
      if (img.draggable) img.draggable = false;
    };

    document.querySelectorAll("img").forEach(tagImage);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLImageElement) {
            tagImage(node);
          } else if (node instanceof Element) {
            node.querySelectorAll("img").forEach(tagImage);
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const onContextMenu = (e) => {
      if (e.target instanceof HTMLImageElement) {
        e.preventDefault();
      }
    };
    const onDragStart = (e) => {
      if (e.target instanceof HTMLImageElement) {
        e.preventDefault();
      }
    };
    const onCopy = (e) => {
      if (e.target instanceof HTMLImageElement) {
        e.preventDefault();
        return;
      }
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;
      for (let i = 0; i < selection.rangeCount; i += 1) {
        const fragment = selection.getRangeAt(i).cloneContents();
        if (fragment.querySelector("img")) {
          e.preventDefault();
          return;
        }
      }
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("copy", onCopy);
    return () => {
      observer.disconnect();
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("copy", onCopy);
    };
  }, []);
  return null;
}

function LegacyProjectRedirect({ slide = false }) {
  const { slug } = useParams();
  const targetSlug = slug === "fitness-for-fitbit" ? "google-health" : slug;
  return <Navigate to={slide ? `/${targetSlug}/slide` : `/${targetSlug}`} replace />;
}

function App() {
  const { pathname } = useLocation();
  return (
    <div className="page page--twocol">
      <ScrollToTop />
      <InkTrail />
      <ScrollReveal />
      <Analytics />
      <ProtectImages />
      <div key={pathname} className="route-frame">
        <Routes>
          <Route path="/CRM" element={<CrmPage />} />
          <Route path="/crm" element={<Navigate to="/CRM" replace />} />
          <Route path="/sketchbook" element={<SketchbookPage />} />
          <Route path="/projects/:slug/slide" element={<LegacyProjectRedirect slide />} />
          <Route path="/fitness-for-fitbit/slide" element={<Navigate to="/google-health/slide" replace />} />
          <Route path="/:slug/slide" element={<ProjectSlides />} />
          <Route element={<TwoColumnLayout />}>
            <Route path="/" element={<AboutPage />} />
            <Route path="/about" element={<Navigate to="/" replace />} />
            <Route path="/side-projects" element={<PersonalProjectsPage />} />
            <Route path="/personal-projects" element={<Navigate to="/side-projects" replace />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/artwork" element={<ArtworkPage />} />
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="/projects/:slug" element={<LegacyProjectRedirect />} />
            <Route path="/fitness-for-fitbit" element={<Navigate to="/google-health" replace />} />
            <Route path="/:slug" element={<ProjectDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </div>

    </div>
  );
}

export default App;
