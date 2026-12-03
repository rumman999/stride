// "Reset demo data" for the frontend-only build: clears this browser's saved demo state.
import { resetStore } from './engine';

export function resetDemoData(): void {
  resetStore();
  localStorage.removeItem('stride.session.v1');
  location.reload();
}
