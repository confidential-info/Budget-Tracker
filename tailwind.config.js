/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          primary: "var(--bg-primary)",
          secondary: "var(--bg-secondary)",
          card: "var(--bg-card)",
          nav: "var(--bg-nav)",
          muted: "var(--bg-muted)",
          hover: "var(--bg-hover)",
          control: "var(--bg-control)",
          "control-hover": "var(--bg-control-hover)",
          input: "var(--bg-input)",
          accent: "var(--bg-accent)",
          skeleton: "var(--bg-skeleton)",
          overlay: "var(--bg-overlay)",
          "image-backdrop": "var(--bg-image-backdrop)",
        },
        content: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          placeholder: "var(--text-placeholder)",
          accent: "var(--text-accent)",
          "accent-strong": "var(--text-accent-strong)",
          success: "var(--text-success)",
          danger: "var(--text-danger)",
          inverse: "var(--text-inverse)",
        },
        line: {
          primary: "var(--border-primary)",
          input: "var(--border-input)",
        },
        focus: "var(--ring-primary)",
        button: {
          default: {
            DEFAULT: "var(--button-default)",
            hover: "var(--button-default-hover)",
            text: "var(--button-default-text)",
            border: "var(--button-default-border)",
          },
          secondary: {
            DEFAULT: "var(--button-secondary)",
            hover: "var(--button-secondary-hover)",
            text: "var(--button-secondary-text)",
            border: "var(--button-secondary-border)",
          },
          destructive: {
            DEFAULT: "var(--button-destructive)",
            hover: "var(--button-destructive-hover)",
            text: "var(--button-destructive-text)",
            border: "var(--button-destructive-border)",
          },
        },
        icon: {
          success: "var(--icon-success-bg)",
          danger: "var(--icon-danger-bg)",
          accent: "var(--icon-accent-bg)",
        },
        alert: {
          danger: {
            bg: "var(--alert-danger-bg)",
            border: "var(--alert-danger-border)",
            text: "var(--alert-danger-text)",
          },
        },
      },
      borderColor: {
        DEFAULT: "var(--border-primary)",
      },
      ringColor: {
        DEFAULT: "var(--ring-primary)",
      },
    },
  },
  plugins: [],
};
