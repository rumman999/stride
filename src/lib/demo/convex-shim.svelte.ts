// Stand-in for the `convex-svelte` package in the frontend-only demo build (see vite.config.ts).
// Queries and mutations run the real handlers from src/convex against an in-memory database
// that is saved to this browser's localStorage.
import { modules } from './registry';
import { makeCtx, persist, hasData } from './engine';
import { seedDemo } from './seed';
import { installFetchMock } from './fetch-mock';

const SKIP = Symbol('demo.skip');

// Changes whenever a mutation writes, so reactive reads recompute.
let dbVersion = $state(0);
// Bumped when an async query finishes, so reactive reads pick up the result.
let tick = $state(0);
const cache = new Map<string, { version: number; value: unknown; error?: unknown }>();
const inflight = new Set<string>();

const ready: Promise<void> =
  typeof window === 'undefined'
    ? Promise.resolve()
    : (async () => {
        if (!hasData()) await seedDemo();
        installFetchMock();
      })();

function findFn(name: string) {
  const [mod, fn] = name.split(':');
  const def = modules[mod]?.[fn];
  if (!def?.handler) throw new Error(`demo: no Convex function "${name}"`);
  return def;
}

async function runQuery(name: string, args: unknown) {
  await ready;
  const result = await findFn(name).handler(makeCtx(), args ?? {});
  return result ?? null;
}

async function runMutation(name: string, args: unknown) {
  await ready;
  const result = await findFn(name).handler(makeCtx(), args ?? {});
  persist();
  dbVersion++;
  return result ?? null;
}

const client = {
  disabled: false,
  query: (ref: { __name: string }, args: unknown = {}) => runQuery(ref.__name, args),
  mutation: (ref: { __name: string }, args: unknown = {}) => runMutation(ref.__name, args),
  action: (ref: { __name: string }, args: unknown = {}) => runMutation(ref.__name, args),
};

export function setupConvex(_url: string) {
  // The demo has no server to connect to.
}

export function useConvexClient() {
  return client;
}

function resolveArgs(args: unknown) {
  const value = typeof args === 'function' ? (args as () => unknown)() : args;
  if (value === 'skip') return SKIP;
  return (value ?? {}) as Record<string, unknown>;
}

export function useQuery(ref: { __name: string }, args: unknown = {}) {
  // Reads cached results and starts a fetch when the cache is missing or out of date.
  // Never writes reactive state while rendering; the fetch bumps `tick` when it completes.
  const read = () => {
    void dbVersion;
    void tick;
    const a = resolveArgs(args);
    if (a === SKIP) return undefined;
    const key = `${ref.__name}|${JSON.stringify(a)}`;
    const hit = cache.get(key);
    if ((!hit || hit.version !== dbVersion) && !inflight.has(key)) {
      inflight.add(key);
      const version = dbVersion;
      runQuery(ref.__name, a)
        .then((value) => cache.set(key, { version, value }))
        .catch((error) => cache.set(key, { version, value: undefined, error }))
        .finally(() => {
          inflight.delete(key);
          tick++;
        });
    }
    return hit;
  };
  return {
    get data() {
      return read()?.value;
    },
    get isLoading() {
      return read()?.value === undefined && !read()?.error;
    },
    get error() {
      return read()?.error;
    },
    get isStale() {
      return false;
    },
  };
}
