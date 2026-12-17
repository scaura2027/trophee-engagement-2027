import { panic, requireDefined } from "../assertions.js";
import { readUserTimezone, writeCookies } from "../cookies.js";
import { sessionConfig } from "./config.js";
import { makePlatform } from "./platform.js";
import { clearSession, makeSessionDataCookie, readSessionData, readSessionToken } from "./session.js";
import { readSoftrContext } from "./context.js";
import { ssoMiddleware } from "./sso.js";
import { defaultFormatting, resolveFormatting } from "../formatting.js";
import { readLocaleSettings } from "../locale-settings.js";
import { settings } from "./methods/settings.js";
import { bootErrorMiddleware } from "../boot-error.js";
import { pwaMiddleware } from "../pwa.js";
import { OFFLINE_USER_HEADER } from "../service-worker.js";
import { pushMiddleware } from "../push.js";
import { notificationsMiddleware } from "../notifications.js";
import { faviconMiddleware } from "../favicon.js";
import { embeddingMiddleware } from "../embedding.js";
import { appIdentityMiddleware } from "../app-identity.js";
import { templateDemoToolbarMiddleware } from "./template-demo.js";
import { accessDeniedStatusMiddleware } from "../route/access-denied-status.js";
import { getRequestHeader, getRequestUrl, setResponseHeader } from "@tanstack/react-start/server";
import { rootRouteId, useRouteContext } from "@tanstack/react-router";
import { createContext, useContext } from "react";
import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { jsx } from "react/jsx-runtime";

//#region src/auth/isomorphic.tsx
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
			if (process.env.NODE_ENV === "production") {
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
const getSoftrContext = createServerFn({ method: "GET" }).handler(async () => readSoftrContext());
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
const getAuthSettings = createServerFn({ method: "GET" }).handler(async () => {
	const raw = await settings();
	const on = (method) => raw.loginEnabled && raw.authenticationMethods.includes(method);
	const emailMethods = on("EMAIL") ? raw.emailAuth?.loginMethods ?? [] : [];
	const clientId = raw.googleAuth?.clientId?.trim();
	return {
		password: emailMethods.includes("PASSWORD"),
		emailCode: emailMethods.includes("EMAIL_CODE"),
		magicLink: on("MAGIC_LINK"),
		google: on("GOOGLE") && clientId ? { clientId } : null,
		sso: on("SSO") && raw.sso?.type ? { type: raw.sso.type } : null,
		signUp: raw.loginEnabled && (raw.signUpPolicy === "OPEN_TO_PUBLIC" || raw.signUpPolicy === "DOMAIN_RESTRICTED"),
		strongPasswords: on("EMAIL") && (raw.emailAuth?.strongPasswords ?? false)
	};
});
const AuthSettingsContext = createContext(null);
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

//#endregion
export { AuthSettingsProvider, getAuthSettings, getSoftrContext, initialSoftrContext, softrAuthMiddleware, useAuthSettings, useCurrentUser };