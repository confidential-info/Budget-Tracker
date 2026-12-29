import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import ThemeTransition from "../components/ThemeTransition";

const ThemeContext = createContext(null);

// The overlay is fully opaque when the theme switches, then fades away.
const THEME_SWITCH_DELAY_MS = 440;
const TRANSITION_TOTAL_MS = 920;

const getInitialTheme = () => {
  try {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  } catch {
    // Fall back to the system preference when storage is unavailable.
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [transition, setTransition] = useState(null);
  const transitioningRef = useRef(false);
  const transitionIdRef = useRef(0);
  const timersRef = useRef([]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");

    try {
      localStorage.setItem("theme", theme);
    } catch {
      // The selected theme still applies for this session.
    }
  }, [theme]);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current = [];
      transitioningRef.current = false;
    },
    [],
  );

  const toggleTheme = useCallback(
    (origin) => {
      if (transitioningRef.current) return;

      const nextTheme = theme === "dark" ? "light" : "dark";

      if (prefersReducedMotion()) {
        setTheme(nextTheme);
        return;
      }

      transitioningRef.current = true;
      transitionIdRef.current += 1;

      setTransition({
        id: transitionIdRef.current,
        targetTheme: nextTheme,
        x: Number.isFinite(origin?.x) ? origin.x : window.innerWidth / 2,
        y: Number.isFinite(origin?.y) ? origin.y : window.innerHeight / 2,
      });

      const switchTimer = window.setTimeout(() => {
        setTheme(nextTheme);
      }, THEME_SWITCH_DELAY_MS);

      const finishTimer = window.setTimeout(() => {
        timersRef.current = [];
        transitioningRef.current = false;
        setTransition(null);
      }, TRANSITION_TOTAL_MS);

      timersRef.current = [switchTimer, finishTimer];
    },
    [theme],
  );

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === "dark",
        isTransitioning: transition !== null,
        toggleTheme,
      }}
    >
      {children}
      <ThemeTransition transition={transition} />
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
