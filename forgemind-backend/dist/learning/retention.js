"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startCorrectionRetention = startCorrectionRetention;
/** Expired labels are hidden immediately and physically removed at startup/hourly. */
function startCorrectionRetention(store, onFailure = () => { }, intervalMs = 3600000) {
    let active = false;
    const sweep = async () => {
        if (active)
            return;
        active = true;
        try {
            await store.purgeExpired(new Date().toISOString());
        }
        catch {
            onFailure();
        }
        finally {
            active = false;
        }
    };
    void sweep();
    const timer = setInterval(() => { void sweep(); }, intervalMs);
    timer.unref();
    return () => clearInterval(timer);
}
//# sourceMappingURL=retention.js.map