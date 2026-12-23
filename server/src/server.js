import http from "node:http";
import { env } from "./config/env.js";
import app from "./app.js";

const server = http.createServer(app);

server.on("error", (error) => {
    if (error.code === 'EADDRINUSSE') {
        console.log(`Port ${env.PORT} is already in use.`);
    } else {
        console.error("Server error: ", error);
    }
    process.exit(1);
});

server.listen(env.PORT, () => {
  console.log( `Budget Tracker API listening on http://localhost:${env.PORT}`);
  console.log(`Environment: ${env.NODE_ENV}`);
});

let isShuttingDown = false;
function shutDown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`\n${signal} received. Clossing HTTP server...`);

  const forceExitTimer = setTimeout(() => {
    console.error('Shutdown timeed out. Forcing exit');
    process.exit(1);
  }, 10_000);

  forceExitTimer.unref();
  server.close((error) => {
    clearTimeout(forceExitTimer);

    if (error) {
      console.error("Failed to close HTTP server: ", error);
      process.exit(1);
    }
    console.log("HTTP server closed.");
    process.exit(0);
  });
}

// Copy in terminal sends SIGINT
process.on("SIGINT", () => shutDown("SIGINT"));

// Deployment platforms usually send SIGTERM during shutdown.
process.on("SIGTERM", () => shutDown("SIGTERM"));