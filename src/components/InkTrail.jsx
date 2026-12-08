import React, { useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";

const EDITABLE = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
const LIFETIME = 1000;
const HOLD = 200;
const HOVER_LIFETIME = 160;

export default function InkTrail() {
  const canvasRef = useRef(null);
  const { currentTheme } = useTheme();
  const inkColorRef = useRef(currentTheme.ink);

  useEffect(() => {
    inkColorRef.current = currentTheme.ink;
  }, [currentTheme.ink]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    let strokes = [];
    let activeStroke = null;
    let frame = null;
    let width = 0;
    let height = 0;

    const reset = () => { activeStroke = null; };
    const clear = () => {
      reset();
      strokes = [];
      context.clearRect(0, 0, width, height);
    };
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      clear();
    };
    const draw = (now) => {
      context.clearRect(0, 0, width, height);
      strokes = strokes.filter((stroke) => now - stroke.time < (stroke.dragging ? LIFETIME : HOVER_LIFETIME));
      context.strokeStyle = inkColorRef.current;
      context.lineCap = "round";
      context.lineJoin = "round";
      for (const stroke of strokes) {
        const age = now - stroke.time;
        context.globalAlpha = stroke.dragging
          ? 0.8 * Math.max(0, 1 - Math.max(0, age - HOLD) / (LIFETIME - HOLD))
          : 0.45 * Math.max(0, 1 - age / HOVER_LIFETIME);
        context.lineWidth = stroke.dragging ? 2.8 : 2;
        if (!stroke.dragging) {
          stroke.points = stroke.points.filter((point) => now - point.time < HOVER_LIFETIME);
        }
        const points = stroke.points;
        if (points.length < 2) continue;
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        // Midpoint curves smooth the sampled motion; one path avoids dark
        // overlap dots at the rounded ends of individual segments.
        for (let index = 1; index < points.length - 1; index += 1) {
          const point = points[index];
          const next = points[index + 1];
          context.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
        }
        const last = points[points.length - 1];
        context.lineTo(last.x, last.y);
        context.stroke();
      }
      context.globalAlpha = 1;
      frame = strokes.length ? requestAnimationFrame(draw) : null;
    };
    const move = (event) => {
      if (event.pointerType === "touch" || event.target.closest?.(EDITABLE)) {
        reset();
        return;
      }
      const now = performance.now();
      const dragging = Boolean(event.buttons & 1);
      const lifetime = dragging ? LIFETIME : HOVER_LIFETIME;
      if (!activeStroke || activeStroke.dragging !== dragging || now - activeStroke.time >= lifetime) {
        activeStroke = { points: [], time: now, dragging };
        strokes.push(activeStroke);
      }
      const samples = event.getCoalescedEvents?.() || [];
      for (const sample of samples.length ? samples : [event]) {
        const point = { x: sample.clientX, y: sample.clientY, time: now };
        const previous = activeStroke.points[activeStroke.points.length - 1];
        if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) >= 1) {
          activeStroke.points.push(point);
        }
      }
      activeStroke.time = now;
      // Bound retained work even on high-frequency drawing devices.
      if (activeStroke.points.length > 3000) activeStroke.points.splice(0, activeStroke.points.length - 3000);
      if (frame === null) frame = requestAnimationFrame(draw);
    };
    const preventSelection = (event) => {
      if (!event.target.closest?.(EDITABLE)) event.preventDefault();
    };
    resize();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", reset);
    window.addEventListener("pointerup", reset);
    window.addEventListener("pointercancel", reset);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", clear, true);
    window.addEventListener("blur", clear);
    document.addEventListener("pointerleave", reset);
    document.addEventListener("selectstart", preventSelection);
    document.addEventListener("dragstart", preventSelection);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("pointerup", reset);
      window.removeEventListener("pointercancel", reset);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", clear, true);
      window.removeEventListener("blur", clear);
      document.removeEventListener("pointerleave", reset);
      document.removeEventListener("selectstart", preventSelection);
      document.removeEventListener("dragstart", preventSelection);
    };
  }, []);

  return <canvas ref={canvasRef} className="ink-trail" aria-hidden="true" />;
}
