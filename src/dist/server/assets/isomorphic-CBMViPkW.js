import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { t as readSoftrContext } from "./context-CwKR0ONu.js";
import { t as settings } from "./settings-IPJoF-xC.js";
import { r as createServerFn } from "../server.js";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/isomorphic.js?tss-serverfn-split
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
/**
* Resolves the route context of the root route: the visitor and what they may
* do. It requires {@link softrAuthMiddleware} to be registered.
*
* @example
* export const Route = createRootRouteWithContext<SoftrContext>()({
*   beforeLoad: async () => await getSoftrContext(),
* })
*/
var getSoftrContext_createServerFn_handler = createServerRpc({
	id: "ac0c9c4561e967a5df9190feeafd9de1970291152e274a8067ea736cd2ef20ea",
	name: "getSoftrContext",
	filename: "node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/isomorphic.js"
}, (opts) => getSoftrContext.__executeServer(opts));
var getSoftrContext = createServerFn({ method: "GET" }).handler(getSoftrContext_createServerFn_handler, async () => readSoftrContext());
/**
* The context to hand `createRouter`, before any request has resolved one.
*
* @example
* createRouter({ routeTree, context: initialSoftrContext() })
*
* @example
* createRouter({ routeTree, context: { ...initialSoftrContext(), something: "else" } })
*/
/**
* Resolves the current user, returning `null` for anonymous visitors.
*
* @example
* function Greeting() {
*   const user = useCurrentUser()
*   return <p>{user ? `Hello, ${user.fullName}` : "Please sign in"}</p>
* }
*/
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
var getAuthSettings_createServerFn_handler = createServerRpc({
	id: "0c6997916b8f99423f69d61fbb3eeecf239b36d7482c4e35e531b2e483a0e4ad",
	name: "getAuthSettings",
	filename: "node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/isomorphic.js"
}, (opts) => getAuthSettings.__executeServer(opts));
var getAuthSettings = createServerFn({ method: "GET" }).handler(getAuthSettings_createServerFn_handler, async () => {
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
export { getAuthSettings_createServerFn_handler, getSoftrContext_createServerFn_handler };
