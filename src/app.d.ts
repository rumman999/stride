// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces

// True only in the frontend-only demo build (DEMO_STATIC=1); see vite.config.ts.
declare const __DEMO__: boolean;

declare global {
  namespace App {
    // interface Error {}
    // interface Locals {}
    // interface PageData {}
    // interface PageState {}
    // interface Platform {}
  }
}

export {};
