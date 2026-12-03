// A small in-memory stand-in for Convex's ctx (db + storage) used by the frontend-only demo.
// The real handlers in src/convex run against this. State is saved to this browser's
// localStorage, so writes persist per browser until the demo is reset.

export type Row = { _id: string; _creationTime: number; [field: string]: any };
type Store = { counter: number; tables: Record<string, Row[]>; storage: Record<string, string> };

const KEY = 'stride-demo:v1';
const emptyStore = (): Store => ({ counter: 0, tables: {}, storage: {} });

let store: Store = load();

function load(): Store {
  if (typeof localStorage === 'undefined') return emptyStore();
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : emptyStore();
  } catch {
    return emptyStore();
  }
}

export function hasData(): boolean {
  return store.counter > 0;
}

export function persist(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('[demo] could not save demo data to localStorage', err);
  }
}

export function resetStore(): void {
  store = emptyStore();
  if (typeof localStorage !== 'undefined') localStorage.removeItem(KEY);
}

const clone = <T>(value: T): T => structuredClone(value);
const tableOf = (id: string) => id.slice(0, id.indexOf(':'));

function find(id: string): Row | undefined {
  return (store.tables[tableOf(id)] ?? []).find((r) => r._id === id);
}

// Filter-expression builder: q.field('role'), q.eq(...), q.and(...), etc.
const val = (x: any, row: Row) => (x && typeof x === 'object' && '__field' in x ? row[x.__field] : x);
const ops = {
  field: (name: string) => ({ __field: name }),
  eq: (a: any, b: any) => (r: Row) => val(a, r) === val(b, r),
  neq: (a: any, b: any) => (r: Row) => val(a, r) !== val(b, r),
  gt: (a: any, b: any) => (r: Row) => val(a, r) > val(b, r),
  gte: (a: any, b: any) => (r: Row) => val(a, r) >= val(b, r),
  lt: (a: any, b: any) => (r: Row) => val(a, r) < val(b, r),
  lte: (a: any, b: any) => (r: Row) => val(a, r) <= val(b, r),
  and: (...ps: Array<(r: Row) => boolean>) => (r: Row) => ps.every((p) => p(r)),
  or: (...ps: Array<(r: Row) => boolean>) => (r: Row) => ps.some((p) => p(r)),
  not: (p: (r: Row) => boolean) => (r: Row) => !p(r),
};

class Query {
  constructor(private rows: Row[]) {}

  withIndex(_name: string, build?: (q: any) => any) {
    const preds: Array<(r: Row) => boolean> = [];
    const q: any = {
      eq: (field: string, v: unknown) => (preds.push((r) => r[field] === v), q),
      neq: (field: string, v: unknown) => (preds.push((r) => r[field] !== v), q),
      gt: (field: string, v: any) => (preds.push((r) => r[field] > v), q),
      gte: (field: string, v: any) => (preds.push((r) => r[field] >= v), q),
      lt: (field: string, v: any) => (preds.push((r) => r[field] < v), q),
      lte: (field: string, v: any) => (preds.push((r) => r[field] <= v), q),
    };
    build?.(q);
    return new Query(this.rows.filter((r) => preds.every((p) => p(r))));
  }

  filter(build: (q: typeof ops) => (r: Row) => boolean) {
    const pred = build(ops);
    return new Query(this.rows.filter(pred));
  }

  // Rows are stored in insertion order, which is also creation order.
  order(direction: 'asc' | 'desc') {
    return new Query(direction === 'desc' ? [...this.rows].reverse() : this.rows);
  }

  collect() {
    return this.rows.map(clone);
  }

  first() {
    return this.rows[0] ? clone(this.rows[0]) : null;
  }

  unique() {
    return this.first();
  }

  take(n: number) {
    return this.rows.slice(0, n).map(clone);
  }
}

export function makeCtx(): any {
  return {
    db: {
      get: async (id: string) => {
        const row = find(id);
        return row ? clone(row) : null;
      },
      query: (table: string) => new Query(store.tables[table] ?? []),
      insert: async (table: string, doc: Record<string, unknown>) => {
        const id = `${table}:${++store.counter}`;
        const row: Row = { ...clone(doc), _id: id, _creationTime: Date.now() };
        (store.tables[table] ??= []).push(row);
        return id;
      },
      patch: async (id: string, fields: Record<string, unknown>) => {
        const row = find(id);
        if (!row) throw new Error(`patch: no document with id ${id}`);
        for (const [k, v] of Object.entries(fields)) {
          if (v === undefined) delete row[k];
          else row[k] = clone(v);
        }
      },
      replace: async (id: string, doc: Record<string, unknown>) => {
        const row = find(id);
        if (!row) throw new Error(`replace: no document with id ${id}`);
        for (const k of Object.keys(row)) if (!k.startsWith('_')) delete row[k];
        Object.assign(row, clone(doc));
      },
      delete: async (id: string) => {
        const table = tableOf(id);
        store.tables[table] = (store.tables[table] ?? []).filter((r) => r._id !== id);
      },
    },
    storage: {
      getUrl: async (id: string) => store.storage[id] ?? null,
      delete: async (id: string) => {
        delete store.storage[id];
      },
      // The client POSTs the file to this path; fetch-mock.ts stores it and returns a storage id.
      generateUploadUrl: async () => `/__demo-upload/${++store.counter}`,
    },
  };
}

export function storeFile(dataUrl: string): string {
  const id = `file${++store.counter}`;
  store.storage[id] = dataUrl;
  return id;
}
