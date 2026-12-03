import type { CorrectionStore } from './corrections';

/** Expired labels are hidden immediately and physically removed at startup/hourly. */
export function startCorrectionRetention(store: CorrectionStore, onFailure: () => void = () => {}, intervalMs = 3600000) {
  let active = false;
  const sweep = async () => {
    if (active) return;
    active = true;
    try { await store.purgeExpired(new Date().toISOString()); }
    catch { onFailure(); }
    finally { active = false; }
  };
  void sweep();
  const timer = setInterval(() => { void sweep(); }, intervalMs);
  timer.unref();
  return () => clearInterval(timer);
}
