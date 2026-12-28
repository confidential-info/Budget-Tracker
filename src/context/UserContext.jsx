import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "@clerk/clerk-react";
import { useApi } from "../hooks/useApi";

const UserContext = createContext(null);

/**
 * Syncs the authenticated Clerk user to the local database exactly once per
 * signed-in app session, then exposes the local DB user to the dashboard.
 */
export function UserProvider({ children }) {
  const { isLoaded, userId } = useAuth();
  const request = useApi();

  const [dbUser, setDbUser] = useState(null);
  const [syncLoading, setSyncLoading] = useState(true);
  const [syncError, setSyncError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  // Deduplicates the sync request across StrictMode effect re-runs.
  const inFlightSyncRef = useRef(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (!userId) {
      inFlightSyncRef.current = null;
      setDbUser(null);
      setSyncError(null);
      setSyncLoading(false);
      return;
    }

    let cancelled = false;

    const syncUser = async () => {
      setSyncError(null);
      setSyncLoading(true);

      try {
        let syncPromise =
          inFlightSyncRef.current?.clerkUserId === userId
            ? inFlightSyncRef.current.promise
            : null;

        if (!syncPromise) {
          syncPromise = request("/api/v1/auth/sync", { method: "POST" });
          inFlightSyncRef.current = {
            clerkUserId: userId,
            promise: syncPromise,
          };
        }

        const syncedUser = await syncPromise;

        if (cancelled) return;

        setDbUser(syncedUser);
      } catch (err) {
        if (cancelled) return;

        inFlightSyncRef.current = null;
        setDbUser(null);
        setSyncError(err);
      } finally {
        if (!cancelled) setSyncLoading(false);
      }
    };

    syncUser();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, request, retryKey, userId]);

  const retrySync = useCallback(() => {
    inFlightSyncRef.current = null;
    setRetryKey((key) => key + 1);
  }, []);

  return (
    <UserContext.Provider
      value={{ dbUser, syncLoading, syncError, retrySync }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUserSync() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUserSync must be used within a UserProvider");
  }

  return context;
}
