import { logger } from "./logger.js";

//#region src/cache.ts
/**
* Reads through a short cache. Never rejects: a failure is logged, reads as
* `null` and is not remembered, so the next request tries again.
*/
function readCached(what, ttlMs, current, store, load) {
	const now = Date.now();
	const cached = current();
	if (cached !== void 0 && cached.expires > now) return cached.value;
	const entry = {
		expires: now + ttlMs,
		value: load().catch((error) => {
			logger.warn(`Could not read ${what}:`, error);
			if (current() === entry) store(void 0);
			return null;
		})
	};
	store(entry);
	return entry.value;
}

//#endregion
export { readCached };