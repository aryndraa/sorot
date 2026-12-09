"use client";

import { useSyncExternalStore } from "react";
import {
  GOVERNMENT_DEMO_EVENT,
  getGovernmentDemoStore,
} from "@/services/government/government-demo.service";
import type { GovernmentDemoStore } from "@/services/government/government-demo.types";

let cachedSnapshot: GovernmentDemoStore | null = null;
let cachedRaw = "";

function readSnapshot(): GovernmentDemoStore | null {
  if (typeof window === "undefined") {
    return null;
  }

  const nextStore = getGovernmentDemoStore();
  const serialized = JSON.stringify(nextStore);

  if (cachedSnapshot && cachedRaw === serialized) {
    return cachedSnapshot;
  }

  cachedRaw = serialized;
  cachedSnapshot = nextStore;
  return cachedSnapshot;
}

function getServerSnapshot(): GovernmentDemoStore | null {
  return null;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleChange = () => {
    cachedSnapshot = null;
    cachedRaw = "";
    callback();
  };

  window.addEventListener(GOVERNMENT_DEMO_EVENT, handleChange);
  window.addEventListener("storage", handleChange);

  return () => {
    window.removeEventListener(GOVERNMENT_DEMO_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}

export function useGovernmentDemoStore(): GovernmentDemoStore | null {
  return useSyncExternalStore(subscribe, readSnapshot, getServerSnapshot);
}
