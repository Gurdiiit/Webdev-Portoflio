// Every heavy part of the first screen takes a ticket. Progress is the share of
// tickets that have really finished, so the count can never run ahead of the work.

import { sleep } from './util.js';

export function createLoader(tickets, delays = {}) {
  const total = tickets.reduce((n, t) => n + (t.weight || 1), 0);
  const listeners = new Set();
  const status = {};
  const promises = {};
  let done = 0;

  for (const t of tickets) {
    status[t.name] = 'loading';
    // "delays" lets the prototype hold a ticket back to show a slow connection
    const held = delays[t.name] ? sleep(delays[t.name]) : null;
    promises[t.name] = Promise.all([t.run().catch(() => false), held]).then(([ok]) => {
      status[t.name] = ok === false ? 'failed' : 'ready';
      done += t.weight || 1;
      listeners.forEach((fn) => fn(done / total, t.name));
      return status[t.name];
    });
  }

  return {
    get progress() { return done / total; },
    status: (name) => status[name],
    when: (name) => promises[name],
    all: Promise.all(Object.values(promises)),
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
