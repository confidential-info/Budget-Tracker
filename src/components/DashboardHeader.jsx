import { useCallback, useEffect, useRef, useState } from "react";

//React-Router-Dom Import
import { Link, useLocation } from "react-router-dom";

//Authorization Import i.e. Clerk
import { UserButton, useUser } from "@clerk/clerk-react";

//HeroIcon Import
import {
  BellIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

//Theme Import
import { useTheme } from "../context/ThemeContext";

//API Import
import { useApi } from "../hooks/useApi";
import { getApiErrorMessage } from "../utils/api";
import { NOTIFICATIONS_UPDATED_EVENT } from "../utils/notifications";

const SEARCH_RESULT_LIMIT = 5;

function formatAmount(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function formatNotificationTime(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SearchResultsSkeleton() {
  return (
    <div
      className="space-y-4 p-4"
      role="status"
      aria-label="Searching budgets and expenses"
    >
      {[1, 2, 3].map((item) => (
        <div key={item} className="flex items-center gap-3 animate-pulse">
          <div className="size-9 shrink-0 rounded-full bg-surface-skeleton" />
          <div className="min-w-0 flex-1">
            <div className="h-3.5 w-32 max-w-full rounded bg-surface-skeleton" />
            <div className="mt-2 h-3 w-20 rounded bg-surface-skeleton" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SearchResultGroup({ title, count, children }) {
  return (
    <section className="py-2">
      <div className="flex items-center justify-between px-4 pb-1 pt-1">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-content-muted">
          {title}
        </h3>
        <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-content-secondary">
          {count}
        </span>
      </div>
      <ul>{children}</ul>
    </section>
  );
}

function DashboardHeader() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [searchReloadKey, setSearchReloadKey] = useState(0);
  const [budgetResults, setBudgetResults] = useState([]);
  const [expenseResults, setExpenseResults] = useState([]);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState(null);

  const searchRef = useRef(null);
  const notificationsRef = useRef(null);
  const notificationsRequestIdRef = useRef(0);
  const initialNotificationsForUserRef = useRef(null);
  const location = useLocation();
  const request = useApi();
  const { user } = useUser();
  const userId = user?.id;
  const { isDark, isTransitioning, toggleTheme } = useTheme();

  const trimmedSearchQuery = searchQuery.trim();
  const hasSearchQuery = trimmedSearchQuery.length > 0;
  const isSearchPending =
    hasSearchQuery && trimmedSearchQuery !== debouncedSearch;
  const showSearchOverlay = searchOpen && hasSearchQuery;
  const isSearchLoading = isSearchPending || searchLoading;
  const hasSearchResults =
    budgetResults.length > 0 || expenseResults.length > 0;
  const showSearchEmptyState =
    !isSearchLoading &&
    !searchError &&
    !hasSearchResults &&
    debouncedSearch === trimmedSearchQuery;

  const loadUnreadNotifications = useCallback(async () => {
    if (!userId) return;

    const requestId = ++notificationsRequestIdRef.current;

    setNotificationsLoading(true);
    setNotificationsError(null);

    try {
      const data = await request(
        "/api/v1/notifications?unreadOnly=true&limit=2&offset=0",
      );

      if (requestId !== notificationsRequestIdRef.current) return;

      setNotifications(data?.items ?? []);
      setUnreadCount(Number(data?.unreadCount ?? 0));
    } catch (err) {
      if (requestId !== notificationsRequestIdRef.current) return;
      setNotificationsError(err);
    } finally {
      if (requestId === notificationsRequestIdRef.current) {
        setNotificationsLoading(false);
      }
    }
  }, [request, userId]);

  // Debounce search input before calling the API.
  useEffect(() => {
    const trimmedQuery = searchQuery.trim();

    if (!trimmedQuery) {
      setDebouncedSearch("");
      setBudgetResults([]);
      setExpenseResults([]);
      setSearchError(null);
      setSearchLoading(false);
      return;
    }

    const timer = setTimeout(() => {
      setDebouncedSearch(trimmedQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Search budgets and expenses by name once the debounced value changes.
  useEffect(() => {
    if (!userId || !debouncedSearch) return;

    let ignore = false;

    const loadSearchResults = async () => {
      setSearchLoading(true);
      setSearchError(null);

      try {
        const budgetParams = new URLSearchParams({
          search: debouncedSearch,
          limit: String(SEARCH_RESULT_LIMIT),
        });
        const expenseParams = new URLSearchParams({
          search: debouncedSearch,
          limit: String(SEARCH_RESULT_LIMIT),
          page: "1",
          sortBy: "id",
          sortOrder: "desc",
        });

        const [budgets, expenseData] = await Promise.all([
          request(`/api/v1/budgets?${budgetParams.toString()}`),
          request(`/api/v1/expenses?${expenseParams.toString()}`),
        ]);

        if (ignore) return;

        setBudgetResults(Array.isArray(budgets) ? budgets : []);
        setExpenseResults(expenseData?.items ?? []);
      } catch (err) {
        if (ignore) return;

        setBudgetResults([]);
        setExpenseResults([]);
        setSearchError(err);
      } finally {
        if (!ignore) setSearchLoading(false);
      }
    };

    loadSearchResults();

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, request, searchReloadKey, userId]);

  // Close overlays and reset search when navigating. Do not refetch notifications here.
  useEffect(() => {
    setNotificationsOpen(false);
    setSearchOpen(false);
    setSearchQuery("");
    setDebouncedSearch("");
    setBudgetResults([]);
    setExpenseResults([]);
    setSearchError(null);
  }, [location.pathname]);

  // Load unread notifications once after the user signs in.
  useEffect(() => {
    if (!userId) {
      initialNotificationsForUserRef.current = null;
      return;
    }

    if (initialNotificationsForUserRef.current === userId) return;

    initialNotificationsForUserRef.current = userId;
    loadUnreadNotifications();
  }, [loadUnreadNotifications, userId]);

  // Refresh the bell only when notifications are updated elsewhere in the app.
  useEffect(() => {
    const handleNotificationsUpdated = () => {
      loadUnreadNotifications();
    };

    window.addEventListener(
      NOTIFICATIONS_UPDATED_EVENT,
      handleNotificationsUpdated,
    );
    return () =>
      window.removeEventListener(
        NOTIFICATIONS_UPDATED_EVENT,
        handleNotificationsUpdated,
      );
  }, [loadUnreadNotifications]);

  // Close the notification overlay on outside click or Escape.
  useEffect(() => {
    if (!notificationsOpen) return;

    const handleMouseDown = (event) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notificationsOpen]);

  // Close the search overlay on outside click or Escape.
  useEffect(() => {
    if (!showSearchOverlay) return;

    const handleMouseDown = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [showSearchOverlay]);

  const handleToggleNotifications = () => {
    if (!notificationsOpen) {
      setSearchOpen(false);
    }

    setNotificationsOpen((prev) => !prev);
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;

    setSearchQuery(value);
    setNotificationsOpen(false);

    if (value.trim()) {
      setSearchOpen(true);
    } else {
      setSearchOpen(false);
    }
  };

  const handleSearchFocus = () => {
    setNotificationsOpen(false);

    if (searchQuery.trim()) {
      setSearchOpen(true);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setBudgetResults([]);
    setExpenseResults([]);
    setSearchError(null);
    setSearchLoading(false);
    setSearchOpen(false);
  };

  const handleCloseSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
    setDebouncedSearch("");
    setBudgetResults([]);
    setExpenseResults([]);
    setSearchError(null);
  };

  const handleRetrySearch = () => {
    setSearchReloadKey((key) => key + 1);
  };

  const handleToggleTheme = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();

    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <div className="px-5 py-3 shadow-sm border-b border-line-primary bg-surface-nav flex justify-between items-center gap-4">
      <div className="relative flex-1 max-w-xl" ref={searchRef}>
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted size-5" />
        <input
          type="text"
          placeholder="Search budgets and expenses..."
          aria-label="Search budgets and expenses"
          autoComplete="off"
          maxLength={100}
          value={searchQuery}
          onChange={handleSearchChange}
          onFocus={handleSearchFocus}
          className="w-full pl-10 pr-10 py-2 border border-line-input rounded-lg text-sm bg-surface-input text-content-primary placeholder:text-content-placeholder focus:outline-none focus:ring-2 focus:ring-focus focus:border-transparent"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Clear search"
            title="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-content-muted hover:bg-surface-hover hover:text-content-primary focus:outline-none focus:ring-2 focus:ring-focus"
          >
            <XMarkIcon className="size-4" />
          </button>
        )}

        {showSearchOverlay && (
          <div
            id="dashboard-search-results"
            className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-line-primary bg-surface-card shadow-lg"
          >
            <div className="max-h-[28rem] overflow-y-auto">
              {isSearchLoading ? (
                <SearchResultsSkeleton />
              ) : searchError ? (
                <div
                  className="px-4 py-4 text-sm text-content-danger"
                  role="alert"
                >
                  <p>{getApiErrorMessage(searchError)}</p>
                  <button
                    type="button"
                    onClick={handleRetrySearch}
                    className="mt-2 text-xs font-medium text-content-accent hover:text-content-accent-strong focus:outline-none focus:underline"
                  >
                    Try again
                  </button>
                </div>
              ) : showSearchEmptyState ? (
                <div className="px-4 py-6 text-center">
                  <MagnifyingGlassIcon className="mx-auto size-6 text-content-muted" />
                  <p className="mt-2 text-sm font-medium text-content-primary">
                    No results found
                  </p>
                  <p className="mt-1 break-words text-xs text-content-muted">
                    No budgets or expenses match &ldquo;{debouncedSearch}
                    &rdquo;.
                  </p>
                </div>
              ) : (
                <>
                  {budgetResults.length > 0 && (
                    <SearchResultGroup
                      title="Budgets"
                      count={budgetResults.length}
                    >
                      {budgetResults.map((budget) => (
                        <li key={`budget-${budget.id}`}>
                          <Link
                            to={`/dashboard/expenses/${budget.id}`}
                            onClick={handleCloseSearch}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover focus:bg-surface-hover focus:outline-none"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-lg">
                              {budget.icon || "💼"}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-content-primary">
                                {budget.name}
                              </span>
                              <span className="mt-0.5 block text-xs text-content-muted">
                                Budget
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-semibold text-content-accent">
                              {formatAmount(budget.amount)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </SearchResultGroup>
                  )}

                  {expenseResults.length > 0 && (
                    <SearchResultGroup
                      title="Expenses"
                      count={expenseResults.length}
                    >
                      {expenseResults.map((expense) => (
                        <li key={`expense-${expense.id}`}>
                          <Link
                            to={`/dashboard/expenses/${expense.budgetId}`}
                            onClick={handleCloseSearch}
                            title="Open the budget containing this expense"
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-surface-hover focus:bg-surface-hover focus:outline-none"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-content-secondary">
                              <MagnifyingGlassIcon className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-content-primary">
                                {expense.name}
                              </span>
                              <span className="mt-0.5 block text-xs text-content-muted">
                                Expense{expense.createdAt ? ` · ${expense.createdAt}` : ""}
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-semibold text-content-accent">
                              {formatAmount(expense.amount)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </SearchResultGroup>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={handleToggleNotifications}
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            aria-haspopup="true"
            aria-expanded={notificationsOpen}
            title="Notifications"
            className="relative p-2 rounded-lg border border-line-input text-content-secondary hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-focus"
          >
            <BellIcon className="size-5" />
            {unreadCount > 0 && (
              <span
                className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-content-danger ring-2 ring-surface-nav"
                aria-hidden="true"
              />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-line-primary bg-surface-card shadow-lg">
              <div className="flex items-center justify-between border-b border-line-primary px-4 py-3">
                <h3 className="text-sm font-semibold text-content-primary">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-surface-accent px-2 py-0.5 text-xs font-semibold text-content-accent-strong">
                    {unreadCount} unread
                  </span>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notificationsLoading ? (
                  <div
                    className="space-y-3 p-4"
                    role="status"
                    aria-label="Loading notifications"
                  >
                    {[1, 2].map((item) => (
                      <div key={item} className="animate-pulse">
                        <div className="h-3.5 w-32 rounded bg-surface-skeleton" />
                        <div className="mt-2 h-3 w-full rounded bg-surface-skeleton" />
                        <div className="mt-1.5 h-3 w-2/3 rounded bg-surface-skeleton" />
                      </div>
                    ))}
                  </div>
                ) : notificationsError ? (
                  <div
                    className="px-4 py-4 text-sm text-content-danger"
                    role="alert"
                  >
                    <p>{getApiErrorMessage(notificationsError)}</p>
                    <button
                      type="button"
                      onClick={loadUnreadNotifications}
                      className="mt-2 text-xs font-medium text-content-accent hover:text-content-accent-strong focus:outline-none focus:underline"
                    >
                      Try again
                    </button>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center">
                    <BellIcon className="mx-auto size-6 text-content-muted" />
                    <p className="mt-2 text-sm font-medium text-content-primary">
                      You&apos;re all caught up
                    </p>
                    <p className="mt-1 text-xs text-content-muted">
                      No unread notifications.
                    </p>
                  </div>
                ) : (
                  <ul>
                    {notifications.map((notification, index) => (
                      <li
                        key={notification.id}
                        className={`flex gap-3 px-4 py-3 ${
                          index > 0 ? "border-t border-line-primary" : ""
                        }`}
                      >
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-content-accent"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-content-primary">
                            {notification.title}
                          </p>
                          <p className="mt-1 line-clamp-2 break-words text-xs text-content-secondary">
                            {notification.message}
                          </p>
                          <p className="mt-1 text-[11px] text-content-muted">
                            {formatNotificationTime(notification.createdAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <Link
                to="/dashboard/notifications"
                onClick={() => setNotificationsOpen(false)}
                className="block border-t border-line-primary px-4 py-3 text-center text-sm font-medium text-content-accent hover:bg-surface-hover hover:text-content-accent-strong focus:outline-none focus:ring-2 focus:ring-inset focus:ring-focus"
              >
                View All Notifications
              </Link>
            </div>
          )}
        </div>

        <button
          onClick={handleToggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          aria-busy={isTransitioning}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="p-2 rounded-lg border border-line-input text-content-secondary hover:bg-surface-hover"
        >
          {isDark ? (
            <SunIcon className="size-5" />
          ) : (
            <MoonIcon className="size-5" />
          )}
        </button>
        <UserButton />
      </div>
    </div>
  );
}

export default DashboardHeader;
