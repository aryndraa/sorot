"use client";

import { useSyncExternalStore } from "react";

export type PanelToastType = "success" | "error" | "warning" | "info";

export interface PanelToastItem {
  id: string;
  type: PanelToastType;
  title: string;
  description?: string;
  durationMs: number;
}

export interface NotifyPanelInput {
  type?: PanelToastType;
  title: string;
  description?: string;
  durationMs?: number;
}

const DEFAULT_DURATION_MS = 4200;
const MAX_TOASTS = 4;

let toasts: PanelToastItem[] = [];
const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function dismissPanelToast(id: string): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const next = toasts.filter((item) => item.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    emitChange();
  }
}

export function notifyPanel(input: NotifyPanelInput): string {
  const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const durationMs = input.durationMs ?? DEFAULT_DURATION_MS;
  const item: PanelToastItem = {
    id,
    type: input.type ?? "info",
    title: input.title,
    description: input.description,
    durationMs,
  };

  toasts = [...toasts, item].slice(-MAX_TOASTS);
  emitChange();

  if (durationMs > 0 && typeof window !== "undefined") {
    const timer = setTimeout(() => {
      dismissPanelToast(id);
    }, durationMs);
    timers.set(id, timer);
  }

  return id;
}

export const notifyAdmin = notifyPanel;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const EMPTY_SNAPSHOT: PanelToastItem[] = [];

function getSnapshot(): PanelToastItem[] {
  return toasts;
}

function getServerSnapshot(): PanelToastItem[] {
  return EMPTY_SNAPSHOT;
}

export function usePanelToasts(): PanelToastItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
