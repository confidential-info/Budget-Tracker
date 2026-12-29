import { createPortal } from "react-dom";
import "./ThemeTransition.css";

const SUN_RAYS = Array.from({ length: 12 }, (_, index) => index * 30);

const STARS = [
  { left: "14%", top: "20%", size: 4, delay: 40 },
  { left: "24%", top: "34%", size: 2, delay: 110 },
  { left: "80%", top: "18%", size: 3, delay: 70 },
  { left: "72%", top: "30%", size: 2, delay: 150 },
  { left: "18%", top: "68%", size: 2, delay: 90 },
  { left: "84%", top: "64%", size: 4, delay: 30 },
  { left: "34%", top: "15%", size: 2, delay: 170 },
  { left: "64%", top: "12%", size: 3, delay: 130 },
  { left: "10%", top: "44%", size: 2, delay: 200 },
  { left: "90%", top: "42%", size: 2, delay: 100 },
  { left: "29%", top: "78%", size: 3, delay: 60 },
  { left: "74%", top: "80%", size: 2, delay: 160 },
];

function DayScene() {
  return (
    <div className="theme-transition__orb">
      <svg
        className="theme-transition__sun"
        viewBox="0 0 240 240"
        role="presentation"
      >
        <defs>
          <radialGradient id="theme-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
            <stop offset="48%" stopColor="#fde047" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="theme-sun-disc" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#fffef0" />
            <stop offset="50%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="120" r="118" fill="url(#theme-sun-glow)" />
        <g className="theme-transition__sun-rays">
          {SUN_RAYS.map((angle) => (
            <line
              key={angle}
              x1="120"
              y1="21"
              x2="120"
              y2="41"
              transform={`rotate(${angle} 120 120)`}
            />
          ))}
        </g>
        <circle cx="120" cy="120" r="63" fill="url(#theme-sun-disc)" />
        <circle
          cx="101"
          cy="99"
          r="22"
          fill="#ffffff"
          fillOpacity="0.16"
        />
      </svg>
    </div>
  );
}

function NightScene() {
  return (
    <>
      {STARS.map((star, index) => (
        <span
          key={index}
          className="theme-transition__star"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            "--star-delay": `${star.delay}ms`,
          }}
        />
      ))}
      <div className="theme-transition__orb">
        <svg
          className="theme-transition__moon"
          viewBox="0 0 240 240"
          role="presentation"
        >
          <defs>
            <radialGradient id="theme-moon-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#c7d2fe" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id="theme-moon-fill"
              x1="25%"
              y1="15%"
              x2="80%"
              y2="90%"
            >
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#e0e7ff" />
              <stop offset="100%" stopColor="#a5b4fc" />
            </linearGradient>
            <mask
              id="theme-moon-cutout"
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="240"
              height="240"
            >
              <rect width="240" height="240" fill="#ffffff" />
              <circle cx="139" cy="100" r="56" fill="#000000" />
            </mask>
          </defs>
          <circle cx="120" cy="120" r="118" fill="url(#theme-moon-glow)" />
          <circle
            cx="111"
            cy="124"
            r="63"
            fill="url(#theme-moon-fill)"
            mask="url(#theme-moon-cutout)"
          />
        </svg>
      </div>
    </>
  );
}

function ThemeTransition({ transition }) {
  if (!transition || typeof document === "undefined") return null;

  const isDay = transition.targetTheme === "light";

  return createPortal(
    <div
      className={`theme-transition ${
        isDay ? "theme-transition--day" : "theme-transition--night"
      }`}
      style={{
        "--theme-origin-x": `${transition.x}px`,
        "--theme-origin-y": `${transition.y}px`,
      }}
      aria-hidden="true"
    >
      <div className="theme-transition__backdrop">
        <div className="theme-transition__scene">
          {isDay ? <DayScene /> : <NightScene />}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default ThemeTransition;
