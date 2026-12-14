import { f as softrConfig, h as requireDefined, l as softrApiUrl, m as panic, n as makePlatform, o as isTemplateDemoRefusal, p as assert, r as fetch, s as templateDemoError, u as sessionConfig } from "./context-CwKR0ONu.js";
import { a as TSS_SERVER_FUNCTION, c as getRequestProtocol, f as setResponseHeader, l as getRequestUrl, n as createMiddleware, o as getServerFnById, r as createServerFn, s as getRequestHeader, u as getResponseHeader } from "../server.js";
import { Fragment, createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { C as serializeCookie, S as readUserTimezone, _ as readSsoBinding, b as withSessionToken, c as makePendingAuthCookie, d as makeSsoBindingCookie, f as makeTemplateDemoToolbarCookie, g as readSessionToken, h as readSessionData, i as clearSession, l as makeSessionDataCookie, o as clearSsoBinding, r as clearPendingAuth, s as clearTemplateDemoToolbar, u as makeSessionTokenCookie, w as writeCookies, x as readRequestCookies, y as readTemplateDemoToolbar } from "./session-C-7WN6No.js";
import { z } from "zod";
import { isNotFound, isRedirect, rootRouteId, useLocation, useRouteContext } from "@tanstack/react-router";
import { n as ACCESS_DENIED_HEADER } from "./datasource-F0CFBVTy.js";
import { jsx, jsxs } from "react/jsx-runtime";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/logger.js
var logger = {
	info: (...args) => void 0,
	log: (...args) => void 0,
	warn: (...args) => void 0,
	error: (...args) => void 0
};
// node_modules/.pnpm/@tanstack+start-server-core@1.169.46/node_modules/@tanstack/start-server-core/dist/esm/createSsrRpc.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/core/upload-fn.js
var uploadServerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("dfbbbda27104b0593e07212972f58afec97cd971011ee057a169b30df9421023"));
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/core/use-file-upload.js
/**
* The state machine behind useFileUpload, decoupled from React so it can be
* tested directly with a plain dispatch function.
*/
function createFileUploadStore(uploadFn, dispatch) {
	let nextId = 0;
	return {
		upload(file) {
			const id = String(++nextId);
			const controller = new AbortController();
			const cancel = () => {
				controller.abort();
				dispatch((prev) => prev.filter((item) => item.id !== id));
			};
			const onProgress = (progress) => {
				dispatch((prev) => prev.map((item) => item.id === id && item.status === "uploading" ? {
					...item,
					progress
				} : item));
			};
			dispatch((prev) => [...prev, {
				status: "uploading",
				id,
				filename: file.name,
				progress: 0,
				cancel
			}]);
			uploadFn(file, {
				onProgress,
				signal: controller.signal
			}).then((attachment) => {
				dispatch((prev) => prev.map((item) => item.id === id ? {
					...attachment,
					status: "done"
				} : item));
			}).catch((error) => {
				if (controller.signal.aborted) return;
				dispatch((prev) => prev.map((item) => item.id === id ? {
					status: "error",
					id,
					filename: file.name,
					error: error instanceof Error ? error : /* @__PURE__ */ new Error("Upload failed")
				} : item));
			});
		},
		remove(id) {
			dispatch((prev) => prev.filter((item) => item.id !== id));
		}
	};
}
function xhrUpload(action, file, { onProgress, signal }) {
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		const fd = new FormData();
		fd.append("file", file);
		fd.append("action", JSON.stringify(action));
		xhr.upload.onprogress = (e) => {
			if (e.lengthComputable) onProgress(Math.round(e.loaded / e.total * 100));
		};
		signal.addEventListener("abort", () => {
			xhr.abort();
			reject(new DOMException("Upload cancelled", "AbortError"));
		});
		xhr.onload = () => {
			if (xhr.status === 403 && isTemplateDemoRefusal(parseJson(xhr.responseText))) {
				reject(templateDemoError());
				return;
			}
			if (xhr.status < 200 || xhr.status >= 300) {
				reject(/* @__PURE__ */ new Error(`File upload failed: ${xhr.status}`));
				return;
			}
			try {
				resolve(JSON.parse(xhr.responseText));
			} catch {
				reject(/* @__PURE__ */ new Error("File upload: unexpected response format"));
			}
		};
		xhr.onerror = () => reject(/* @__PURE__ */ new Error("File upload failed: network error"));
		xhr.open("POST", uploadServerFn.url);
		xhr.send(fd);
	});
}
function useFileUpload(action, options) {
	const [files, dispatch] = useState(() => (options?.initialAttachments ?? []).map((a) => ({
		...a,
		status: "done"
	})));
	const actionRef = useRef(action);
	useEffect(() => {
		actionRef.current = action;
	});
	const store = useRef(createFileUploadStore((file, opts) => xhrUpload(actionRef.current, file, opts), dispatch));
	const upload = useCallback((file) => store.current.upload(file), []);
	const remove = useCallback((id) => store.current.remove(id), []);
	return {
		files,
		isUploading: files.some((f) => f.status === "uploading"),
		upload,
		remove
	};
}
function parseJson(text) {
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/returnPath.js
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
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/sso.js
var START_PATH = "/_softr/sso/start";
var OPEN_ID_CALLBACK_PATH = "/open-id/code";
var SAML_CALLBACK_PATH = "/saml/SSO";
var DEFAULT_SSO_PATH = "/sso-authentication";
/**
* Where a link or button sends a visitor to sign in with single sign-on. They
* come back to `returnPath` once signed in. Without one, they land where
* `auth.guard.alreadyAuthenticated` in softr.json points, as after any sign-in.
*
* A full page load, not a router navigation: the visitor leaves the app for
* their identity provider.
*
* @example
* <a href={ssoSignInHref(toReturnPath(location).href)}>Continue with SSO</a>
*/
function ssoSignInHref(returnPath) {
	return returnPath ? `${START_PATH}?return=${encodeURIComponent(returnPath)}` : START_PATH;
}
/**
* Starts single sign-on and finishes it when the identity provider answers.
* Every other request passes through.
*
* The start is a GET the visitor's browser makes, so a link can begin it. The
* identity provider answers OpenID Connect with a redirect, and SAML with a
* form it posts from its own site.
*/
function ssoMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next, request, pathname }) => {
		switch (pathname) {
			case START_PATH:
				if (request.method !== "GET") return methodNotAllowed$1("GET");
				return await start(new URL(request.url));
			case OPEN_ID_CALLBACK_PATH: {
				if (request.method !== "GET") return methodNotAllowed$1("GET");
				const url = new URL(request.url);
				const code = url.searchParams.get("code");
				const binding = readSsoBinding();
				clearSsoBinding();
				if (code === null) return toSsoPage({
					error: "idp",
					returnPath: binding?.returnPath
				});
				if (binding === null) return toSsoPage({ error: "expired" });
				return await finish(await platform$1().signInWithOpenId({
					code,
					state: url.searchParams.get("state") ?? "",
					...binding
				}), binding.returnPath);
			}
			case SAML_CALLBACK_PATH: {
				if (request.method !== "POST") return methodNotAllowed$1("POST");
				const form = await request.formData().catch(() => null);
				const samlResponse = form?.get("SAMLResponse");
				const binding = readSsoBinding();
				clearSsoBinding();
				if (typeof samlResponse !== "string" || samlResponse === "") return toSsoPage({
					error: "idp",
					returnPath: binding?.returnPath
				});
				if (binding === null) return toSsoPage({ error: "expired" });
				const relayState = form?.get("RelayState");
				return await finish(await platform$1().signInWithSaml({
					samlResponse,
					relayState: typeof relayState === "string" ? relayState : "",
					...binding
				}), binding.returnPath);
			}
			default: return await next();
		}
	});
}
async function start(url) {
	const returnPath = resolveReturnPath(url.searchParams.get("return"));
	const result = await platform$1().ssoStart({
		origin: url.origin,
		returnPath
	});
	if (!result.ok) return toSsoPage({
		...failure(result),
		returnPath
	});
	const started = result.data;
	const binding = makeSsoBindingCookie({
		bindingToken: started.bindingToken,
		returnPath: started.returnPath
	});
	if (started.protocol === "OPEN_ID") {
		assert(started.redirectUrl, "Expected where to send the visitor for OpenID sign-in, but got none");
		writeCookies([binding]);
		return new Response(null, {
			status: 302,
			headers: {
				location: started.redirectUrl,
				"cache-control": "no-store"
			}
		});
	}
	assert(started.formAction && started.samlRequest && started.relayState, "Expected the SAML request to post, but it came back incomplete");
	writeCookies([binding]);
	return samlForm(started.formAction, started.samlRequest, started.relayState);
}
/**
* `startedFor` is where the visitor wanted to go, so a retry after a failure
* gets there.
*/
async function finish(result, startedFor) {
	if (!result.ok) return toSsoPage({
		...failure(result),
		returnPath: startedFor
	});
	const { result: signIn, returnPath } = result.data;
	if (signIn.status === "MFA_REQUIRED") {
		const { mfa } = signIn;
		assert(mfa, "Expected a challenge from single sign-on, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		return toSsoPage({
			authenticator: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional",
			returnPath
		});
	}
	const { session } = signIn;
	assert(session, "Expected a session from single sign-on, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return seeOther(resolveReturnPath(returnPath));
}
var ssoErrorBodySchema = z.object({ code: z.string() });
function failure(result) {
	const body = ssoErrorBodySchema.safeParse(result.body);
	const code = body.success ? body.data.code : null;
	switch (code) {
		case "SSO_HOST_MISMATCH": return { error: "host" };
		case "SSO_IDP_REJECTED": return { error: "idp" };
		case "SSO_NOT_ENABLED":
		case "SSO_NOT_IN_PLAN":
		case "SSO_MISCONFIGURED":
		case "AUTHENTICATOR_NOT_IN_PLAN": return { error: "not-enabled" };
		case "SSO_SIGN_UP_DISABLED": return { error: "sign-up-disabled" };
		case "USER_DEACTIVATED":
		case "SIGN_IN_RESTRICTED": return { error: "restricted" };
		case "SSO_BINDING_INVALID": return { error: "expired" };
		default:
			logger.warn(`Single sign-on failed with ${result.status} ${code ?? "(no code)"}: ${result.message}`);
			return { error: "failed" };
	}
}
/**
* The app's SSO page, for a second factor or a failure. The return path rides
* in the login page's redirect param. The page's "done" step, its "Try again"
* and its login link all read it from there. Without the binding cookie there
* is no path, and the visitor lands where any sign-in does.
*/
function toSsoPage(search) {
	const { routes } = softrConfig().auth;
	const params = new URLSearchParams();
	if ("error" in search) params.set("error", search.error);
	else params.set("authenticator", search.authenticator);
	if (search.returnPath !== void 0 && routes.login !== null) params.set(routes.login.redirectParam, resolveReturnPath(search.returnPath));
	return seeOther(`${routes.sso?.path ?? DEFAULT_SSO_PATH}?${params}`);
}
function seeOther(location) {
	return new Response(null, {
		status: 303,
		headers: {
			location,
			"cache-control": "no-store"
		}
	});
}
function methodNotAllowed$1(allowed) {
	return new Response(null, {
		status: 405,
		headers: { allow: allowed }
	});
}
/**
* SAML's POST binding: a form the browser posts to the identity provider. The
* script submits it at once. Without scripts, the visitor presses the button.
*/
function samlForm(action, samlRequest, relayState) {
	const body = `<!doctype html>
<html>
<head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Signing in…</title></head>
<body>
<form method="post" action="${escapeHtml$2(action)}">
<input type="hidden" name="SAMLRequest" value="${escapeHtml$2(samlRequest)}">
<input type="hidden" name="RelayState" value="${escapeHtml$2(relayState)}">
<noscript><button type="submit">Continue to sign in</button></noscript>
</form>
<script>document.forms[0].submit()<\/script>
</body>
</html>`;
	return new Response(body, {
		status: 200,
		headers: {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store"
		}
	});
}
function escapeHtml$2(value) {
	return value.replaceAll("&", "&amp;").replaceAll("\"", "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function platform$1() {
	return makePlatform(sessionConfig().applicationId);
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/formatting.js
var DEFAULT_LOCALE = "en-US";
/** The formatting before a request has resolved one. */
function defaultFormatting() {
	return {
		dateLocale: DEFAULT_LOCALE,
		numberLocale: DEFAULT_LOCALE,
		timeZone: null,
		fixedDate: null,
		weekStart: null,
		language: DEFAULT_LOCALE,
		rtl: false
	};
}
var localeSettingsSchema = z.object({
	dateAndTimeSettings: z.object({
		formatSettings: z.object({
			type: z.enum(["LOCAL", "FIXED"]),
			fixedSettings: z.object({
				dateFormat: z.enum([
					"FRIENDLY",
					"DD-MM-YYYY",
					"MM-DD-YYYY",
					"YYYY-MM-DD"
				]).nullish(),
				dateFormatSeparator: z.enum([
					"-",
					"/",
					"."
				]).nullish(),
				timeFormat: z.enum(["12", "24"]).nullish(),
				weekStart: z.literal([
					1,
					2,
					3,
					4,
					5,
					6,
					7
				]).nullish()
			}).nullish()
		}),
		timezoneSettings: z.object({
			type: z.enum(["LOCAL", "FIXED"]),
			fixedTimezone: z.string().nullish()
		})
	}),
	numberFormattingSettings: z.object({
		type: z.enum(["LOCAL", "FIXED"]),
		fixedLocale: z.string().nullish()
	}),
	languageSettings: z.object({
		language: z.string().nullish(),
		rtl: z.boolean()
	})
});
/**
* Combines the app's settings with what the request says about the visitor.
* A `FIXED` setting wins. A `LOCAL` one uses the request: `Accept-Language`
* for the locale and the `user-timezone` cookie for the zone.
*/
function resolveFormatting(settings, acceptLanguage, timeZoneCookie) {
	const language = supportedLocale(settings?.languageSettings.language) ?? DEFAULT_LOCALE;
	const visitorLocale = firstSupportedLocale(acceptLanguage) ?? language;
	const format = settings?.dateAndTimeSettings.formatSettings;
	const fixed = format?.type === "FIXED" ? format.fixedSettings : null;
	const zone = settings?.dateAndTimeSettings.timezoneSettings;
	const fixedZone = zone?.type === "FIXED" ? validTimeZone(zone.fixedTimezone) : null;
	const numbers = settings?.numberFormattingSettings;
	return {
		dateLocale: visitorLocale,
		numberLocale: (numbers?.type === "FIXED" ? supportedLocale(numbers.fixedLocale) : null) ?? visitorLocale,
		timeZone: fixedZone ?? validTimeZone(timeZoneCookie),
		fixedDate: fixed?.dateFormat ? {
			format: fixed.dateFormat,
			separator: fixed.dateFormatSeparator ?? "-",
			hour12: fixed.timeFormat === "12"
		} : null,
		weekStart: fixed?.dateFormat ? fixed.weekStart ?? 1 : null,
		language,
		rtl: settings?.languageSettings.rtl ?? false
	};
}
/**
* The day of a date, in the app's format. A timestamp reads in
* `formatting.timeZone`, or in UTC while that is unknown. Returns `""` for
* `null`, `undefined` or a value that is not a date, so a record's nullable
* date field needs no guard.
*/
function formatDate(value, formatting, options = {}) {
	return formatDateValue(value, formatting, false, options);
}
/**
* The day and the time of a timestamp, in the app's format and zone. Returns
* `""` for `null`, `undefined` or a value that is not a date. In JSX, prefer
* `<FormattedDate time />`: on a first visit it waits for the visitor's zone
* instead of showing UTC.
*/
function formatDateTime(value, formatting, options = {}) {
	return formatDateValue(value, formatting, true, options);
}
/** A number in the app's number locale. Returns `""` for a value that is not finite. */
function formatNumber(value, formatting, options) {
	if (!Number.isFinite(value)) return "";
	return new Intl.NumberFormat(formatting.numberLocale, options).format(value);
}
/**
* The formatting of this request. On the server and during hydration it is
* the one the server resolved. After hydration, a zone the server did not know
* yet is filled in from the browser.
*
* Requires the root route to resolve `getSoftrContext`.
*/
function useFormatting() {
	const resolved = useRouteContext({
		from: rootRouteId,
		select: (context) => context.formatting
	});
	const scope = useContext(ScopeContext);
	const hydrated = useHydrated();
	return useMemo(() => {
		const scoped = {
			...resolved,
			...scope.timeZone ? { timeZone: scope.timeZone } : {},
			...scope.locale ? {
				dateLocale: scope.locale,
				numberLocale: scope.locale,
				fixedDate: null
			} : {}
		};
		return scoped.timeZone === null && hydrated ? {
			...scoped,
			timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
		} : scoped;
	}, [
		resolved,
		scope,
		hydrated
	]);
}
var ScopeContext = createContext({});
/**
* A date in the app's format, in a `<span>`, safe to render on the server. A
* timestamp whose zone is not known yet renders `fallback` until the browser
* supplies it, so the visitor never sees a UTC time. A `null` or `undefined`
* value renders nothing, so a record's nullable date field needs no guard.
*
* @example
* <FormattedDate value={bug.fields.created} />
* <FormattedDate value={event.fields.starts} time />
*/
function FormattedDate({ value, time = false, fallback = null, ...options }) {
	const formatting = useFormatting();
	if (value === null || value === void 0) return null;
	if (!isCalendarDay(value) && zoneFor(formatting, options) === null) return createElement(Fragment, null, fallback);
	return createElement(ServerText, null, (time ? formatDateTime : formatDate)(value, formatting, options));
}
function ServerText({ children, ...props }) {
	const hydrating = !useHydrated() && typeof document !== "undefined";
	return createElement("span", {
		...props,
		suppressHydrationWarning: true
	}, hydrating ? "" : children);
}
/**
* False on the server and while React hydrates, true after. The callbacks live at module level, so React
* does not schedule a snapshot check on each render.
*/
function useHydrated() {
	return useSyncExternalStore(subscribeNever, snapshotHydrated, snapshotServer);
}
function subscribeNever() {
	return () => {};
}
function snapshotHydrated() {
	return true;
}
function snapshotServer() {
	return false;
}
var CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/;
/** A calendar day such as `2026-10-06` names the same day in every zone, so it needs none. */
function isCalendarDay(value) {
	return typeof value === "string" && CALENDAR_DAY.test(value);
}
function formatDateValue(value, formatting, withTime, options) {
	if (value === null || value === void 0) return "";
	const day = isCalendarDay(value);
	const date = day ? /* @__PURE__ */ new Date(`${value}T00:00:00Z`) : new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	const timeZone = day ? "UTC" : zoneFor(formatting, options) ?? "UTC";
	const showTime = withTime && !day;
	if (options.parts) return new Intl.DateTimeFormat(formatting.dateLocale, {
		...options.parts,
		...formatting.fixedDate !== null ? { hour12: formatting.fixedDate.hour12 } : {},
		timeZone
	}).format(date);
	if (formatting.fixedDate !== null) return formatFixed(date, timeZone, showTime, formatting.fixedDate);
	if (options.dateStyle) return new Intl.DateTimeFormat(formatting.dateLocale, {
		dateStyle: options.dateStyle,
		...showTime ? { timeStyle: "short" } : {},
		timeZone
	}).format(date);
	return new Intl.DateTimeFormat(formatting.dateLocale, {
		year: "numeric",
		month: "numeric",
		day: "numeric",
		...showTime ? {
			hour: "numeric",
			minute: "numeric"
		} : {},
		timeZone
	}).format(date);
}
var MONTHS = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec"
];
function formatFixed(date, timeZone, showTime, fixed) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		hourCycle: "h23"
	}).formatToParts(date);
	const part = (type) => Number(parts.find((p) => p.type === type)?.value ?? NaN);
	const [year, month, day, hour, minute] = [
		part("year"),
		part("month"),
		part("day"),
		part("hour"),
		part("minute")
	];
	const sep = fixed.separator;
	const text = {
		FRIENDLY: `${MONTHS[month - 1]} ${ordinal(day)}, ${year}`,
		"DD-MM-YYYY": [
			pad(day),
			pad(month),
			year
		].join(sep),
		"MM-DD-YYYY": [
			pad(month),
			pad(day),
			year
		].join(sep),
		"YYYY-MM-DD": [
			year,
			pad(month),
			pad(day)
		].join(sep)
	}[fixed.format];
	if (!showTime) return text;
	if (!fixed.hour12) return `${text} ${pad(hour)}:${pad(minute)}`;
	return `${text} ${pad(hour % 12 === 0 ? 12 : hour % 12)}:${pad(minute)} ${hour < 12 ? "AM" : "PM"}`;
}
function pad(value) {
	return String(value).padStart(2, "0");
}
function ordinal(day) {
	if (day % 100 >= 11 && day % 100 <= 13) return `${day}th`;
	return `${day}${[
		"th",
		"st",
		"nd",
		"rd"
	][day % 10] ?? "th"}`;
}
/** The first locale in an `Accept-Language` header that `Intl` supports, by weight. */
function firstSupportedLocale(header) {
	if (!header) return null;
	const ranked = header.split(",").map((entry, index) => {
		const [tag = "", ...params] = entry.trim().split(";");
		const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
		const weight = q === void 0 ? 1 : Number(q.slice(2));
		return {
			tag: tag.trim(),
			weight: Number.isNaN(weight) ? 0 : weight,
			index
		};
	}).filter((entry) => entry.tag !== "" && entry.tag !== "*" && entry.weight > 0).sort((a, b) => b.weight - a.weight || a.index - b.index);
	for (const { tag } of ranked) {
		const locale = supportedLocale(tag);
		if (locale !== null) return locale;
	}
	return null;
}
function supportedLocale(tag) {
	if (!tag) return null;
	try {
		return Intl.DateTimeFormat.supportedLocalesOf(tag)[0] ?? null;
	} catch {
		return null;
	}
}
/** The zone a value reads in: the one the call names, else the formatting's, else `null` while unknown. */
function zoneFor(formatting, options) {
	return checkedTimeZone(options.timeZone) ?? formatting.timeZone;
}
/** `validTimeZone` for a zone the app's code names. It warns, so a typo shows in the logs. */
function checkedTimeZone(zone) {
	if (zone === void 0) return null;
	const valid = validTimeZone(zone);
	if (valid === null) logger.warn(`Ignoring the unknown time zone "${zone}".`);
	return valid;
}
function validTimeZone(zone) {
	if (!zone) return null;
	try {
		return new Intl.DateTimeFormat("en-US", { timeZone: zone }).resolvedOptions().timeZone;
	} catch {
		return null;
	}
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/cache.js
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
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/pwa.js
var MANIFEST_PATH = "/manifest.webmanifest";
var ICON_PATH$1 = "/apple-touch-icon.png";
var INSTALL_PATH = "/_softr/pwa.json";
var TTL_MS$3 = 6e4;
var CACHE_CONTROL$1 = "public, max-age=60";
var pwaSchema = z.object({
	manifest: z.record(z.string(), z.unknown()),
	install: z.object({
		name: z.string(),
		iconUrl: z.string()
	}),
	startupImages: z.array(z.object({
		media: z.string(),
		href: z.string()
	})).default([])
});
pwaSchema.pick({ startupImages: true }).extend({ name: z.string() });
var cached$1;
/** The app's PWA, or `null` when it is not installable right now. */
function readPwa() {
	return readCached("the PWA settings", TTL_MS$3, () => cached$1, (entry) => cached$1 = entry, fetchPwa);
}
async function fetchPwa() {
	const { applicationId } = sessionConfig();
	const response = await fetch(`${softrApiUrl("SOFTR_PLATFORM_API_URL")}/v1/vibe/applications/${applicationId}/pwa`, { headers: { accept: "application/json" } });
	if (response.status === 404) return null;
	if (!response.ok) throw new Error(`The platform answered ${response.status}`);
	return pwaSchema.parse(await response.json());
}
/**
* Serves the app's web app manifest, its home screen icon, and what an install
* button needs to know, from the app's own origin. Every other request passes
* through untouched.
*
* Answers 404, never an error page, when the app is not installable: a browser
* silently drops a manifest it cannot parse, so a 500 there would be invisible.
*/
function pwaMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next, pathname }) => {
		if (pathname !== MANIFEST_PATH && pathname !== ICON_PATH$1 && pathname !== INSTALL_PATH) return next();
		const pwa = await readPwa();
		if (pwa === null) return new Response(null, { status: 404 });
		if (pathname === MANIFEST_PATH) return new Response(JSON.stringify(pwa.manifest), { headers: {
			"content-type": "application/manifest+json",
			"cache-control": CACHE_CONTROL$1
		} });
		if (pathname === INSTALL_PATH) return Response.json({
			...pwa.install,
			startupImages: pwa.startupImages
		}, { headers: { "cache-control": CACHE_CONTROL$1 } });
		try {
			const iconResponse = await fetch(pwa.install.iconUrl);
			if (!iconResponse.ok) return new Response(null, { status: 404 });
			return new Response(iconResponse.body, { headers: {
				"content-type": "image/png",
				"cache-control": CACHE_CONTROL$1
			} });
		} catch (error) {
			logger.warn("Could not fetch the PWA icon:", error);
			return new Response(null, { status: 404 });
		}
	});
}
function isInstallPromptEvent(event) {
	return "prompt" in event && typeof event.prompt === "function" && "userChoice" in event;
}
var offerListeners = /* @__PURE__ */ new Set();
function setOfferedPrompt(next) {
	for (const listener of offerListeners) listener();
}
if (typeof window !== "undefined") {
	window.addEventListener("beforeinstallprompt", (event) => {
		if (!isInstallPromptEvent(event)) return;
		setOfferedPrompt(event);
	});
	window.addEventListener("appinstalled", () => setOfferedPrompt(null));
}
pwaSchema.shape.install;
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/service-worker.js
var WORKER_PATH = "/_softr/sw.js";
/** Pages, scripts, styles and images. Its owner entry is what turns offline mode on. */
var OFFLINE_CACHE = "softr-offline-v1";
/** Answers to the app's data calls, kept apart so a long session of them never pushes out the pages. */
var OFFLINE_DATA_CACHE = "softr-offline-data-v1";
/** Whose copies the offline cache holds: the user id, or empty for a signed-out visitor. */
var OFFLINE_OWNER_KEY = "/_softr/offline-owner";
/** Between the worker and the page: whether the worker answers with saved copies. */
var OFFLINE_MESSAGE = "softr-offline";
/**
* Names the signed-in user on each answer from the app's server, or is empty
* for a signed-out visitor. The worker deletes copies kept for someone else.
*/
var OFFLINE_USER_HEADER = "x-softr-offline-user";
/** Marks a request `useOfflineMode()` saves itself, so the worker leaves it alone. */
var OFFLINE_SAVE_HEADER = "x-softr-offline-save";
/** Paths offline mode never keeps: the SDK's own routes and the canvas engine's. */
var OFFLINE_SKIPPED_PREFIXES = ["/_softr/", "/.softr/"];
/**
* Added after the platform's worker. Same-origin GET requests go to the
* network first, and the last good answer is kept on the device for when the
* network fails. Writes and live streams are never kept.
*
* It keeps nothing until `useOfflineMode()` writes the owner entry. An app that
* registers the worker only for push still has its requests pass through it.
*/
var OFFLINE_WORKER = `
// Offline mode, added by @softr/sdk.
const SOFTR_OFFLINE_CACHE = ${JSON.stringify(OFFLINE_CACHE)};
const SOFTR_OFFLINE_DATA_CACHE = ${JSON.stringify(OFFLINE_DATA_CACHE)};
const SOFTR_OFFLINE_OWNER_KEY = ${JSON.stringify(OFFLINE_OWNER_KEY)};
const SOFTR_OFFLINE_SAVE_HEADER = ${JSON.stringify(OFFLINE_SAVE_HEADER)};
const SOFTR_OFFLINE_SKIPPED = ${JSON.stringify(OFFLINE_SKIPPED_PREFIXES)};
const SOFTR_OFFLINE_MESSAGE = ${JSON.stringify(OFFLINE_MESSAGE)};
const SOFTR_OFFLINE_USER_HEADER = ${JSON.stringify(OFFLINE_USER_HEADER)};
// Unknown after the worker starts, so the first answer after a restart always reaches the page.
let softrShowingCopies;

function softrSetShowingCopies(showingCopies) {
  if (softrShowingCopies === showingCopies) return;
  softrShowingCopies = showingCopies;
  self.clients.matchAll({ type: 'window' }).then((pages) => {
    for (const page of pages) page.postMessage({ type: SOFTR_OFFLINE_MESSAGE, showingCopies });
  });
}

// Page loads start while the worker starts, so a stopped worker does not delay them.
self.addEventListener('activate', (event) => {
  if (self.registration.navigationPreload) event.waitUntil(self.registration.navigationPreload.enable());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === SOFTR_OFFLINE_MESSAGE && event.source) {
    // The browser is back online. The next request that fails says so again.
    if (event.data.online === true) softrShowingCopies = false;
    event.source.postMessage({ type: SOFTR_OFFLINE_MESSAGE, showingCopies: softrShowingCopies === true });
  }
});

function softrOfflineOwner() {
  return caches.match(SOFTR_OFFLINE_OWNER_KEY, { cacheName: SOFTR_OFFLINE_CACHE }).then((owner) => owner && owner.text());
}

async function softrKeepCopy(owner, cacheName, key, response) {
  // The copies were deleted, or now belong to someone else, while the request ran.
  if ((await softrOfflineOwner()) !== owner) return;
  const cache = await caches.open(cacheName);
  await cache.put(key, response);
  const keys = (await cache.keys()).filter((key) => new URL(key.url).pathname !== SOFTR_OFFLINE_OWNER_KEY);
  await Promise.all(keys.slice(0, Math.max(0, keys.length - 300)).map((key) => cache.delete(key)));
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (SOFTR_OFFLINE_SKIPPED.some((prefix) => url.pathname.startsWith(prefix))) return;
  if (request.headers.has(SOFTR_OFFLINE_SAVE_HEADER)) return;
  event.respondWith((async () => {
    const fromNetwork = () => (request.mode === 'navigate' && event.preloadResponse
      ? event.preloadResponse.then((preloaded) => preloaded || fetch(request))
      : fetch(request));
    const owner = await softrOfflineOwner();
    if (owner === undefined) return fromNetwork();
    // A data call from the app's code has no destination; a page or a file has one.
    const cacheName = request.destination === '' ? SOFTR_OFFLINE_DATA_CACHE : SOFTR_OFFLINE_CACHE;
    // One copy of a page per path, whatever the search, like the hook keeps. Offline,
    // a page opened with another search gets that copy, and its data may be missing.
    const key = request.mode === 'navigate' ? url.origin + url.pathname : request;
    try {
      const response = await fromNetwork();
      softrSetShowingCopies(false);
      const user = response.headers.get(SOFTR_OFFLINE_USER_HEADER);
      if (user !== null && user !== owner) {
        // Someone else is signed in. Delete the copies even when the page no longer runs the hook.
        event.waitUntil(Promise.all([caches.delete(SOFTR_OFFLINE_CACHE), caches.delete(SOFTR_OFFLINE_DATA_CACHE)]));
        return response;
      }
      const streamed = (response.headers.get('content-type') || '').startsWith('text/event-stream');
      if (response.status === 200 && response.type === 'basic' && !streamed) {
        event.waitUntil(softrKeepCopy(owner, cacheName, key, response.clone()).catch(() => {}));
      }
      return response;
    } catch (error) {
      const copy = await caches.match(key, { cacheName });
      if (copy) {
        softrSetShowingCopies(true);
        return copy;
      }
      throw error;
    }
  })());
});
`;
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/push.js
var SETTINGS_PATH$1 = "/_softr/push.json";
var SUBSCRIPTION_PATH = "/_softr/push";
var TTL_MS$2 = 6e4;
var promptSchema = z.object({
	title: z.string().nullable(),
	message: z.string().nullable(),
	enableButtonLabel: z.string().nullable(),
	skipDays: z.number().nullable()
});
var settingsSchema$1 = z.object({
	vapidPublicKey: z.string(),
	desktopEnabled: z.boolean(),
	mobileEnabled: z.boolean(),
	permissionPrompt: promptSchema.nullable()
});
var browserSubscriptionSchema = z.object({
	endpoint: z.string(),
	keys: z.object({
		p256dh: z.string(),
		auth: z.string()
	})
});
var cachedSettings$1;
var cachedWorker;
function platformPushUrl() {
	const { applicationId } = sessionConfig();
	return `${softrApiUrl("SOFTR_PLATFORM_API_URL")}/v1/vibe/applications/${applicationId}/push`;
}
function readSettings$1() {
	return readCached("push notifications from Softr", TTL_MS$2, () => cachedSettings$1, (entry) => cachedSettings$1 = entry, async () => {
		const response = await fetch(platformPushUrl(), { headers: { accept: "application/json" } });
		if (response.status === 404) return null;
		if (!response.ok) throw new Error(`The platform answered ${response.status}`);
		return settingsSchema$1.parse(await response.json());
	});
}
function readWorker() {
	return readCached("the push service worker from Softr", TTL_MS$2, () => cachedWorker, (entry) => cachedWorker = entry, async () => {
		const response = await fetch(`${softrApiUrl("SOFTR_PLATFORM_API_URL")}/pwa/sw.js`);
		if (!response.ok) throw new Error(`The platform answered ${response.status}`);
		return response.text();
	});
}
/**
* Serves push notifications from the app's own origin: the service worker,
* which also runs offline mode, the app's push settings, and saving or
* removing this browser's subscription for the signed-in visitor. Every other
* request passes through untouched.
*/
function pushMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next, pathname, request }) => {
		if (pathname === "/_softr/sw.js" && request.method === "GET") {
			const worker = await readWorker();
			if (worker === null) return new Response(null, {
				status: 503,
				headers: { "cache-control": "no-store" }
			});
			return new Response(worker + OFFLINE_WORKER, { headers: {
				"content-type": "text/javascript; charset=utf-8",
				"cache-control": "no-cache",
				"service-worker-allowed": "/"
			} });
		}
		if (pathname === SETTINGS_PATH$1 && request.method === "GET") {
			const settings = await readSettings$1();
			if (settings === null) return new Response(null, { status: 404 });
			return Response.json(settings, { headers: { "cache-control": "no-store" } });
		}
		if (pathname === SUBSCRIPTION_PATH && (request.method === "POST" || request.method === "DELETE")) {
			if (!request.headers.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 415 });
			const token = readSessionToken();
			if (token === null) return new Response(null, { status: 401 });
			const body = z.object({ subscription: browserSubscriptionSchema }).safeParse(await request.json().catch(() => null));
			if (!body.success) return new Response(null, { status: 400 });
			const response = await (request.method === "POST" ? fetch(platformPushUrl(), {
				method: "POST",
				headers: {
					"content-type": "application/json",
					authorization: `Bearer ${token}`
				},
				body: JSON.stringify({
					origin: new URL(request.url).origin,
					userAgent: request.headers.get("user-agent"),
					subscription: body.data.subscription
				})
			}) : fetch(`${platformPushUrl()}?${new URLSearchParams({ endpoint: body.data.subscription.endpoint })}`, {
				method: "DELETE",
				headers: { authorization: `Bearer ${token}` }
			})).catch(() => null);
			if (response === null) return new Response(null, { status: 502 });
			return new Response(null, { status: response.ok ? 204 : response.status });
		}
		return next();
	});
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/notifications.js
var SETTINGS_PATH = "/_softr/notifications.json";
var FEED_PATH = "/_softr/notifications";
var UNREAD_COUNT_PATH = "/_softr/notifications/unread-count";
var READ_ALL_PATH = "/_softr/notifications/read-all";
var MARK_PATH = /^\/_softr\/notifications\/([0-9a-f-]{36})\/(read|unread)$/;
var ICON_NAME = "[a-z0-9-]{1,64}";
var ICON_PATH = /* @__PURE__ */ new RegExp(`^/_softr/notifications/icons/(${ICON_NAME})\\.svg$`);
`${ICON_NAME}`;
var ICON_LIBRARY = "https://assets.softr-files.com/assets/blocks/softr-icons/v1.0.0/line";
var ICON_TTL_MS = 864e5;
var TTL_MS$1 = 6e4;
var settingsSchema = z.object({
	defaultIcon: z.string().nullable(),
	buttonLabel: z.string().nullable(),
	allTabName: z.string().nullable(),
	allTabEmptyMessage: z.string().nullable(),
	unreadTabName: z.string().nullable(),
	unreadTabEmptyMessage: z.string().nullable(),
	markAllAsReadLabel: z.string().nullable(),
	markAsReadLabel: z.string().nullable(),
	markAsUnreadLabel: z.string().nullable(),
	buttonIcon: z.string().nullable().default(null),
	markAsReadIcon: z.string().nullable().default(null),
	markAsUnreadIcon: z.string().nullable().default(null)
});
var notificationSchema = z.object({
	id: z.string(),
	title: z.string().nullable(),
	description: z.string().nullable(),
	link: z.string().nullable(),
	read: z.boolean(),
	createdAt: z.number().nullable()
});
z.object({
	items: z.array(notificationSchema),
	nextCursor: z.string().nullable(),
	hasMore: z.boolean(),
	unreadTotal: z.number()
});
z.object({ count: z.number() });
var cachedSettings;
function platformUrl(path) {
	return `${softrApiUrl("SOFTR_PLATFORM_API_URL")}${path}`;
}
function readSettings() {
	return readCached("in-app notifications from Softr", TTL_MS$1, () => cachedSettings, (entry) => cachedSettings = entry, async () => {
		const { applicationId } = sessionConfig();
		const response = await fetch(platformUrl(`/v1/vibe/applications/${applicationId}/in-app-notifications`), { headers: { accept: "application/json" } });
		if (response.status === 404) return null;
		if (!response.ok) throw new Error(`The platform answered ${response.status}`);
		return settingsSchema.parse(await response.json());
	});
}
var cachedIcons = /* @__PURE__ */ new Map();
/** An icon of Softr's icon library, the one Studio's icon picker offers, or null when it has none by that name. */
function readIcon(name) {
	return readCached(`the ${name} icon`, ICON_TTL_MS, () => cachedIcons.get(name), (entry) => entry === void 0 ? cachedIcons.delete(name) : cachedIcons.set(name, entry), async () => {
		const response = await fetch(`${ICON_LIBRARY}/${name}.svg`);
		if (response.status === 404 || response.status === 403) return null;
		if (!response.ok) throw new Error(`The icon library answered ${response.status}`);
		if (!response.headers.get("content-type")?.startsWith("image/svg+xml")) return null;
		return response.text();
	});
}
function splitSettings(settings) {
	const { defaultIcon, buttonIcon, markAsReadIcon, markAsUnreadIcon, ...texts } = settings;
	return {
		defaultIcon,
		iconNames: {
			button: buttonIcon,
			markAsRead: markAsReadIcon,
			markAsUnread: markAsUnreadIcon
		},
		texts
	};
}
/** The platform request a visitor's inbox request stands for, or null when the path is not the inbox's. */
function platformRequestFor(pathname, method, search) {
	if (method === "GET" && pathname === FEED_PATH) {
		const forwarded = new URLSearchParams();
		for (const name of [
			"cursor",
			"unreadOnly",
			"limit"
		]) {
			const value = search.get(name);
			if (value !== null) forwarded.set(name, value);
		}
		return {
			path: `/v1/notifications?${forwarded}`,
			method
		};
	}
	if (method === "GET" && pathname === UNREAD_COUNT_PATH) return {
		path: "/v1/notifications/unread-count",
		method
	};
	if (method === "POST" && pathname === READ_ALL_PATH) return {
		path: "/v1/notifications/read-all",
		method
	};
	const mark = method === "POST" ? MARK_PATH.exec(pathname) : null;
	if (mark !== null) return {
		path: `/v1/notifications/${mark[1]}/${mark[2]}`,
		method
	};
	return null;
}
/**
* Serves the in-app notification inbox from the app's own origin: the app's
* inbox settings, and the signed-in visitor's notifications, unread count and
* read state. Every other request passes through untouched.
*/
function notificationsMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next, pathname, request }) => {
		if (pathname === SETTINGS_PATH && request.method === "GET") {
			const settings = await readSettings();
			if (settings === null) return new Response(null, { status: 404 });
			return Response.json(settings, { headers: { "cache-control": "no-store" } });
		}
		const icon = request.method === "GET" ? ICON_PATH.exec(pathname) : null;
		if (icon !== null) {
			const settings = await readSettings();
			const svg = (settings === null ? [] : Object.values(splitSettings(settings).iconNames)).includes(icon[1]) ? await readIcon(icon[1]) : null;
			if (svg === null) return new Response(null, { status: 404 });
			return new Response(svg, { headers: {
				"content-type": "image/svg+xml",
				"cache-control": "public, max-age=86400"
			} });
		}
		const url = new URL(request.url);
		const forward = platformRequestFor(pathname, request.method, url.searchParams);
		if (forward === null) return next();
		if (forward.method === "POST" && !request.headers.get("content-type")?.startsWith("application/json")) return new Response(null, { status: 415 });
		const token = readSessionToken();
		if (token === null) return new Response(null, { status: 401 });
		const response = await fetch(platformUrl(forward.path), {
			method: forward.method,
			headers: {
				accept: "application/json",
				authorization: `Bearer ${token}`
			}
		}).catch(() => null);
		if (response === null) return new Response(null, { status: 502 });
		if (!response.ok || response.status === 204) return new Response(null, { status: response.ok ? 204 : response.status });
		return new Response(await response.text(), { headers: {
			"content-type": "application/json",
			"cache-control": "no-store"
		} });
	});
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/locale-settings.js
var LOCALE_SETTINGS = "locale_settings";
var LOCALE_SETTINGS_TTL_SECONDS = 300;
/**
* The app's locale settings, or `null` when they cannot be read. Never
* rejects: a failure formats with the visitor's locale and is not remembered,
* so the next request tries again.
*/
async function readLocaleSettings() {
	const cached = parseLocaleSettings(readRequestCookies()[LOCALE_SETTINGS]);
	if (cached !== null) return cached;
	try {
		const settings = await fetchLocaleSettings();
		writeCookies([serializeCookie(LOCALE_SETTINGS, JSON.stringify(settings), {
			maxAge: LOCALE_SETTINGS_TTL_SECONDS,
			secure: getRequestProtocol() === "https"
		})]);
		return settings;
	} catch (error) {
		logger.warn("Could not read the locale settings:", error);
		return null;
	}
}
/** The settings in `cookie`, or `null` for anything else. The cookie is visitor input. */
function parseLocaleSettings(cookie) {
	if (cookie === void 0) return null;
	try {
		return localeSettingsSchema.safeParse(JSON.parse(cookie)).data ?? null;
	} catch {
		return null;
	}
}
async function fetchLocaleSettings() {
	const { applicationId } = sessionConfig();
	const response = await fetch(`${softrApiUrl("SOFTR_PLATFORM_API_URL")}/v1/vibe/applications/${applicationId}/locale-settings`, { headers: { accept: "application/json" } });
	if (!response.ok) throw new Error(`The platform answered ${response.status}`);
	return localeSettingsSchema.parse(await response.json());
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/boot-error.js
/**
* Catches errors thrown before the router renders, in request middleware or SSR
* setup, where a route's `errorComponent` cannot reach. Without it the browser
* gets a bare JSON 500 and the real message only reaches the terminal.
*
* Compose it as a dependency of the outermost request middleware, so that it
* wraps everything registered after it.
*/
function bootErrorMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next, handlerType }) => {
		try {
			return await next();
		} catch (error) {
			if (handlerType === "serverFn" || error instanceof Response || isRedirect(error) || isNotFound(error)) throw error;
			console.error("[@softr/sdk] boot error:", error);
			return new Response(errorPage(error), {
				status: 500,
				headers: { "content-type": "text/html; charset=utf-8" }
			});
		}
	});
}
function errorPage(error) {
	return page("Something went wrong", "This page couldn’t be shown. Try again in a moment, and if it keeps happening, reach out to the owner of this app.", { note: "If you are the owner, you can check what happened in Studio." });
}
function page(title, description, { note = "", detail = "", actions = "", panel = "", autoRetry = false } = {}) {
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml$1(title)}</title>
    <style>
      /* Mirrors the shadcn tokens the templates ship. Theme follows the OS
         here, because a stored choice needs the app to be running. */
      :root {
        color-scheme: light dark;
        --background: oklch(1 0 0);
        --foreground: oklch(0.145 0 0);
        --card: oklch(1 0 0);
        --muted: oklch(0.97 0 0);
        --muted-foreground: oklch(0.556 0 0);
        --border: oklch(0.922 0 0);
        --input: oklch(0.922 0 0);
        --input-fill: oklch(1 0 0);
        --input-fill-hover: oklch(0.97 0 0);
        --primary: oklch(0.205 0 0);
        --primary-foreground: oklch(0.985 0 0);
        --destructive: oklch(0.577 0.245 27.325);
        --radius: 0.625rem;
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --background: oklch(0.145 0 0);
          --foreground: oklch(0.985 0 0);
          --card: oklch(0.205 0 0);
          --muted: oklch(0.269 0 0);
          --muted-foreground: oklch(0.708 0 0);
          --border: oklch(1 0 0 / 10%);
          --input: oklch(1 0 0 / 15%);
          --input-fill: oklch(1 0 0 / 4.5%);
          --input-fill-hover: oklch(1 0 0 / 7.5%);
          --primary: oklch(0.922 0 0);
          --primary-foreground: oklch(0.205 0 0);
          --destructive: oklch(0.704 0.191 22.216);
        }
      }
      * { box-sizing: border-box }
      body {
        margin: 0;
        min-height: 100dvh;
        display: grid;
        place-items: center;
        /* Without an explicit minmax the column sizes to main's max-width and
           overflows narrow viewports. */
        grid-template-columns: minmax(0, 1fr);
        padding: 1.5rem;
        background: var(--background);
        color: var(--foreground);
        font: 0.875rem/1.5 Inter, ui-sans-serif, system-ui, sans-serif;
        overflow-wrap: anywhere;
      }
      main {
        width: 100%;
        max-width: 36rem;
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
        padding: 1.5rem;
        border-radius: calc(var(--radius) + 4px);
        background: var(--card);
        box-shadow: 0 0 0 1px color-mix(in oklch, var(--foreground) 10%, transparent);
      }
      .alert {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: var(--radius);
        background: color-mix(in oklch, var(--destructive) 12%, transparent);
        color: var(--destructive);
      }
      .alert svg { width: 1.25rem; height: 1.25rem }
      h1 { margin: 0; font-size: 1rem; font-weight: 500; line-height: 1.375 }
      p { margin: 0.375rem 0 0; color: var(--muted-foreground) }
      p.note { margin-top: 0.75rem; opacity: 0.65 }
      pre {
        margin: 0;
        padding: 0.75rem;
        border-radius: var(--radius);
        background: var(--muted);
        font: 0.75rem/1.6 ui-monospace, SFMono-Regular, Menlo, monospace;
        max-height: 16rem;
        overflow: auto;
      }
      pre.message { font-size: 0.8125rem; white-space: pre-wrap }
      .actions { display: flex; flex-wrap: wrap; gap: 0.5rem }
      .actions button {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        height: 2rem;
        padding: 0 0.75rem;
        border-radius: var(--radius);
        font: inherit;
        font-weight: 500;
        cursor: pointer;
        user-select: none;
      }
      .actions button svg { width: 0.875rem; height: 0.875rem }
      #toggle {
        padding-left: 0.5rem;
        border: 1px solid var(--input);
        background: var(--input-fill);
        color: inherit;
      }
      #toggle:hover { background: var(--input-fill-hover) }
      .chevron { transition: transform 150ms }
      #toggle[aria-expanded='true'] .chevron { transform: rotate(90deg) }
      .stack { position: relative }
      .stack pre { padding-right: 2.75rem }
      #copy {
        position: absolute;
        top: 0.375rem;
        right: 0.375rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 1.75rem;
        height: 1.75rem;
        padding: 0;
        /* Opaque, so the stack trace underneath never shows through the icon. */
        border: 1px solid var(--input);
        border-radius: calc(var(--radius) - 2px);
        background: var(--card);
        color: var(--muted-foreground);
        cursor: pointer;
      }
      #copy:hover {
        background: color-mix(in oklch, var(--card), var(--foreground) 6%);
        color: var(--foreground);
      }
      #copy svg { width: 0.875rem; height: 0.875rem }
      #copy .check, #copy[data-copied] .copy { display: none }
      #copy[data-copied] .check { display: block }
      .retry {
        border: 1px solid transparent;
        background: var(--primary);
        color: var(--primary-foreground);
      }
      /* Mixed with the card rather than faded, so it stays opaque. */
      .retry:hover { background: color-mix(in oklch, var(--primary) 80%, var(--card)) }
    </style>
  </head>
  <body>
    <main${autoRetry ? " hidden" : ""}>
      <div class="alert">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
      </div>
      <div>
        <h1>${escapeHtml$1(title)}</h1>
        <p>${escapeHtml$1(description)}</p>
        ${note ? `<p class="note">${escapeHtml$1(note)}</p>` : ""}
      </div>
      ${detail}
      <div class="actions">
        <button type="button" class="retry" onclick="location.reload()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
          Try again
        </button>
        ${actions}
      </div>
      ${panel}
    </main>
    ${autoRetry ? RETRY_SCRIPT : ""}
  </body>
</html>`;
}
/**
* One reload, then the page reveals itself. The reload is what the reader would have done by hand,
* so a fault that clears is never seen; a fault that survives it shows the same page it always did.
* Session storage is what remembers the attempt, and a preview frame may refuse it — then there is
* no way to count, and the honest move is to show the error rather than risk reloading forever.
*/
var RETRY_SCRIPT = `<noscript><style>main[hidden] { display: flex !important }</style></noscript>
<script>
  (() => {
    const KEY = 'softr:boot-retry'
    const reveal = () => { document.querySelector('main').hidden = false }

    let store = null
    try { store = sessionStorage } catch { /* blocked in this frame */ }
    if (!store) return reveal()

    const now = Date.now()
    if (now - Number(store.getItem(KEY) ?? 0) < 15000) {
      store.removeItem(KEY)
      return reveal()
    }

    store.setItem(KEY, String(now))
    // A beat, so the reload lands after the dev server has finished rebuilding rather than during.
    setTimeout(() => location.reload(), 500)
  })()
<\/script>`;
function escapeHtml$1(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/favicon.js
var FAVICON_PATH = "/favicon.ico";
var DEFAULT_FAVICON_URL = "https://assets.softr-files.com/assets/images/favicon.ico";
var TTL_MS = 6e4;
var CACHE_CONTROL = "public, max-age=60";
var faviconSchema = z.object({ url: z.string() });
var cached;
/**
* The URL of the favicon set in Studio, or `null` when there is none. A
* failure also reads as `null`, so the app shows the default icon.
*/
function readStudioFaviconUrl() {
	return readCached("the favicon setting", TTL_MS, () => cached, (entry) => cached = entry, async () => {
		const { applicationId } = sessionConfig();
		const response = await fetch(`${softrApiUrl("SOFTR_PLATFORM_API_URL")}/v1/vibe/applications/${applicationId}/favicon`, { headers: { accept: "application/json" } });
		if (response.status === 404) return null;
		if (!response.ok) throw new Error(`The platform answered ${response.status}`);
		return faviconSchema.parse(await response.json()).url;
	});
}
/**
* Serves the app's favicon at `/favicon.ico`: the one the builder set in
* Studio, or the default Softr favicon when there is none. Every other request
* passes through untouched.
*
* Proxied, not redirected: some clients do not follow a redirect for an icon.
*
* Static files come before request middleware, both in the Vite dev server and
* on Cloudflare. So an app with its own `public/favicon.ico` keeps it, and this
* answers only when the app has none.
*/
function faviconMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next, pathname }) => {
		if (pathname !== FAVICON_PATH) return next();
		const iconUrl = await readStudioFaviconUrl() ?? DEFAULT_FAVICON_URL;
		try {
			const iconResponse = await fetch(iconUrl);
			if (!iconResponse.ok) return new Response(null, { status: 404 });
			const headers = new Headers({ "cache-control": CACHE_CONTROL });
			const contentType = iconResponse.headers.get("content-type");
			if (contentType !== null) headers.set("content-type", contentType);
			return new Response(iconResponse.body, { headers });
		} catch (error) {
			logger.warn("Could not fetch the favicon:", error);
			return new Response(null, { status: 404 });
		}
	});
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/embedding.js
/**
* Stops other sites from showing the published app in an iframe. The origins
* softr.json lists in `allowEmbedding` still can.
*
* Production only. The dev server runs in the preview pod, and Studio shows
* that preview in an iframe on another site.
*/
function embeddingMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next }) => {
		const result = await next();
		const policy = [
			"frame-ancestors",
			"'self'",
			...softrConfig().allowEmbedding ?? []
		].join(" ");
		try {
			result.response.headers.append("content-security-policy", policy);
			return result;
		} catch {
			const response = new Response(result.response.body, result.response);
			response.headers.append("content-security-policy", policy);
			return response;
		}
	});
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/app-identity.js
/**
* Tells support which Softr app answered, in an `x-softr-app-id` response
* header.
*/
function appIdentityMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next }) => {
		const result = await next();
		const applicationId = process.env.SOFTR_APPLICATION_ID;
		if (!applicationId) return result;
		try {
			result.response.headers.set("x-softr-app-id", applicationId);
			return result;
		} catch {
			const response = new Response(result.response.body, result.response);
			response.headers.set("x-softr-app-id", applicationId);
			return response;
		}
	});
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/template-demo-toolbar.js
/**
* The page of a template demo's preview toolbar: the bar on top, the app in a
* frame below. Its look follows the toolbar Studio's preview shows for an app
* being built. A plain page with its own script, because it is served by the
* app's server and never hydrated by the app.
*/
function renderTemplateDemoToolbarPage(options) {
	const config = JSON.stringify({
		viewerId: options.viewerId,
		usersPath: options.usersPath,
		switchPath: options.switchPath
	}).replaceAll("<", "\\u003c");
	const { useTemplateUrl } = options;
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Template preview</title>
<style>${TOOLBAR_CSS}</style>
</head>
<body>
<div class="page">
  <header class="bar">
    <div>${useTemplateUrl !== null && /^https?:\/\//i.test(useTemplateUrl) ? `<a class="use-template" href="${escapeHtml(useTemplateUrl)}" target="_top">Use template</a>` : ""}</div>
    <div class="devices" role="group" aria-label="Device">
      <button class="icon-button" data-width="100%" aria-label="Desktop" aria-pressed="true">${ICONS.desktop}</button>
      <button class="icon-button" data-width="768px" aria-label="Tablet" aria-pressed="false">${ICONS.tablet}</button>
      <button class="icon-button" data-width="393px" aria-label="Mobile" aria-pressed="false">${ICONS.mobile}</button>
    </div>
    <div class="end">
      <span class="problem" role="alert" hidden></span>
      <div class="picker">
        <span class="preview-label" aria-hidden="true">Preview as:</span>
        <button class="trigger" aria-controls="toolbar-menu" aria-expanded="false" aria-label="Preview as">
          <span class="avatar small" aria-hidden="true"></span>
          <span class="name">…</span>
          ${ICONS.chevron}
        </button>
        <div class="menu" id="toolbar-menu" hidden>
          <label class="search">${ICONS.search}<input placeholder="Search users or groups" aria-label="Search users or groups"></label>
          <ul class="list" aria-label="Users"></ul>
        </div>
      </div>
    </div>
  </header>
  <div class="stage">
    <iframe class="frame" src="${escapeHtml(options.appPath)}" title="App preview"></iframe>
  </div>
</div>
<script type="application/json" id="template-demo-toolbar">${config}<\/script>
<script>${TOOLBAR_SCRIPT}<\/script>
</body>
</html>`;
}
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("\"", "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
var svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
var ICONS = {
	desktop: svg("<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>"),
	tablet: svg("<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\"/><line x1=\"12\" x2=\"12.01\" y1=\"18\" y2=\"18\"/>"),
	mobile: svg("<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>"),
	chevron: svg("<path d=\"m6 9 6 6 6-6\"/>").replace("<svg", "<svg class=\"chevron\""),
	search: svg("<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>"),
	globe: svg("<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>"),
	check: svg("<path d=\"M20 6 9 17l-5-5\"/>").replace("<svg", "<svg class=\"check\"")
};
var TOOLBAR_CSS = `
:root {
  color-scheme: light dark;
  --tb-surface: light-dark(#ffffff, #18191b);
  --tb-field: light-dark(#f5f6f7, #232427);
  --tb-field-hover: light-dark(#e9eaed, #2e3135);
  --tb-text: light-dark(#111822, #edeef0);
  --tb-label: light-dark(#5a5d63, #b0b4ba);
  --tb-muted: light-dark(#5a5d63, #9a9fa6);
  --tb-faint: light-dark(#8f95a0, #777b84);
  --tb-icon: light-dark(#717479, #9a9fa6);
  --tb-border: light-dark(#e4e6ea, #363a3f);
  --tb-border-subtle: light-dark(#eceef1, #2e3135);
  --tb-stage: light-dark(#343a40, #0e0f10);
  --tb-shadow: light-dark(rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.5));
  --tb-avatar: light-dark(#e6eef9, #1f3352);
  --tb-avatar-text: light-dark(#2a5aa8, #a9c6f0);
  --tb-focus: light-dark(#386af5, #6b8ff8);
  --tb-danger: light-dark(#b42318, #f97066);
}
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; color: var(--tb-text); background: var(--tb-stage); font: 13px / 1.3 Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
button { cursor: pointer; font: inherit; }
button:disabled { cursor: default; }
button:focus-visible, a:focus-visible { outline: 2px solid var(--tb-focus); outline-offset: 1px; }
svg { width: 18px; height: 18px; }
.page { display: flex; flex-direction: column; height: 100vh; }
.bar { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; height: 48px; padding: 0 16px; background: var(--tb-surface); box-shadow: 0 3px 4px -2px var(--tb-shadow); }
.end { display: flex; justify-content: flex-end; align-items: center; gap: 8px; min-width: 0; }
.devices { display: inline-flex; gap: 2px; padding: 2px; background: var(--tb-field); border-radius: 8px; }
.icon-button { display: inline-flex; padding: 6px; color: var(--tb-icon); background: none; border: 1px solid transparent; border-radius: 7px; }
.icon-button:hover { color: var(--tb-text); }
.icon-button[aria-pressed="true"] { color: var(--tb-text); background: var(--tb-surface); border-color: var(--tb-border-subtle); box-shadow: 0 1px 2px -1px var(--tb-shadow); }
.use-template { display: inline-flex; align-items: center; min-height: 36px; padding: 0 13px; color: #ffffff; background: linear-gradient(180deg, #282f40 14%, #18202d 100%); border: 1px solid transparent; border-radius: 8px; box-shadow: 0 1px 1px 0 rgba(255, 255, 255, 0.15) inset, 0 0 1px 0 rgba(0, 0, 0, 0.24) inset, 0 1px 3px -1px rgba(0, 0, 0, 0.08); font-size: 14px; font-weight: 500; line-height: 20px; text-decoration: none; }
.use-template:hover { background: linear-gradient(0deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.08) 100%), linear-gradient(180deg, #282f40 14%, #18202d 100%); }
.preview-label { flex-shrink: 0; color: var(--tb-label); font-size: 12px; font-weight: 500; line-height: 16px; }
.picker { position: relative; display: flex; align-items: center; gap: 8px; min-width: 0; }
.trigger { display: inline-flex; align-items: center; gap: 8px; width: 240px; max-width: 100%; height: 32px; padding: 0 10px; color: var(--tb-text); background: var(--tb-field); border: 0; border-radius: 8px; }
.trigger:hover:enabled { background: var(--tb-field-hover); }
.chevron { width: 16px; margin-left: auto; color: var(--tb-label); }
.name, .email, .problem { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.problem { color: var(--tb-danger); font-size: 12px; }
.avatar { display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center; width: 32px; height: 32px; color: var(--tb-avatar-text); background: var(--tb-avatar); border-radius: 50%; font-size: 13px; font-weight: 600; overflow: hidden; }
.avatar.small { width: 20px; height: 20px; font-size: 9px; }
.avatar.anonymous { color: var(--tb-faint); background: var(--tb-field-hover); }
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.avatar svg { width: 60%; height: 60%; }
.menu { position: absolute; top: calc(100% + 4px); right: 0; z-index: 10; width: 300px; max-width: 94vw; padding: 8px; color: var(--tb-text); background: var(--tb-surface); border: 1px solid var(--tb-border); border-radius: 10px; box-shadow: 0 8px 24px var(--tb-shadow); }
.search { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; padding: 0 8px; color: var(--tb-faint); background: var(--tb-field); border-radius: 7px; }
.search:focus-within { outline: 1px solid var(--tb-focus); }
.search svg { width: 14px; }
.search input { flex: 1; padding: 7px 0; color: var(--tb-text); background: none; border: 0; outline: none; font: inherit; }
.list { max-height: min(320px, 55vh); margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.divider { height: 1px; margin: 4px 2px; background: var(--tb-border-subtle); }
.empty { padding: 8px; color: var(--tb-muted); }
.row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 6px 8px; color: var(--tb-text); background: none; border: 0; border-radius: 6px; text-align: left; }
.row:hover:enabled { background: var(--tb-field); }
.row[aria-current="true"] .name { font-weight: 600; }
.row > .check { width: 16px; flex-shrink: 0; color: var(--tb-muted); }
.row-text { display: flex; flex: 1; flex-direction: column; gap: 1px; min-width: 0; }
.email { color: var(--tb-muted); font-size: 12px; }
.groups { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
.groups span { padding: 1px 4px; color: light-dark(#383b3d, #d3d5d9); background: light-dark(#f0f0f4, #2e3135); border-radius: 3px; font-size: 12px; }
.stage { display: flex; flex: 1; justify-content: center; min-height: 0; }
.frame { max-width: 100%; height: 100%; width: 100%; background: #ffffff; border: 0; }
@media (max-width: 600px) {
  .bar { grid-template-columns: auto 1fr; }
  .devices, .preview-label { display: none; }
}
`;
var TOOLBAR_SCRIPT = `
(() => {
  const GLOBE_ICON = ${JSON.stringify(ICONS.globe)};
  const CHECK_ICON = ${JSON.stringify(ICONS.check)};
  const config = JSON.parse(document.getElementById("template-demo-toolbar").textContent);
  const frame = document.querySelector(".frame");
  const trigger = document.querySelector(".trigger");
  const menu = document.querySelector(".menu");
  const list = document.querySelector(".list");
  const search = document.querySelector(".search input");
  const problem = document.querySelector(".problem");
  const VISITOR = { id: null, name: "Visitor", groups: [], imageUrl: null };
  let users = null;
  let loading = false;
  let loadFailed = false;
  let viewerId = config.viewerId;
  // Each switch counts up, so a user list or viewer answer asked before it cannot undo it.
  let viewerVersion = 0;
  let switching = false;

  for (const button of document.querySelectorAll(".icon-button")) {
    button.addEventListener("click", () => {
      for (const other of document.querySelectorAll(".icon-button")) other.setAttribute("aria-pressed", String(other === button));
      frame.style.width = button.dataset.width;
    });
  }

  const showProblem = (message) => {
    problem.textContent = message || "";
    problem.hidden = !message;
  };

  const initial = (name) => name.trim().slice(0, 1).toUpperCase();

  const avatar = (viewer, small) => {
    const element = document.createElement("span");
    element.className = "avatar" + (small ? " small" : "") + (viewer.id === null ? " anonymous" : "");
    element.setAttribute("aria-hidden", "true");
    if (viewer.imageUrl && /^https:\\/\\//.test(viewer.imageUrl)) {
      const image = document.createElement("img");
      image.src = viewer.imageUrl;
      image.alt = "";
      element.append(image);
    } else if (viewer.id === null) {
      element.innerHTML = GLOBE_ICON;
    } else {
      element.textContent = initial(viewer.name);
    }
    return element;
  };

  const shownViewer = () => (viewerId === null ? VISITOR : (users || []).find((user) => user.id === viewerId) || null);

  const renderTrigger = () => {
    const viewer = shownViewer();
    trigger.querySelector(".avatar").replaceWith(avatar(viewer || VISITOR, true));
    trigger.querySelector(".name").textContent = viewer ? viewer.name : "…";
    trigger.setAttribute("aria-label", "Preview as " + (viewer ? viewer.name : ""));
  };

  const row = (viewer) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.className = "row";
    if (viewer.id === viewerId) button.setAttribute("aria-current", "true");
    button.disabled = switching;
    const text = document.createElement("span");
    text.className = "row-text";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = viewer.name;
    text.append(name);
    if (viewer.email && viewer.email !== viewer.name) {
      const email = document.createElement("span");
      email.className = "email";
      email.textContent = viewer.email;
      text.append(email);
    }
    if (viewer.groups.length > 0) {
      const groups = document.createElement("span");
      groups.className = "groups";
      groups.append(...viewer.groups.map((group) => Object.assign(document.createElement("span"), { textContent: group })));
      text.append(groups);
    }
    button.append(avatar(viewer, false), text);
    if (viewer.id === viewerId) button.insertAdjacentHTML("beforeend", CHECK_ICON);
    button.addEventListener("click", () => switchTo(viewer.id));
    item.append(button);
    return item;
  };

  const renderList = () => {
    const term = search.value.trim().toLowerCase();
    const matches = (users || []).filter((user) =>
      [user.name, user.email, ...user.groups].some((value) => value && value.toLowerCase().includes(term)));
    const divider = document.createElement("li");
    divider.className = "divider";
    divider.setAttribute("aria-hidden", "true");
    const rows = [row(VISITOR), divider];
    if (users === null) rows.push(Object.assign(document.createElement("li"), { className: "empty", textContent: loadFailed ? "Could not load the users." : "Loading users…" }));
    else if (matches.length === 0) rows.push(Object.assign(document.createElement("li"), { className: "empty", textContent: "No users found" }));
    else rows.push(...matches.map(row));
    list.replaceChildren(...rows);
  };

  const setOpen = (open) => {
    const focusWasInMenu = menu.contains(document.activeElement);
    menu.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) {
      search.value = "";
      if (users === null && !loading) void loadUsers();
      renderList();
      search.focus();
    } else if (focusWasInMenu) {
      trigger.focus();
    }
  };

  const loadUsers = async () => {
    loading = true;
    loadFailed = false;
    const version = viewerVersion;
    try {
      const response = await fetch(config.usersPath, { credentials: "same-origin" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        loadFailed = true;
        showProblem(body.error || "Could not load the users.");
        return;
      }
      users = body.users;
      if (version === viewerVersion) viewerId = body.viewerId;
      showProblem("");
      renderTrigger();
    } catch {
      loadFailed = true;
      showProblem("Could not load the users.");
    } finally {
      loading = false;
      renderList();
    }
  };

  const checkViewer = async () => {
    const version = viewerVersion;
    try {
      const response = await fetch(config.usersPath + "?viewer-only", { credentials: "same-origin" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        showProblem(body.error || "Could not load the users.");
        return;
      }
      if (version !== viewerVersion) return;
      viewerId = body.viewerId;
      renderTrigger();
    } catch {}
  };

  const switchTo = async (userId) => {
    if (switching || userId === viewerId) {
      setOpen(false);
      return;
    }
    switching = true;
    viewerVersion += 1;
    setOpen(false);
    trigger.disabled = true;
    showProblem("");
    try {
      const response = await fetch(config.switchPath, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        showProblem(body.error || "Could not switch the user. Try again.");
        return;
      }
      viewerId = body.viewerId;
      renderTrigger();
      frame.contentWindow.location.reload();
    } catch {
      showProblem("Could not switch the user. Try again.");
    } finally {
      switching = false;
      trigger.disabled = false;
      if (document.activeElement === document.body) trigger.focus();
    }
  };

  let shownPath = null;
  let viewerCheck = null;
  const showFramePage = () => {
    const page = frame.contentWindow.location;
    const path = page.pathname + page.search + page.hash;
    history.replaceState(history.state, "", path);
    if (path === shownPath) return;
    shownPath = path;
    clearTimeout(viewerCheck);
    viewerCheck = setTimeout(() => {
      if (users !== null && !switching) void checkViewer();
    }, 300);
  };
  frame.addEventListener("load", () => {
    try {
      shownPath = null;
      showFramePage();
      const frameHistory = frame.contentWindow.history;
      for (const name of ["pushState", "replaceState"]) {
        const original = frameHistory[name].bind(frameHistory);
        frameHistory[name] = (...args) => {
          original(...args);
          showFramePage();
        };
      }
      frame.contentWindow.addEventListener("popstate", showFramePage);
      // The app's clicks and keys stay in its frame, so the open menu listens there too.
      frame.contentWindow.addEventListener("pointerdown", () => setOpen(false));
      frame.contentWindow.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setOpen(false);
      });
    } catch {}
  });

  trigger.addEventListener("click", () => setOpen(menu.hidden));
  search.addEventListener("input", renderList);
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !event.target.closest(".picker")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  renderTrigger();
  void loadUsers();
})();
`;
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/template-demo.js
var SIGN_IN_PATH = "/_softr/template-demo/sign-in";
var TOOLBAR_PATH_PREFIX = "/_softr/";
var SHOW_TOOLBAR_PARAM = "show-toolbar";
var AUTO_USER_PARAM = "autoUser";
var USERS_PATH = "/_softr/template-demo/users";
var SWITCH_PATH = "/_softr/template-demo/switch";
var VIEWER_ONLY_PARAM = "viewer-only";
/** How long before the sample user's session ends a request renews it. */
var RENEW_BEFORE_SECONDS = 600;
/**
* The preview toolbar of a template's live demo. It switches between the
* demo's sample users and screen sizes, and links back to Studio to use the
* template.
*
* Studio opens it with a one-time grant. A `?show-toolbar=true` link opens it
* for anyone; add `&autoUser=true` to start as the demo user.
*
* Only a template demo answers. Other apps pass through.
*/
function templateDemoToolbarMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next, request, pathname }) => {
		if (!(process.env.SOFTR_TEMPLATE_DEMO === "true")) return await next();
		if (request.method === "GET" && request.headers.get("sec-fetch-dest") === "document" && (request.headers.get("accept") ?? "").includes("text/html") && !pathname.startsWith(TOOLBAR_PATH_PREFIX)) {
			const url = new URL(request.url);
			if (url.searchParams.get(SHOW_TOOLBAR_PARAM) === "true") return await openAnonymousToolbar(url);
			return await showToolbar(url) ?? await next();
		}
		switch (pathname) {
			case SIGN_IN_PATH:
				if (request.method !== "GET") return methodNotAllowed("GET");
				return await openToolbar(new URL(request.url));
			case USERS_PATH:
				if (request.method !== "GET") return methodNotAllowed("GET");
				return await listUsers(new URL(request.url));
			case SWITCH_PATH:
				if (request.method !== "POST") return methodNotAllowed("POST");
				return await switchUser(request);
			default: {
				const toolbar = readTemplateDemoToolbar();
				const token = readSessionToken();
				if (toolbar === null || token === null || !isEndingSoon(token)) return await next();
				const renewal = await renewSession(toolbar);
				const renewed = renewal === TOOLBAR_ENDED ? null : renewal.session;
				if (renewed === null) return await next();
				return await withSessionToken(renewed.jwt, () => next(), { user: renewed.user });
			}
		}
	});
}
async function openToolbar(url) {
	const returnPath = resolveReturnPath(url.searchParams.get("next"));
	const grant = url.searchParams.get("grant");
	if (!grant) return redirectTo(returnPath);
	const redemption = await platform().openTemplateDemoToolbar({ grant });
	if (!redemption.ok) {
		logger.warn(`Template demo toolbar did not open, ${redemption.status}: ${redemption.message}`);
		return redirectTo(returnPath);
	}
	const { toolbarSession, useTemplateUrl, signIn } = redemption.data;
	const viewerId = applySignIn(signIn);
	writeToolbar({
		toolbarSession,
		useTemplateUrl
	}, viewerId);
	return redirectTo(returnPath);
}
/**
* Opens a fresh toolbar even over one the browser has, as a classic template's
* link does. The page reloads without the toolbar params, so the address stays
* the app's.
*/
async function openAnonymousToolbar(url) {
	const appUrl = new URL(url);
	appUrl.searchParams.delete(SHOW_TOOLBAR_PARAM);
	appUrl.searchParams.delete(AUTO_USER_PARAM);
	const appPath = resolveReturnPath(appUrl.pathname + appUrl.search + appUrl.hash);
	const autoUser = url.searchParams.get(AUTO_USER_PARAM) === "true";
	const opened = await platform().openAnonymousTemplateDemoToolbar({ autoUser });
	if (!opened.ok) {
		logger.warn(`Template demo toolbar did not open, ${opened.status}: ${opened.message}`);
		return redirectTo(appPath);
	}
	const { toolbarSession, useTemplateUrl, signIn } = opened.data;
	const viewerId = applySignIn(signIn);
	writeToolbar({
		toolbarSession,
		useTemplateUrl
	}, viewerId);
	return redirectTo(appPath);
}
/**
* The toolbar over the page asked for, or `null` for a browser without a live
* toolbar. The app's session as a sample user ends sooner than the toolbar, so
* each toolbar page signs in again as the user it shows. A visitor who signed
* out in the app stays signed out, and the toolbar shows a visitor.
*/
async function showToolbar(url) {
	const toolbar = readTemplateDemoToolbar();
	if (toolbar === null) return null;
	const renewal = await renewSession(toolbar);
	if (renewal === TOOLBAR_ENDED) return null;
	const { viewerId } = renewal;
	const appPath = resolveReturnPath(url.pathname + url.search + url.hash);
	return new Response(renderTemplateDemoToolbarPage({
		appPath,
		useTemplateUrl: toolbar.useTemplateUrl,
		viewerId,
		usersPath: USERS_PATH,
		switchPath: SWITCH_PATH
	}), {
		status: 200,
		headers: {
			"content-type": "text/html; charset=utf-8",
			"cache-control": "no-store"
		}
	});
}
/**
* The sample users and whom the toolbar shows. With `viewer-only`, as the app's
* frame moves between pages, only whom it shows, which needs no platform call.
*/
async function listUsers(url) {
	const toolbar = readTemplateDemoToolbar();
	if (toolbar === null) return toolbarEnded();
	if (url.searchParams.has(VIEWER_ONLY_PARAM)) return json({ viewerId: readViewerId(toolbar) });
	const users = await platform().getTemplateDemoToolbarUsers({ toolbarSession: toolbar.toolbarSession });
	if (!users.ok) return toolbarFailure("list the users", users);
	return json({
		viewerId: readViewerId(toolbar),
		users: users.data.map((user) => ({
			id: user.id,
			name: user.name || user.email,
			email: user.email,
			groups: user.userGroups ?? [],
			imageUrl: user.imageUrl ?? null
		}))
	});
}
async function switchUser(request) {
	const { origin: appOrigin } = getRequestUrl({ xForwardedProto: true });
	if (request.headers.get("origin") !== appOrigin) return new Response(null, { status: 403 });
	const toolbar = readTemplateDemoToolbar();
	if (toolbar === null) return toolbarEnded();
	const switchBody = switchBodySchema.safeParse(await request.json().catch(() => null));
	if (!switchBody.success) return json({ error: "Could not switch the user. Try again." }, 400);
	const switched = await platform().switchTemplateDemoToolbarUser({
		toolbarSession: toolbar.toolbarSession,
		userId: switchBody.data.userId
	});
	if (!switched.ok) return toolbarFailure("switch the user", switched);
	const viewerId = applySignIn(switched.data);
	writeToolbar(toolbar, viewerId);
	return json({ viewerId });
}
var TOOLBAR_ENDED = Symbol("toolbar ended");
/**
* Renews the sample user's session, and answers whom the app shows now. Only a
* platform that says the toolbar ended ends it: a refused renewal keeps the
* session the browser has and tries again on the next page.
*/
async function renewSession(toolbar) {
	const viewerId = readViewerId(toolbar);
	if (viewerId === null) return {
		viewerId: null,
		session: null
	};
	const renewed = await platform().switchTemplateDemoToolbarUser({
		toolbarSession: toolbar.toolbarSession,
		userId: viewerId
	});
	if (renewed.ok) {
		const renewedViewerId = applySignIn(renewed.data);
		writeToolbar(toolbar, renewedViewerId);
		return {
			viewerId: renewedViewerId,
			session: renewed.data.session ?? null
		};
	}
	logger.warn(`Template demo toolbar could not renew the session, ${renewed.status}: ${renewed.message}`);
	if (renewed.status === 401) {
		clearTemplateDemoToolbar();
		return TOOLBAR_ENDED;
	}
	return {
		viewerId,
		session: null
	};
}
var tokenClaims = z.object({ exp: z.number() });
function isEndingSoon(token) {
	const payload = token.split(".")[1];
	if (payload === void 0) return false;
	try {
		const claims = tokenClaims.safeParse(JSON.parse(Buffer.from(payload, "base64url").toString()));
		if (!claims.success) return false;
		return claims.data.exp - Date.now() / 1e3 < RENEW_BEFORE_SECONDS;
	} catch {
		return false;
	}
}
function writeToolbar(toolbar, viewerId) {
	writeCookies([makeTemplateDemoToolbarCookie({
		toolbarSession: toolbar.toolbarSession,
		useTemplateUrl: toolbar.useTemplateUrl,
		viewerId
	})]);
}
/** Answers whom the app shows now: the sample user, or nobody. */
function applySignIn(signIn) {
	const { session } = signIn;
	if (signIn.signedOut || !session) {
		clearSession();
		return null;
	}
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	return session.user.id;
}
var switchBodySchema = z.object({ userId: z.string().nullable() });
/** Whom the app shows: nobody once the visitor signed out in the app. */
function readViewerId(toolbar) {
	return readSessionToken() === null ? null : toolbar.viewerId;
}
function toolbarFailure(action, result) {
	logger.warn(`Template demo toolbar could not ${action}, ${result.status}: ${result.message}`);
	if (result.status === 401) {
		clearTemplateDemoToolbar();
		return toolbarEnded();
	}
	return json({ error: `Could not ${action}. Try again.` }, 502);
}
function toolbarEnded() {
	return json({ error: "This preview has ended. Reload the page to keep using the app." }, 401);
}
function platform() {
	return makePlatform(sessionConfig().applicationId);
}
function json(body, status = 200) {
	return Response.json(body, {
		status,
		headers: { "cache-control": "no-store" }
	});
}
function redirectTo(location) {
	return new Response(null, {
		status: 303,
		headers: {
			location,
			"cache-control": "no-store"
		}
	});
}
function methodNotAllowed(allowed) {
	return new Response(null, {
		status: 405,
		headers: { allow: allowed }
	});
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/route/access-denied-status.js
/**
* Answers 403 for a page a guard refused by throwing, with the guard's mark.
* TanStack answers any thrown value with 500, which reads as a server error.
*/
function accessDeniedStatusMiddleware() {
	return createMiddleware({ type: "request" }).server(async ({ next }) => {
		const result = await next();
		const reason = getResponseHeader(ACCESS_DENIED_HEADER);
		if (result.response.status !== 500 || reason === void 0) return result;
		const headers = new Headers(result.response.headers);
		headers.set(ACCESS_DENIED_HEADER, reason);
		return new Response(result.response.body, {
			status: 403,
			headers
		});
	});
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/isomorphic.js
/**
* Resolves the Softr visitor, their permissions and the app's formatting for
* every request, so that `getSoftrContext` and the route guards have something
* to read.
*
* Register it once, as a global request middleware in the app's `src/start.ts`.
* It writes the session cookie, and in production a header that stops other
* sites from embedding the app.
*
* @example
* export const startInstance = createStart(() => ({
*   requestMiddleware: [softrAuthMiddleware()],
* }))
*/
function softrAuthMiddleware() {
	return createMiddleware({ type: "request" }).middleware([
		embeddingMiddleware(),
		appIdentityMiddleware(),
		bootErrorMiddleware(),
		pwaMiddleware(),
		pushMiddleware(),
		notificationsMiddleware(),
		faviconMiddleware(),
		ssoMiddleware(),
		templateDemoToolbarMiddleware(),
		accessDeniedStatusMiddleware()
	]).server(async ({ next }) => {
		async function getSession() {
			const token = readSessionToken();
			if (token === null) return { user: null };
			{
				const cached = readSessionData(token);
				if (cached !== null) return cached;
			}
			const result = await makePlatform(sessionConfig().applicationId).session(token);
			if (!result.ok) panic(result.message);
			const session = result.data;
			if (session.user === null) {
				clearSession();
				return session;
			}
			writeCookies([makeSessionDataCookie(session, token)]);
			return session;
		}
		const [{ user }, settings$1] = await Promise.all([getSession(), readLocaleSettings()]);
		setResponseHeader(OFFLINE_USER_HEADER, user?.id ?? "");
		const formatting = resolveFormatting(settings$1, getRequestHeader("accept-language") ?? null, readUserTimezone());
		const { origin } = getRequestUrl({ xForwardedProto: true });
		return next({ context: {
			user,
			permissions: { datasources: {} },
			formatting,
			origin,
			templateDemo: process.env.SOFTR_TEMPLATE_DEMO === "true"
		} });
	});
}
/**
* Resolves the route context of the root route: the visitor and what they may
* do. It requires {@link softrAuthMiddleware} to be registered.
*
* @example
* export const Route = createRootRouteWithContext<SoftrContext>()({
*   beforeLoad: async () => await getSoftrContext(),
* })
*/
var getSoftrContext = createServerFn({ method: "GET" }).handler(createSsrRpc("ac0c9c4561e967a5df9190feeafd9de1970291152e274a8067ea736cd2ef20ea"));
/**
* The context to hand `createRouter`, before any request has resolved one.
*
* @example
* createRouter({ routeTree, context: initialSoftrContext() })
*
* @example
* createRouter({ routeTree, context: { ...initialSoftrContext(), something: "else" } })
*/
function initialSoftrContext() {
	return {
		user: null,
		permissions: { datasources: {} },
		formatting: defaultFormatting(),
		templateDemo: false
	};
}
/**
* Resolves the current user, returning `null` for anonymous visitors.
*
* @example
* function Greeting() {
*   const user = useCurrentUser()
*   return <p>{user ? `Hello, ${user.fullName}` : "Please sign in"}</p>
* }
*/
function useCurrentUser() {
	return useRouteContext({
		from: rootRouteId,
		select: (context) => context.user
	});
}
/**
* Loads the app's {@link AuthOptions}. Call it from the auth layout's loader
* and hand the result to {@link AuthSettingsProvider}.
*
* @example
* export const Route = createFileRoute("/_auth")({
*   loader: () => getAuthSettings(),
*   staleTime: 60_000,
* })
*/
var getAuthSettings = createServerFn({ method: "GET" }).handler(createSsrRpc("0c6997916b8f99423f69d61fbb3eeecf239b36d7482c4e35e531b2e483a0e4ad"));
var AuthSettingsContext = createContext(null);
/**
* Makes the auth options readable with {@link useAuthSettings} anywhere below.
*
* @example
* function AuthLayout() {
*   const authSettings = Route.useLoaderData()
*   return (
*     <AuthSettingsProvider value={authSettings}>
*       <Outlet />
*     </AuthSettingsProvider>
*   )
* }
*/
function AuthSettingsProvider({ value, children }) {
	return /* @__PURE__ */ jsx(AuthSettingsContext.Provider, {
		value,
		children
	});
}
/**
* Which ways in this app offers. Requires an {@link AuthSettingsProvider}
* above it.
*
* @example
* const options = useAuthSettings()
* return options.password && <PasswordForm />
*/
function useAuthSettings() {
	return requireDefined(useContext(AuthSettingsContext), "useAuthSettings needs an AuthSettingsProvider above it.");
}
z.object({
	client_id: z.string().min(1),
	redirect_uri: z.string().url(),
	response_type: z.literal("code"),
	code_challenge: z.string().min(1),
	code_challenge_method: z.literal("S256"),
	state: z.string().optional(),
	scope: z.string().optional(),
	resource: z.string().optional()
});
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/fields/format.js
var registry = {};
/**
* Makes the app's fields known to `fieldShape` and `formatValue`. The generated `src/softr-fields.ts`
* calls it once as a side effect of being imported; the root route imports that file.
*/
function registerSoftrFields(fields) {
	registry = {
		...registry,
		...fields
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/idle-clock.js
var KEY_LAST_ACTIVITY = "softr.idle.v1.lastActivity";
var KEY_SIGNED_OUT = "softr.idle.v1.signedOutAt";
/** Shared clock writes at most this often, so a mousemove is not a storage write in every tab. */
var WRITE_EVERY_MS = 5e3;
/**
* Activity events, listened for on the document in the capture phase. `scroll`
* does not bubble, and capture still sees events a handler stops.
*/
var ACTIVITY_EVENTS = [
	"pointerdown",
	"pointermove",
	"mousedown",
	"mousemove",
	"wheel",
	"keydown",
	"touchstart",
	"touchmove",
	"scroll",
	"click",
	"input",
	"focusin",
	"submit"
];
/**
* Starts the idle clock and returns what stops it.
*
* Idle time is checked against the wall clock on a tick, not with one long
* timeout. Browsers delay timers in background tabs, and a laptop that wakes
* from sleep resumes a pending timeout with its full delay left.
*
* `signOut` clears this browser's session. It is the `endIdleSession` server
* function, passed in so a test can run the clock without a server.
*
* `sessionStartedAt` is when the visitor signed in. Activity saved in this
* browser before that belongs to an earlier session and is ignored, so a
* fresh sign-in is never signed straight out. `null` when it is not known.
*/
function startIdleClock(idleMs, signOut, sessionStartedAt) {
	const tickMs = Math.min(15e3, Math.max(2e3, Math.floor(idleMs / 30)));
	const graceCapMs = idleMs;
	let localLast = Date.now();
	let lastWrite = 0;
	let graceUsed = 0;
	let ending = false;
	let expired = false;
	let finished = false;
	const listeners = new AbortController();
	function mark(now) {
		if (now > localLast) localLast = now;
		if (now - lastWrite >= WRITE_EVERY_MS) {
			lastWrite = now;
			writeStorage(KEY_LAST_ACTIVITY, String(now));
		}
	}
	function onActivity() {
		if (expired) return;
		if (Date.now() - localLast >= idleMs) {
			tick();
			if (finished || expired) return;
		}
		graceUsed = 0;
		mark(Date.now());
	}
	function stop() {
		finished = true;
		clearInterval(ticker);
		listeners.abort();
	}
	function leave() {
		if (finished) return;
		stop();
		window.location.replace("/");
	}
	async function endSession() {
		if (ending) return;
		ending = true;
		try {
			await signOut();
		} catch {
			ending = false;
			return;
		}
		writeStorage(KEY_SIGNED_OUT, String(Date.now()));
		removeStorage(KEY_LAST_ACTIVITY);
		leave();
	}
	function tick() {
		if (finished) return;
		if (readStorage(KEY_SIGNED_OUT)) {
			leave();
			return;
		}
		if (!expired) {
			const now = Date.now();
			const shared = Number(readStorage(KEY_LAST_ACTIVITY));
			const last = Number.isFinite(shared) && shared > localLast ? shared : localLast;
			if (now - last < idleMs) return;
			const active = document.activeElement;
			if (active !== null && active.tagName === "IFRAME" && document.hasFocus() && graceUsed < graceCapMs && now - last < idleMs + graceCapMs) {
				graceUsed += now - last;
				mark(now);
				return;
			}
			expired = true;
		}
		endSession();
	}
	removeStorage(KEY_SIGNED_OUT);
	const saved = Number(readStorage(KEY_LAST_ACTIVITY));
	if (sessionStartedAt !== null && Number.isFinite(saved) && saved >= sessionStartedAt && Date.now() - saved >= idleMs) expired = true;
	else mark(Date.now());
	const ticker = setInterval(tick, tickMs);
	const { signal } = listeners;
	for (const event of ACTIVITY_EVENTS) document.addEventListener(event, onActivity, {
		capture: true,
		passive: true,
		signal
	});
	window.addEventListener("focus", onActivity, {
		capture: true,
		signal
	});
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState !== "visible") return;
		tick();
		if (!finished && !expired) onActivity();
	}, { signal });
	window.addEventListener("storage", (event) => {
		if (event.key === KEY_SIGNED_OUT && event.newValue) {
			leave();
			return;
		}
		if (event.key === KEY_LAST_ACTIVITY && event.newValue) {
			const shared = Number(event.newValue);
			if (Number.isFinite(shared) && shared > localLast) localLast = shared;
		}
	}, { signal });
	if (expired) endSession();
	return stop;
}
function readStorage(key) {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
}
function writeStorage(key, value) {
	try {
		window.localStorage.setItem(key, value);
	} catch {}
}
function removeStorage(key) {
	try {
		window.localStorage.removeItem(key);
	} catch {}
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/idle-timeout.js
/**
* The "End session if idle" setting from Studio, with when this session began.
* `null` when it does not apply: nobody is signed in, it is set to never, or
* this is not a production build. Preview runs on a dev server and is the
* owner's own session.
*/
var readIdleTimeout = createServerFn({ method: "GET" }).handler(createSsrRpc("4c6d7d3ddc3959e2c9ff1b9a01488432624c24a30cd9c05712f43740e7ed54f6"));
/** The platform signs its token with the sign-in time, in seconds. */
/**
* Signs this browser out and nothing else. Unlike `auth.signOut()`, the user's
* other devices stay signed in.
*/
var endIdleSession = createServerFn({ method: "POST" }).handler(createSsrRpc("dc5178b6a27ccec5091815db13eb6478b5c3e04de1910701a0f83588ee05e6b5"));
/**
* Signs the visitor out of this browser after the idle time set in Studio's
* "End session if idle", and sends them to `/`. Activity in any tab of the app
* keeps the session alive. Does nothing for anonymous visitors.
*/
function useIdleSignOut() {
	const signedIn = useCurrentUser() !== null;
	useEffect(() => {
		if (!signedIn) return;
		let stop = null;
		let retry;
		let unmounted = false;
		function read() {
			readIdleTimeout().then((timeout) => {
				if (unmounted || timeout === null) return;
				stop = startIdleClock(timeout.idleMs, endIdleSession, timeout.sessionStartedAt);
			}, () => {
				if (!unmounted) retry = setTimeout(read, READ_RETRY_MS);
			});
		}
		read();
		return () => {
			unmounted = true;
			clearTimeout(retry);
			stop?.();
		};
	}, [signedIn]);
}
var READ_RETRY_MS = 6e4;
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/timezone.js
function useTimezoneCookie() {
	useEffect(() => {
		document.cookie = `user-timezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}; path=/`;
	}, []);
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/provider.js
/**
* Wires the app into the Softr runtime, so it reacts to the platform and its settings without extra code.
*
* Wrap the app with it once, in the root route's document component.
*
* @example
* <body>
*   <SoftrProvider>{children}</SoftrProvider>
*   <Scripts />
* </body>
*/
function SoftrProvider({ children }) {
	useTimezoneCookie();
	useIdleSignOut();
	return children;
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/offline.js
var PAGE_MAX_AGE_MS = 18e5;
/**
* Lets the published app open without internet and show the pages and data
* the visitor loaded, read only. Saves made offline fail as usual.
*
* Call it once, in the root route's `RootDocument`. The saved copies are
* deleted when another visitor signs in on this browser, or when the visitor
* signs out. In the Studio preview it only reports `online`.
*
* @example
* function OfflineBanner() {
*   const { online } = useOfflineMode()
*   if (online) return null
*   return <div role="status">You're offline. Showing the last saved data.</div>
* }
*/
function useOfflineMode(options = {}) {
	const enabled = options.enabled ?? true;
	const userId = useCurrentUser()?.id ?? null;
	const pathname = useLocation({ select: (location$1) => location$1.pathname });
	const connected = useSyncExternalStore(subscribeToConnection, () => navigator.onLine, () => true);
	const [showingCopies, setShowingCopies] = useState(false);
	useEffect(() => {
		if (!("serviceWorker" in navigator)) return;
		const onMessage = (event) => {
			const data = event.data;
			if (typeof data !== "object" || data === null || !("type" in data) || data.type !== "softr-offline") return;
			setShowingCopies("showingCopies" in data && data.showingCopies === true);
		};
		const onOnline = () => {
			setShowingCopies(false);
			navigator.serviceWorker.controller?.postMessage({
				type: OFFLINE_MESSAGE,
				online: true
			});
		};
		navigator.serviceWorker.addEventListener("message", onMessage);
		window.addEventListener("online", onOnline);
		navigator.serviceWorker.controller?.postMessage({ type: OFFLINE_MESSAGE });
		return () => {
			navigator.serviceWorker.removeEventListener("message", onMessage);
			window.removeEventListener("online", onOnline);
		};
	}, []);
	useEffect(() => {
		if (!("serviceWorker" in navigator) || !("caches" in window)) return;
		if (!enabled) {
			deleteCopies().catch(() => {});
			return;
		}
		if (!connected || showingCopies) return;
		(async () => {
			const owner = userId ?? "";
			const stored = await (await caches.open(OFFLINE_CACHE)).match(OFFLINE_OWNER_KEY);
			if (stored === void 0 || await stored.text() !== owner) {
				await deleteCopies();
				await (await caches.open(OFFLINE_CACHE)).put(OFFLINE_OWNER_KEY, new Response(owner));
			}
			await navigator.serviceWorker.register(WORKER_PATH, { scope: "/" });
			const cache = await caches.open(OFFLINE_CACHE);
			const save = (url) => cache.add(new Request(url, { headers: { [OFFLINE_SAVE_HEADER]: "1" } }));
			const page = await cache.match(pathname);
			const savedAt = Date.parse(page?.headers.get("date") ?? "");
			if (!(Date.now() - savedAt < PAGE_MAX_AGE_MS)) await save(pathname).catch(() => {});
			const files = [];
			for (const entry of performance.getEntriesByType("resource")) {
				if (!(entry instanceof PerformanceResourceTiming)) continue;
				if (entry.initiatorType === "fetch" || entry.initiatorType === "xmlhttprequest") continue;
				const url = new URL(entry.name);
				if (url.origin !== location.origin) continue;
				if (OFFLINE_SKIPPED_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) continue;
				files.push(url.href);
			}
			await Promise.all(files.map(async (url) => {
				if (await cache.match(url) === void 0) await save(url).catch(() => {});
			}));
		})().catch((error) => console.warn("[@softr/sdk] Offline mode could not save this page:", error));
	}, [
		enabled,
		userId,
		pathname,
		connected,
		showingCopies
	]);
	return { online: connected && !showingCopies };
}
async function deleteCopies() {
	await Promise.all([caches.delete(OFFLINE_CACHE), caches.delete(OFFLINE_DATA_CACHE)]);
}
function subscribeToConnection(onChange) {
	window.addEventListener("online", onChange);
	window.addEventListener("offline", onChange);
	return () => {
		window.removeEventListener("online", onChange);
		window.removeEventListener("offline", onChange);
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/default-error-overlay.js
function DefaultErrorOverlay({ error, reset }) {
	return /* @__PURE__ */ jsx("div", {
		style: s.overlay,
		"data-softr-error-overlay": "error",
		children: /* @__PURE__ */ jsxs("div", {
			style: s.card,
			children: [
				/* @__PURE__ */ jsx(AlertIcon, {}),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					style: s.heading,
					children: "Something went wrong"
				}), /* @__PURE__ */ jsx("p", {
					style: s.body,
					children: "This page couldn't be shown. Try again in a moment."
				})] }),
				/* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(RetryButton, { onClick: reset }) })
			]
		})
	});
}
function AlertIcon() {
	return /* @__PURE__ */ jsx("div", {
		style: s.alert,
		children: /* @__PURE__ */ jsxs("svg", {
			style: icon.md,
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			children: [
				/* @__PURE__ */ jsx("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }),
				/* @__PURE__ */ jsx("path", { d: "M12 9v4" }),
				/* @__PURE__ */ jsx("path", { d: "M12 17h.01" })
			]
		})
	});
}
function RetryButton({ onClick }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		style: s.retry,
		onClick,
		children: [/* @__PURE__ */ jsxs("svg", {
			style: icon.sm,
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			children: [
				/* @__PURE__ */ jsx("path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }),
				/* @__PURE__ */ jsx("path", { d: "M21 3v5h-5" }),
				/* @__PURE__ */ jsx("path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }),
				/* @__PURE__ */ jsx("path", { d: "M8 16H3v5" })
			]
		}), "Try again"]
	});
}
var icon = {
	sm: {
		width: "0.875rem",
		height: "0.875rem"
	},
	md: {
		width: "1.25rem",
		height: "1.25rem"
	}
};
var s = {
	overlay: {
		minHeight: "100vh",
		display: "grid",
		placeItems: "center",
		gridTemplateColumns: "minmax(0, 1fr)",
		padding: "1.5rem"
	},
	card: {
		width: "100%",
		maxWidth: "36rem",
		display: "flex",
		flexDirection: "column",
		gap: "1.25rem",
		padding: "1.5rem",
		borderRadius: "calc(var(--radius, 0.625rem) + 4px)",
		background: "var(--card, oklch(1 0 0))",
		boxShadow: "0 0 0 1px color-mix(in oklch, var(--foreground, oklch(0.145 0 0)) 10%, transparent)"
	},
	alert: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: "2.5rem",
		height: "2.5rem",
		borderRadius: "var(--radius, 0.625rem)",
		background: "color-mix(in oklch, var(--destructive, oklch(0.577 0.245 27.325)) 12%, transparent)",
		color: "var(--destructive, oklch(0.577 0.245 27.325))",
		flexShrink: 0
	},
	pending: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: "2.5rem",
		height: "2.5rem",
		borderRadius: "var(--radius, 0.625rem)",
		background: "var(--muted, oklch(0.97 0 0))",
		color: "var(--muted-foreground, oklch(0.556 0 0))",
		flexShrink: 0
	},
	heading: {
		margin: 0,
		fontSize: "1rem",
		fontWeight: 500,
		lineHeight: 1.375
	},
	body: {
		margin: "0.375rem 0 0",
		fontSize: "0.875rem",
		color: "var(--muted-foreground, oklch(0.556 0 0))"
	},
	note: {
		margin: "0.75rem 0 0",
		fontSize: "0.875rem",
		color: "var(--muted-foreground, oklch(0.556 0 0))",
		opacity: .65
	},
	message: {
		margin: 0,
		padding: "0.75rem",
		borderRadius: "var(--radius, 0.625rem)",
		background: "var(--muted, oklch(0.97 0 0))",
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
		fontSize: "0.8125rem",
		lineHeight: 1.6,
		whiteSpace: "pre-wrap",
		overflowWrap: "anywhere",
		maxHeight: "12rem",
		overflow: "auto"
	},
	toggle: {
		display: "inline-flex",
		alignItems: "center",
		gap: "0.375rem",
		height: "2rem",
		padding: "0 0.75rem 0 0.5rem",
		border: "1px solid var(--input, oklch(0.922 0 0))",
		borderRadius: "var(--radius, 0.625rem)",
		background: "transparent",
		color: "var(--foreground, oklch(0.145 0 0))",
		fontFamily: "inherit",
		fontSize: "0.875rem",
		fontWeight: 500,
		cursor: "pointer",
		userSelect: "none"
	},
	stack: {
		margin: 0,
		padding: "0.75rem",
		paddingRight: "2.75rem",
		borderRadius: "var(--radius, 0.625rem)",
		background: "var(--muted, oklch(0.97 0 0))",
		fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
		fontSize: "0.75rem",
		lineHeight: 1.6,
		maxHeight: "16rem",
		overflow: "auto"
	},
	copy: {
		position: "absolute",
		top: "0.375rem",
		right: "0.375rem",
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		width: "1.75rem",
		height: "1.75rem",
		padding: 0,
		border: "1px solid var(--input, oklch(0.922 0 0))",
		borderRadius: "calc(var(--radius, 0.625rem) - 2px)",
		background: "var(--card, oklch(1 0 0))",
		color: "var(--muted-foreground, oklch(0.556 0 0))",
		cursor: "pointer"
	},
	retry: {
		display: "inline-flex",
		alignItems: "center",
		gap: "0.375rem",
		height: "2rem",
		padding: "0 0.75rem",
		border: "1px solid transparent",
		borderRadius: "var(--radius, 0.625rem)",
		background: "var(--primary, oklch(0.205 0 0))",
		color: "var(--primary-foreground, oklch(0.985 0 0))",
		fontFamily: "inherit",
		fontSize: "0.875rem",
		fontWeight: 500,
		cursor: "pointer",
		userSelect: "none"
	}
};
export { useFileUpload as _, AuthSettingsProvider as a, initialSoftrContext as c, useCurrentUser as d, FormattedDate as f, toReturnPath as g, ssoSignInHref as h, registerSoftrFields as i, softrAuthMiddleware as l, useFormatting as m, useOfflineMode as n, getAuthSettings as o, formatNumber as p, SoftrProvider as r, getSoftrContext as s, DefaultErrorOverlay as t, useAuthSettings as u, createSsrRpc as v };
