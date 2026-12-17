import { assert } from "../assertions.js";

//#region src/auth/config.ts
const DEFAULT_SESSION_MAX_AGE = 2160 * 60 * 60;
function sessionConfig() {
	const missing = [];
	const applicationId = process.env.SOFTR_APPLICATION_ID;
	if (!applicationId) missing.push("SOFTR_APPLICATION_ID");
	const sessionSecret = process.env.SOFTR_SESSION_SECRET;
	if (!sessionSecret) missing.push("SOFTR_SESSION_SECRET");
	if (missing.length > 0) throw new Error(`Missing ${missing.join(", ")}.`);
	assert(applicationId && sessionSecret);
	const rawMaxAge = process.env.SOFTR_SESSION_MAX_AGE;
	let sessionMaxAge = DEFAULT_SESSION_MAX_AGE;
	if (rawMaxAge) {
		sessionMaxAge = Number(rawMaxAge);
		if (!Number.isInteger(sessionMaxAge) || sessionMaxAge <= 0) throw new Error(`SOFTR_SESSION_MAX_AGE must be a positive whole number of seconds, got "${rawMaxAge}".`);
	}
	return {
		applicationId,
		sessionSecret,
		sessionMaxAge
	};
}

//#endregion
export { sessionConfig };