/*
 * Toast utilities
 */

import React from 'react';

interface ToastEntry {
  id: number;
  message: string;
  exiting: boolean;
}

const AUTO_DISMISS_MS = 4000;
const EXIT_ANIMATION_MS = 300;

type Listener = () => void;

let nextId = 0;
let entries: ToastEntry[] = [];
const listeners = new Set<Listener>();

function notify(): void {
  for (const fn of listeners) fn();
}

export function showToast(message: string): void {
  const id = nextId++;
  entries = [...entries, { id, message, exiting: false }];
  notify();

  setTimeout(() => {
    entries = entries.map(e => (e.id === id ? { ...e, exiting: true } : e));
    notify();

    setTimeout(() => {
      entries = entries.filter(e => e.id !== id);
      notify();
    }, EXIT_ANIMATION_MS);
  }, AUTO_DISMISS_MS);
}

export function useToastEntries(): ToastEntry[] {
  const [, forceRender] = React.useState(0);

  React.useEffect(() => {
    const listener = () => forceRender(Math.random());
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return entries;
}