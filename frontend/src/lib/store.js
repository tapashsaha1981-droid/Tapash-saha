
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { api } from "./api";
import { useOperations } from "./operations";
import { useStacks } from "./useStacks";

const DataCtx = createContext(null);

export const DataProvider = ({ children }) => {
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [events, setEvents] = useState([]);
  const [settings, setSettings] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(null);
  const refreshPromiseRef = useRef(null);

  const refresh = useCallback(async () => {
    if (refreshPromiseRef.current) {
      return refreshPromiseRef.current;
    }

    setRefreshing(true);
    setRefreshError(null);

    const request = (async () => {
      const tasks = [
        {
          name: "Batches",
          load: () => api.listBatches(),
          save: setBatches,
        },
        {
          name: "Students",
          load: () => api.listStudents(),
          save: setStudents,
        },
        {
          name: "Payments",
          load: () => api.listPayments(),
          save: setPayments,
        },
        {
          name: "Events",
          load: () => api.listEvents(),
          save: setEvents,
        },
        {
          name: "Settings",
          load: () => api.getSettings(),
          save: setSettings,
        },
        {
          name: "Activities",
          load: () => api.listActivities(),
          save: setActivities,
        },
      ];

      const results = await Promise.allSettled(
        tasks.map((task) => task.load())
      );

      const failed = [];

      results.forEach((result, index) => {
        const task = tasks[index];

        if (result.status === "fulfilled") {
          task.save(result.value);
        } else {
          failed.push(task.name);
          console.error(
            `Could not refresh ${task.name}:`,
            result.reason
          );
        }
      });

      if (failed.length > 0) {
        const message =
          `Refresh incomplete. Could not update: ${failed.join(", ")}. Please try again.`;

        setRefreshError(message);

        const error = new Error(message);
        error.failedSections = failed;
        throw error;
      }

      setRefreshError(null);

      return {
        success: true,
        refreshed: tasks.map((task) => task.name),
      };
    })();

    refreshPromiseRef.current = request;

    try {
      return await request;
    } finally {
      refreshPromiseRef.current = null;
      setRefreshing(false);
    }
  }, []);

  // Initial loading with one automatic retry
  const retryLoad = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      try {
        await refresh();
      } catch (firstError) {
        console.warn(
          "Initial data load failed; retrying once.",
          firstError
        );

        await new Promise((resolve) =>
          setTimeout(resolve, 1200)
        );

        await refresh();
      }
    } catch (err) {
      console.error(
        "Initial data load failed after automatic retry:",
        err
      );

      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  useEffect(() => {
    retryLoad();
  }, [retryLoad]);

  const {
    undoStack,
    redoStack,
    record,
    clearStacks,
    doUndo,
    doRedo,
  } = useStacks(refresh);

  const saveSettings = useCallback(async (data) => {
    const res = await api.updateSettings(data);
    await refresh();
    return res;
  }, [refresh]);

  const ops = useOperations({
    batches,
    students,
    payments,
    refresh,
    record,
    clearStacks,
    setStudents,
    setPayments,
  });

  const value = useMemo(() => ({
    batches,
    students,
    payments,
    events,
    settings,
    activities,
    loading,
    loadError,
    refreshing,
    refreshError,
    retryLoad,
    refresh,
    saveSettings,
    ...ops,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    doUndo,
    doRedo,
  }), [
    batches,
    students,
    payments,
    events,
    settings,
    activities,
    loading,
    loadError,
    refreshing,
    refreshError,
    retryLoad,
    refresh,
    saveSettings,
    ops,
    undoStack,
    redoStack,
    doUndo,
    doRedo,
  ]);

  return (
    <DataCtx.Provider value={value}>
      {children}
    </DataCtx.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataCtx);

  if (!ctx) {
    throw new Error("useData must be inside DataProvider");
  }

  return ctx;
};
