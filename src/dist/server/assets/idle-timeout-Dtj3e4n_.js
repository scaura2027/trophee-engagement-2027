import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { g as readSessionToken, i as clearSession } from "./session-C-7WN6No.js";
import { t as readSoftrContext } from "./context-CwKR0ONu.js";
import { t as settings } from "./settings-IPJoF-xC.js";
import { z } from "zod";
import { r as createServerFn } from "../server.js";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/idle-timeout.js?tss-serverfn-split
/**
* The "End session if idle" setting from Studio, with when this session began.
* `null` when it does not apply: nobody is signed in, it is set to never, or
* this is not a production build. Preview runs on a dev server and is the
* owner's own session.
*/
var readIdleTimeout_createServerFn_handler = createServerRpc({
	id: "4c6d7d3ddc3959e2c9ff1b9a01488432624c24a30cd9c05712f43740e7ed54f6",
	name: "readIdleTimeout",
	filename: "node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/idle-timeout.js"
}, (opts) => readIdleTimeout.__executeServer(opts));
var readIdleTimeout = createServerFn({ method: "GET" }).handler(readIdleTimeout_createServerFn_handler, async () => {
	if (readSoftrContext().user === null) return null;
	const minutes = (await settings()).inactivityTimeoutMinutes;
	if (minutes === null) return null;
	return {
		idleMs: minutes * 6e4,
		sessionStartedAt: sessionStartedAt()
	};
});
var tokenClaims = z.object({ iat: z.number() });
/** The platform signs its token with the sign-in time, in seconds. */
function sessionStartedAt() {
	const payload = readSessionToken()?.split(".")[1];
	if (payload === void 0) return null;
	try {
		const claims = tokenClaims.safeParse(JSON.parse(Buffer.from(payload, "base64url").toString()));
		return claims.success ? claims.data.iat * 1e3 : null;
	} catch {
		return null;
	}
}
/**
* Signs this browser out and nothing else. Unlike `auth.signOut()`, the user's
* other devices stay signed in.
*/
var endIdleSession_createServerFn_handler = createServerRpc({
	id: "dc5178b6a27ccec5091815db13eb6478b5c3e04de1910701a0f83588ee05e6b5",
	name: "endIdleSession",
	filename: "node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/idle-timeout.js"
}, (opts) => endIdleSession.__executeServer(opts));
var endIdleSession = createServerFn({ method: "POST" }).handler(endIdleSession_createServerFn_handler, () => {
	clearSession();
});
export { endIdleSession_createServerFn_handler, readIdleTimeout_createServerFn_handler };
