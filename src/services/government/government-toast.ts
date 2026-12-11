"use client";

import { useSyncExternalStore } from "react";

export type GovernmentToastType = "success" | "error" | "warning" | "info";

export interface GovernmentToastItem {
  id: string;
  type: GovernmentToastType;
  title: string;
  description?: string;
  createdAt: number;
}

export interface NotifyGovernmentInput {
  type: GovernmentToastType;
  title: string;
  description?: string;
  durationMs?: number;
}

const DEFAULT_DURATION_MS = 4500;
const MAX_VISIBLE_TOASTS = 4;

const EMPTY_TOASTS: GovernmentToastItem[] = [];
let toasts: GovernmentToastItem[] = [];
const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  for (const listener of listeners) {
    listener();
  }
}

export function dismissGovernmentToast(id: string): void {
  const existingTimer = timers.get(id);
  if (existingTimer) {
    clearTimeout(existingTimer);
    timers.delete(id);
  }

  const next = toasts.filter((item) => item.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    emit();
  }
}

export function notifyGovernment({
  type,
  title,
  description,
  durationMs = DEFAULT_DURATION_MS,
}: NotifyGovernmentInput): string {
  const id = `gov-toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const nextToast: GovernmentToastItem = {
    id,
    type,
    title,
    description,
    createdAt: Date.now(),
  };

  toasts = [nextToast, ...toasts].slice(0, MAX_VISIBLE_TOASTS);
  emit();

  if (typeof window !== "undefined" && durationMs > 0) {
    const timer = setTimeout(() => {
      dismissGovernmentToast(id);
    }, durationMs);
    timers.set(id, timer);
  }

  return id;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): GovernmentToastItem[] {
  return toasts;
}

function getServerSnapshot(): GovernmentToastItem[] {
  return EMPTY_TOASTS;
}

export function useGovernmentToasts(): GovernmentToastItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
