"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  activateGovernmentDemoSession,
  fetchGovernmentStoreData,
} from "@/services/government/government.service";
import {
  GOVERNMENT_DEMO_EVENT,
  getGovernmentDemoStore,
} from "@/services/government/government-demo.service";
import type { GovernmentDemoStore } from "@/services/government/government-demo.types";

export interface GovernmentDataState {
  store: GovernmentDemoStore | null;
  isLoading: boolean;
  isRefreshing: boolean;
  isLiveSupabase: boolean;
  sessionEmail: string | null;
  error: string | null;
  notice: string | null;
}

const SERVER_SNAPSHOT: GovernmentDataState = {
  store: null,
  isLoading: true,
  isRefreshing: false,
  isLiveSupabase: false,
  sessionEmail: null,
  error: null,
  notice: null,
};

let clientState: GovernmentDataState = {
  store: null,
  isLoading: true,
  isRefreshing: false,
  isLiveSupabase: false,
  sessionEmail: null,
  error: null,
  notice: null,
};

const listeners = new Set<() => void>();
let hasStartedInitialFetch = false;
let activeFetchPromise: Promise<void> | null = null;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function setState(partial: Partial<GovernmentDataState>) {
  clientState = { ...clientState, ...partial };
  emitChange();
}

export async function refreshGovernmentStore(): Promise<void> {
  if (typeof window === "undefined") return;

  if (activeFetchPromise) {
    return activeFetchPromise;
  }

  setState({
    isLoading: clientState.store === null,
    isRefreshing: clientState.store !== null,
    error: null,
  });

  activeFetchPromise = fetchGovernmentStoreData()
    .then((result) => {
      setState({
        store: result.store,
        isLoading: false,
        isRefreshing: false,
        isLiveSupabase: result.isLiveSupabase,
        sessionEmail: result.sessionEmail ?? null,
        error: null,
        notice: result.notice ?? null,
      });
    })
    .catch((err) => {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memuat data instansi.";
      setState({
        store: clientState.store ?? getGovernmentDemoStore(),
        isLoading: false,
        isRefreshing: false,
        isLiveSupabase: false,
        error: message,
      });
    })
    .finally(() => {
      activeFetchPromise = null;
    });

  return activeFetchPromise;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined") {
    if (!hasStartedInitialFetch) {
      hasStartedInitialFetch = true;
      void refreshGovernmentStore();
    }

    const handleLocalDemoEvent = () => {
      if (!clientState.isLiveSupabase) {
        setState({ store: getGovernmentDemoStore() });
      }
    };

    window.addEventListener(GOVERNMENT_DEMO_EVENT, handleLocalDemoEvent);

    return () => {
      listeners.delete(listener);
      window.removeEventListener(GOVERNMENT_DEMO_EVENT, handleLocalDemoEvent);
    };
  }

  return () => {
    listeners.delete(listener);
  };
}

function getClientSnapshot(): GovernmentDataState {
  return clientState;
}

function getServerSnapshot(): GovernmentDataState {
  return SERVER_SNAPSHOT;
}

export function useGovernmentData() {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const refresh = useCallback(async () => {
    await refreshGovernmentStore();
  }, []);

  const activateDemoSession = useCallback(async () => {
    setState({ isRefreshing: true, error: null });
    const res = await activateGovernmentDemoSession();
    if (!res.ok) {
      setState({
        isRefreshing: false,
        error: res.error ?? "Gagal mengaktifkan sesi demo instansi.",
      });
      return false;
    }
    await refreshGovernmentStore();
    return true;
  }, []);

  return {
    ...state,
    refresh,
    activateDemoSession,
  };
}

export function useGovernmentDemoStore(): GovernmentDemoStore | null {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  return state.store;
}
