// Stand-in for `convex/server` wrappers (`query`, `mutation`, ...) used by src/convex.
// Vite aliases `./_generated/server` to this file in the demo build (see vite.config.ts).
export const query = (def: any) => ({ __kind: 'query', ...def });
export const internalQuery = query;
export const mutation = (def: any) => ({ __kind: 'mutation', ...def });
export const internalMutation = mutation;
export const action = (def: any) => ({ __kind: 'action', ...def });
export type QueryCtx = any;
export type MutationCtx = any;
export type ActionCtx = any;
