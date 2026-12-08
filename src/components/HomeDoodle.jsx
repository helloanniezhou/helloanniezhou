import React, { useEffect, useId, useRef } from "react";
import "./HomeDoodle.css";

const POINTS = 420;

// Trace the reference sketch: a loose left curl, low wandering line,
// central loop, and a cluster of small loops rising at the right end.
const SKETCH_CURVES = [
  [177, 203, 148, 210, 123, 199, 111, 180],
  [111, 180, 94, 148, 45, 186, 40, 214],
  [40, 214, 50, 210, 67, 201, 74, 204],
  [74, 204, 82, 242, 114, 230, 126, 201],
  [126, 201, 121, 247, 169, 217, 184, 214],
  [184, 214, 193, 207, 200, 199, 204, 194],
  [204, 194, 209, 211, 224, 202, 216, 195],
  [216, 195, 227, 189, 240, 179, 253, 178],
  [253, 178, 271, 176, 294, 167, 302, 170],
  [302, 170, 311, 192, 316, 199, 340, 196],
  [340, 196, 376, 196, 382, 172, 369, 144],
  [369, 144, 345, 137, 336, 169, 352, 189],
  [352, 189, 364, 204, 391, 202, 406, 197],
  [406, 197, 423, 187, 434, 184, 446, 176],
  [446, 176, 493, 155, 492, 181, 520, 180],
  [520, 180, 533, 180, 543, 178, 536, 164],
  [536, 164, 517, 128, 491, 119, 473, 126],
  [473, 126, 449, 136, 457, 163, 473, 144],
  [473, 144, 483, 127, 454, 114, 450, 126],
  [450, 126, 473, 128, 486, 98, 470, 88],
  [470, 88, 456, 78, 459, 112, 477, 100],
  [477, 100, 510, 90, 490, 58, 475, 62],
  [475, 62, 455, 66, 463, 100, 480, 96],
  [480, 96, 510, 90, 504, 77, 505, 40],
];

const sketchPoints = Array.from({ length: POINTS + 1 }, (_, i) => {
  const position = (i / POINTS) * SKETCH_CURVES.length;
  const curve = SKETCH_CURVES[Math.min(Math.floor(position), SKETCH_CURVES.length - 1)];
  const t = i === POINTS ? 1 : position % 1;
  const u = 1 - t;
  const coordinate = (axis) => (
    u ** 3 * curve[axis] + 3 * u ** 2 * t * curve[axis + 2]
    + 3 * u * t ** 2 * curve[axis + 4] + t ** 3 * curve[axis + 6]
  ) * 0.5;
  return [coordinate(0), coordinate(1) + 8];
});

// Both drawings are one continuous thread, so scrolling actually coils the line.
function threadPath(progress) {
  const points = [];
  for (let i = 0; i <= POINTS; i += 1) {
    const t = i / POINTS;
    const [looseX, looseY] = sketchPoints[i];
    const angle = t * Math.PI * 18;
    const tilt = t * Math.PI * 3.3;
    const radius = 49 + 3 * Math.sin(t * Math.PI * 13);
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle) * (0.28 + 0.65 * Math.sin(t * Math.PI) ** 2);
    const ballX = 206 + x * Math.cos(tilt) - y * Math.sin(tilt);
    const ballY = 74 + x * Math.sin(tilt) + y * Math.cos(tilt);
    // Leave a little trailing strand at the start of the ball.
    const tail = Math.max(0, 1 - t / 0.09);
    const targetX = ballX - 112 * tail * tail;
    const targetY = ballY + 20 * tail;
    const wobble = Math.sin(i * 1.73) * 0.35;
    points.push(`${i === 0 ? "M" : "L"}${(looseX + (targetX - looseX) * progress).toFixed(2)},${(looseY + (targetY - looseY) * progress + wobble).toFixed(2)}`);
  }
  return points.join(" ");
}

export default function HomeDoodle() {
  const holder = useRef(null);
  const path = useRef(null);
  const filterId = `doodle-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const draw = () => {
      frame = 0;
      if (!holder.current || !path.current) return;
      const top = holder.current.getBoundingClientRect().top + window.scrollY;
      const distance = Math.max(160, Math.min(360, top * 0.65));
      const fraction = Math.min(1, Math.max(0, window.scrollY / distance));
      const progress = reducedMotion.matches ? 0 : fraction * fraction * (3 - 2 * fraction);
      path.current.setAttribute("d", threadPath(progress));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reducedMotion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div className="home-doodle" ref={holder} aria-hidden="true">
      <svg viewBox="0 0 290 150" focusable="false">
        <defs>
          <filter id={filterId} x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="12" result="grain" />
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.1" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
        <path ref={path} d={threadPath(0)} fill="none" stroke="var(--illustration, #0000FF)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${filterId})`} />
      </svg>
    </div>
  );
}
