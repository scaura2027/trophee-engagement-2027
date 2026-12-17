import { softrConfig } from "../softr-config.js";

//#region src/auth/returnPath.ts
/**
* Where to send a visitor who just signed in: the path a guard sent them away
* from, else where `auth.guard.alreadyAuthenticated` in softr.json points, else
* `/`. Anything but a path on this app counts as missing. It always reloads the
* page, so the router picks up the new session.
*
* @example
* const location = useLocation()
* navigate(toReturnPath(location))
*/
function toReturnPath(location) {
	const { login } = softrConfig().auth.routes;
	return {
		href: resolveReturnPath(login === null ? void 0 : location.search[login.redirectParam]),
		reloadDocument: true
	};
}
/**
* `target` when it is a path on this app, else where
* `auth.guard.alreadyAuthenticated` in softr.json points, else `/`.
*/
function resolveReturnPath(target) {
	if (isAppPath(target)) return target;
	const fallback = softrConfig().auth.guard.alreadyAuthenticated;
	if (typeof fallback === "string") return fallback;
	if (fallback.strategy === "redirect") return fallback.to;
	return "/";
}
/** It starts with `/` and names no other host, however that is spelled. */
function isAppPath(target) {
	return typeof target === "string" && target.startsWith("/") && new URL(target, "https://app.invalid").origin === "https://app.invalid";
}

//#endregion
export { resolveReturnPath, toReturnPath };