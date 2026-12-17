import { logger } from "../logger.js";
import { writeCookies } from "../cookies.js";
import { sessionConfig } from "./config.js";
import { makePlatform } from "./platform.js";
import { clearSession, clearTemplateDemoToolbar, makeSessionDataCookie, makeSessionTokenCookie, makeTemplateDemoToolbarCookie, readSessionToken, readTemplateDemoToolbar, withSessionToken } from "./session.js";
import { resolveReturnPath } from "./returnPath.js";
import { renderTemplateDemoToolbarPage } from "./template-demo-toolbar.js";
import { getRequestUrl } from "@tanstack/react-start/server";
import { z } from "zod";
import { createMiddleware } from "@tanstack/react-start";

//#region src/auth/template-demo.ts
const SIGN_IN_PATH = "/_softr/template-demo/sign-in";
const TOOLBAR_PATH_PREFIX = "/_softr/";
const SHOW_TOOLBAR_PARAM = "show-toolbar";
const AUTO_USER_PARAM = "autoUser";
const USERS_PATH = "/_softr/template-demo/users";
const SWITCH_PATH = "/_softr/template-demo/switch";
const VIEWER_ONLY_PARAM = "viewer-only";
/** How long before the sample user's session ends a request renews it. */
const RENEW_BEFORE_SECONDS = 600;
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
const TOOLBAR_ENDED = Symbol("toolbar ended");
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
const tokenClaims = z.object({ exp: z.number() });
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
const switchBodySchema = z.object({ userId: z.string().nullable() });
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

//#endregion
export { templateDemoToolbarMiddleware };