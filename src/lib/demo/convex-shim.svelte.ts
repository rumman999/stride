// Stand-in for the `convex-svelte` package in the frontend-only demo build.
// The demo build aliases `convex-svelte` to this file (see vite.config.ts); it has no server.
import { mutations, queries } from './demo-data';

const SKIP = Symbol('demo.skip');

// Bumped on every mutation so reactive reads re-run. Demo mutations do not persist,
// so this mainly keeps the reactivity contract intact.
let version = $state(0);

function resolveArgs(args: unknown) {
  const value = typeof args === 'function' ? (args as () => unknown)() : args;
  if (value === 'skip') return SKIP;
  return (value ?? {}) as Record<string, unknown>;
}

function runQuery(ref: { __name: string }, args: unknown) {
  const handler = queries[ref.__name];
  if (handler) return structuredClone(handler(args as Record<string, unknown>));
  // Unknown queries: lists resolve to [], single lookups to null.
  return ref.__name.split(':')[1]?.startsWith('list') ? [] : null;
}

const client = {
  disabled: false,
  async query(ref: { __name: string }, args: unknown = {}) {
    return runQuery(ref, args);
  },
  async mutation(ref: { __name: string }, args: unknown = {}) {
    version++;
    const handler = mutations[ref.__name];
    if (handler) return structuredClone(handler(args as Record<string, unknown>));
    // Writes are accepted and discarded; return a fake id for create-style calls.
    return ref.__name.split(':')[1]?.startsWith('create') || ref.__name.split(':')[1]?.startsWith('add')
      ? `demo_${Date.now()}`
      : null;
  },
  async action(ref: { __name: string }, args: unknown = {}) {
    return client.mutation(ref, args);
  },
};

export function setupConvex(_url: string) {
  // No backend: nothing to connect to.
}

export function useConvexClient() {
  return client;
}

export function useQuery(ref: { __name: string }, args: unknown = {}) {
  const data = () => {
    void version; // reactive dependency
    const a = resolveArgs(args);
    if (a === SKIP) return undefined;
    return runQuery(ref, a);
  };
  return {
    get data() {
      return data();
    },
    get isLoading() {
      return data() === undefined;
    },
    get error() {
      return undefined;
    },
    get isStale() {
      return false;
    },
  };
}
