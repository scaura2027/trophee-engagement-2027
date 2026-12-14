import { i as getStartContext, s as getRequestHeader } from "../server.js";
import { createElement } from "react";
import { rootRouteId, useRouteContext } from "@tanstack/react-router";
import { z } from "zod";
// node_modules/.pnpm/@tanstack+start-client-core@1.170.40/node_modules/@tanstack/start-client-core/dist/esm/getGlobalStartContext.js
var getGlobalStartContext = () => {
	const context = getStartContext().contextAfterGlobalMiddlewares;
	if (!context) throw new Error(`Global context not set yet, you are calling getGlobalStartContext() before the global middlewares are applied.`);
	return context;
};
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/assertions.js
function requireDefined(value, message) {
	if (value === null || value === void 0) {
		let error = "Unexpected null or undefined value";
		if (message) error += ": " + message;
		throwAtCaller(requireDefined, new Error(error));
	}
	return value;
}
function assert(condition, message) {
	if (!condition) throwAtCaller(assert, new AssertionError(unwrapErrorMessage(message)));
}
/**
* Shorthand for throw new AssertionError("Error message")
* Useful because it is an expression instead of a statement.
* Can be assigned to any value, because it never returns.
*/
function panic(message) {
	throwAtCaller(panic, new AssertionError(unwrapErrorMessage(message)));
}
/**
* A soft assertion that throws an error in non prod environments, including
* staging, but logs an error in production mode.
* This is useful for cases where something unexpected happens, but you can still
* continue in a slightly broken state.
* For example, if a block has defined a style control with a hardcoded id and
* that style control is not found, this is definitely a bug, but it's still
* possible to go on rendering with a fallback value for this style.
* It is recommended to liberally use soft assertions so that we fail loudly in
* staging and local environments.
*
* A hard assertion would be more appropriate if we wanted to display some data
* from an object but that object is null. It's better to throw an assertion
* error at the place we detect this, instead of continuing and potentially
* causing an exception in an unrelated part of the code.
*/
function softAssert(condition, message) {
	if (!condition) console.error(`Assertion failed: ${unwrapErrorMessage(message)}`);
}
var AssertionError = class extends Error {
	name = "AssertionError";
};
function unwrapErrorMessage(message) {
	return typeof message === "function" ? message() : message ?? "";
}
/**
* Uses chrome's non-standard Error.captureStackTrace to set the top of the stack
* trace to start from the caller of the supplied function {@param f}.
* Useful in assertion functions to make sure that the stack trace shows the spot
* where the assertion failed, not the place where the assertion was thrown.
*/
function throwAtCaller(f, ex) {
	if (Error.captureStackTrace) Error.captureStackTrace(ex, f);
	throw ex;
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/softr-config.js
function softrConfig() {
	return {
		"auth": {
			"routes": {
				"login": {
					"path": "/login",
					"redirectParam": "redirect"
				},
				"resetPassword": {
					"path": "/reset-password",
					"tokenParam": "token"
				},
				"acceptInvitation": null,
				"magicLink": null,
				"sso": null
			},
			"guard": {
				"unauthenticated": "/login",
				"forbidden": { "strategy": "throw" },
				"alreadyAuthenticated": "/administration"
			}
		},
		"logo": {
			"source": "image",
			"icon": "trophy",
			"image": {
				"square": { "onLight": "/logo-trophee.png" },
				"horizontal": { "onLight": "/logo-trophee.png" }
			}
		},
		"seo": { "enabled": true }
	};
}
/** The app's logo, as `logo` in softr.json sets it. An app without the key gets the "layers" icon. */
function getLogo() {
	return softrConfig().logo;
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/config.js
var DEFAULT_SESSION_MAX_AGE = 7776e3;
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
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/softr-api.js
var PRODUCTION = {
	SOFTR_PLATFORM_API_URL: "https://platform-api.softr.io",
	SOFTR_DATASOURCE_API_URL: "https://datasource-api.softr.io",
	SOFTR_WORKFLOWS_API_URL: "https://workflows-api.softr.io"
};
function softrApiUrl(name) {
	return (process.env[name] || PRODUCTION[name]).replace(/\/+$/, "");
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/package.js
var version = "1.29.1";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/template-demo.js
var TEMPLATE_DEMO_CODE = "TEMPLATE_DEMO_ACTION_RESTRICTED";
var TEMPLATE_DEMO_MESSAGE = "This action is not available in a template demo.";
/** Whether a Softr error body is a template demo's refusal. The platform names it `code`, the datasource API `errorCode`. */
function isTemplateDemoRefusal(body) {
	if (typeof body !== "object" || body === null) return false;
	return ("code" in body ? body.code : "errorCode" in body ? body.errorCode : void 0) === TEMPLATE_DEMO_CODE;
}
function templateDemoError() {
	return /* @__PURE__ */ new Error(TEMPLATE_DEMO_MESSAGE);
}
async function throwIfTemplateDemoRefusal(response) {
	if (response.status !== 403) return;
	if (isTemplateDemoRefusal(await response.clone().json().catch(() => null))) throw templateDemoError();
}
/** The refusal spelled out as a plain answer, for a caller that reads the response itself rather than a server function's error. */
function templateDemoRefusalResponse() {
	return new Response(JSON.stringify({ code: TEMPLATE_DEMO_CODE }), {
		status: 403,
		headers: { "Content-Type": "application/json" }
	});
}
/**
* True for the error thrown when the app runs as a template's live demo and the
* demo turns the call off: AI, workflows, emails, uploads, or a change to the
* visitor's account. Its message is written for the visitor, so show it as is.
*
* It matches on the message, because on its way to the browser a server
* function's error keeps nothing else.
*
* @example
* catch (error) {
*   toast.error(isTemplateDemoError(error) ? error.message : "Could not send the email")
* }
*/
function isTemplateDemoError(error) {
	return error instanceof Error && error.message === TEMPLATE_DEMO_MESSAGE;
}
/**
* True when the app runs as a template's live demo.
*
* Requires the root route to resolve `getSoftrContext`.
*/
function useIsTemplateDemo() {
	return useRouteContext({
		from: rootRouteId,
		select: (context) => context.templateDemo === true
	});
}
/**
* Tells visitors they are in a template's live demo. Renders nothing in any
* other app, so it can stay in the root layout.
*/
function TemplateDemoBanner() {
	if (!useIsTemplateDemo()) return null;
	return createElement("div", {
		role: "status",
		style: bannerStyle,
		"data-softr-template-demo-banner": ""
	}, "This is a template demo. Changes are reset regularly, and some actions are turned off.");
}
var bannerStyle = {
	padding: "6px 12px",
	textAlign: "center",
	fontSize: 13,
	lineHeight: "20px",
	background: "#111827",
	color: "#ffffff"
};
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/fetch.js
var CLIENT_IP_HEADER = "x-softr-client-ip";
var fetch = async (input, init) => {
	const url = input instanceof Request ? input.url : String(input);
	const platformBase = softrApiUrl("SOFTR_PLATFORM_API_URL");
	const isSoftrCall = [
		platformBase,
		softrApiUrl("SOFTR_DATASOURCE_API_URL"),
		softrApiUrl("SOFTR_WORKFLOWS_API_URL")
	].some((base) => url.startsWith(`${base}/`));
	if (isSoftrCall) {
		const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : void 0));
		headers.set("user-agent", `softr-sdk/${version}`);
		headers.delete(CLIENT_IP_HEADER);
		if (url.startsWith(`${platformBase}/`) && true) try {
			const clientIp = getRequestHeader("cf-connecting-ip");
			if (clientIp) headers.set(CLIENT_IP_HEADER, clientIp);
		} catch {}
		init = {
			...init,
			headers
		};
		const signed = await sign(input, init);
		if (signed) {
			input = signed;
			init = void 0;
		}
	}
	{
		const response$1 = await globalThis.fetch(input, init);
		if (isSoftrCall) await throwIfTemplateDemoRefusal(response$1);
		return response$1;
	}
};
/**
* RFC 9421 signature over the request, with the key Studio handed the app at publish or session start. The SDK
* never derives, rotates or inspects the key: Softr derives it from a master key and the app's nonce, and the key
* id (`<environment>/<applicationId>/<master number>`) is copied into the signature as is so the verifier can
* derive the same key.
*
* The signature covers the method, authority, path, query and, when sent, the Authorization and client IP headers. The body is
* not covered: TLS protects it in transit, and signing is there to tell the app's own server from anyone holding a
* user token, which needs no body coverage. So nothing is buffered here and the body streams through as given.
*/
async function sign(input, init) {
	const key = process.env.SOFTR_REQUEST_SIGNING_KEY;
	const keyId = process.env.SOFTR_REQUEST_SIGNING_KEY_ID;
	if (!key || !keyId) return void 0;
	assert(/^[0-9a-f]{64}$/i.test(key), "SOFTR_REQUEST_SIGNING_KEY must be 64 hex characters");
	assert(!/["\\]/.test(keyId), "SOFTR_REQUEST_SIGNING_KEY_ID must not contain quotes or backslashes");
	const request = new Request(input, init);
	const headers = new Headers(request.headers);
	const { host, pathname, search } = new URL(request.url);
	const derived = {
		"@method": request.method,
		"@authority": host,
		"@path": pathname,
		"@query": search || "?"
	};
	const fields = Object.keys(derived);
	if (headers.has("authorization")) fields.push("authorization");
	if (headers.has(CLIENT_IP_HEADER)) fields.push(CLIENT_IP_HEADER);
	const created = Math.floor(Date.now() / 1e3);
	const params = `(${fields.map((field) => `"${field}"`).join(" ")});created=${created};keyid="${keyId}";tag="softr-code-app"`;
	const base = [...fields.map((field) => `"${field}": ${derived[field] ?? requireDefined(headers.get(field), field)}`), `"@signature-params": ${params}`].join("\n");
	const hmacKey = await crypto.subtle.importKey("raw", Uint8Array.from(key.match(/../g) ?? [], (byte) => parseInt(byte, 16)), {
		name: "HMAC",
		hash: "SHA-256"
	}, false, ["sign"]);
	const signature = base64(await crypto.subtle.sign("HMAC", hmacKey, new TextEncoder().encode(base)));
	headers.set("signature-input", `softr=${params}`);
	headers.set("signature", `softr=:${signature}:`);
	return new Request(request, { headers });
}
function base64(bytes) {
	return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/platform.js
var authSettingsSchema = z.object({
	loginEnabled: z.boolean(),
	authenticationMethods: z.array(z.enum([
		"EMAIL",
		"SSO",
		"GOOGLE",
		"MAGIC_LINK"
	])),
	signUpPolicy: z.enum([
		"DISABLED",
		"OPEN_TO_PUBLIC",
		"DOMAIN_RESTRICTED"
	]).nullable(),
	sessionExpirationDays: z.number().nullable(),
	inactivityTimeoutMinutes: z.number().nullable(),
	emailAuth: z.object({
		loginMethods: z.array(z.enum(["PASSWORD", "EMAIL_CODE"])),
		strongPasswords: z.boolean(),
		emailCodeExpirationMinutes: z.number().nullable()
	}).nullable(),
	googleAuth: z.object({
		clientId: z.string().nullable(),
		userType: z.enum(["INTERNAL", "EXTERNAL"]).nullable()
	}).nullable(),
	sso: z.object({ type: z.enum(["SAML", "OPEN_ID"]).nullable() }).nullable()
});
function makePlatform(applicationId) {
	const aliases = Object.entries(softrConfig().user?.properties ?? {});
	const withAttributes = aliases.length > 0 ? "?includeAttributes=true" : "";
	const profileSchema = z.object({
		id: z.string(),
		email: z.string(),
		fullName: z.string(),
		userGroupIds: z.array(z.string()),
		avatarUrl: z.string().nullable().default(null),
		avatarEditable: z.boolean().default(false)
	});
	const userSchema = profileSchema.extend({ attributes: z.record(z.string(), z.unknown()).optional() }).transform(({ attributes, ...identity }) => {
		const properties = {};
		for (const [alias, field] of aliases) {
			assert(attributes !== void 0, "The signed-in user came back without their properties.");
			assert(Object.hasOwn(attributes, field), `softr.json user.properties.${alias} names the field "${field}", which the users table does not have.`);
			properties[alias] = attributes[field];
		}
		return {
			...identity,
			properties
		};
	});
	const templateDemoSignInSchema = z.object({
		signedOut: z.boolean(),
		session: z.object({
			jwt: z.string(),
			user: userSchema
		}).nullish()
	});
	const templateDemoToolbarSchema = z.object({
		toolbarSession: z.string(),
		useTemplateUrl: z.string().nullable(),
		signIn: templateDemoSignInSchema
	});
	const ssoSignInSchema = z.object({
		result: z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		}),
		returnPath: z.string()
	});
	async function readSession(token, user) {
		const result = await request(`/v1/vibe/applications/${applicationId}/users/session${withAttributes}`, {
			method: "GET",
			token
		}, z.object({ user: user.nullable() }));
		if (result.status === 404) panic(`Application ${applicationId} not found. Check SOFTR_APPLICATION_ID.`);
		return result;
	}
	return {
		authSettings: () => request(`/v1/vibe/applications/${applicationId}/users/auth-settings`, { method: "GET" }, authSettingsSchema),
		session: (token) => readSession(token, userSchema),
		sessionWithGroupNames: (token) => readSession(token, z.intersection(userSchema, userGroupNamesSchema)),
		tokens: (credentials) => request(`/v1/vibe/applications/${applicationId}/users/tokens${withAttributes}`, {
			method: "POST",
			json: credentials
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL",
					"EMAIL_CODE_REQUIRED"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		emailCodeVerify: (token, code) => request(`/v1/vibe/applications/${applicationId}/users/tokens/email-code/verify${withAttributes}`, {
			method: "POST",
			token,
			json: { code }
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		emailCodeResend: (token) => request(`/v1/vibe/applications/${applicationId}/users/tokens/email-code/resend`, {
			method: "POST",
			token
		}, z.null()),
		sendSignInCode: (email) => request(`/v1/vibe/applications/${applicationId}/users/tokens/send-code`, {
			method: "POST",
			json: { email }
		}, z.null()),
		signInMethod: (body) => request(`/v1/vibe/applications/${applicationId}/users/sign-in-method`, {
			method: "POST",
			json: body
		}, z.object({
			account: z.enum([
				"NONE",
				"DEACTIVATED",
				"ACTIVE"
			]),
			methods: z.array(z.string()),
			passwordSet: z.boolean()
		})),
		signInWithCode: (credentials) => request(`/v1/vibe/applications/${applicationId}/users/tokens/with-code${withAttributes}`, {
			method: "POST",
			json: credentials
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		signInWithGoogle: (body) => request(`/v1/vibe/applications/${applicationId}/users/tokens/with-google${withAttributes}`, {
			method: "POST",
			json: body
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		signInWithMagicLink: (body) => request(`/v1/vibe/applications/${applicationId}/users/tokens/with-magic-link${withAttributes}`, {
			method: "POST",
			json: body
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		openTemplateDemoToolbar: (body) => request(`/v1/vibe/applications/${applicationId}/users/tokens/with-demo-grant${withAttributes}`, {
			method: "POST",
			json: body
		}, templateDemoToolbarSchema),
		openAnonymousTemplateDemoToolbar: (body) => request(`/v1/vibe/applications/${applicationId}/users/demo-toolbar${withAttributes}`, {
			method: "POST",
			json: body
		}, templateDemoToolbarSchema),
		getTemplateDemoToolbarUsers: (body) => request(`/v1/vibe/applications/${applicationId}/users/demo-toolbar/users`, {
			method: "POST",
			json: body
		}, z.array(z.object({
			id: z.string(),
			email: z.string(),
			name: z.string().nullish(),
			userGroups: z.array(z.string()).nullish(),
			imageUrl: z.string().nullish()
		}))),
		switchTemplateDemoToolbarUser: (body) => request(`/v1/vibe/applications/${applicationId}/users/tokens/with-demo-toolbar${withAttributes}`, {
			method: "POST",
			json: body
		}, templateDemoSignInSchema),
		ssoStart: (body) => request(`/v1/vibe/applications/${applicationId}/users/sso/start`, {
			method: "POST",
			json: body
		}, z.object({
			protocol: z.enum(["OPEN_ID", "SAML"]),
			bindingToken: z.string(),
			returnPath: z.string(),
			redirectUrl: z.string().nullable(),
			formAction: z.string().nullable(),
			samlRequest: z.string().nullable(),
			relayState: z.string().nullable()
		})),
		signInWithOpenId: (body) => request(`/v1/vibe/applications/${applicationId}/users/tokens/with-openid${withAttributes}`, {
			method: "POST",
			json: body
		}, ssoSignInSchema),
		signInWithSaml: (body) => request(`/v1/vibe/applications/${applicationId}/users/tokens/with-saml${withAttributes}`, {
			method: "POST",
			json: body
		}, ssoSignInSchema),
		ssoDiscover: (body) => request(`/v1/vibe/applications/${applicationId}/users/sso/discover`, {
			method: "POST",
			json: body
		}, z.object({ sso: z.boolean() })),
		forgotPassword: (body) => request(`/v1/vibe/applications/${applicationId}/users/forgot-password`, {
			method: "POST",
			json: body
		}, z.null()),
		checkPasswordToken: (body) => request(`/v1/vibe/applications/${applicationId}/users/set-password/check`, {
			method: "POST",
			json: body
		}, z.object({ email: z.string() })),
		setPassword: (body) => request(`/v1/vibe/applications/${applicationId}/users/set-password${withAttributes}`, {
			method: "POST",
			json: body
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		sendSignUpCode: (body) => request(`/v1/vibe/applications/${applicationId}/users/sign-up/send-code`, {
			method: "POST",
			json: body
		}, z.null()),
		signUpWithCode: (body) => request(`/v1/vibe/applications/${applicationId}/users/sign-up/with-code${withAttributes}`, {
			method: "POST",
			json: body
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		signUpWithPassword: (body) => request(`/v1/vibe/applications/${applicationId}/users/sign-up/with-password${withAttributes}`, {
			method: "POST",
			json: body
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		authenticatorSetupInit: (token) => request(`/v1/vibe/applications/${applicationId}/users/authenticator/setup/init`, {
			method: "POST",
			token
		}, z.object({
			otpauthUri: z.string(),
			qrPngBase64: z.string()
		})),
		authenticatorSetupComplete: (token, code) => request(`/v1/vibe/applications/${applicationId}/users/authenticator/setup/complete${withAttributes}`, {
			method: "POST",
			token,
			json: { code }
		}, z.object({
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}),
			backupCodes: z.array(z.string())
		})),
		authenticatorSetupDismiss: (token) => request(`/v1/vibe/applications/${applicationId}/users/authenticator/setup/dismiss${withAttributes}`, {
			method: "POST",
			token
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		authenticatorVerify: (token, body) => request(`/v1/vibe/applications/${applicationId}/users/authenticator/totp/verify${withAttributes}`, {
			method: "POST",
			token,
			json: body
		}, z.object({
			status: z.enum(["AUTHENTICATED", "MFA_REQUIRED"]),
			session: z.object({
				jwt: z.string(),
				user: userSchema
			}).nullish(),
			mfa: z.object({
				action: z.enum([
					"VERIFICATION_REQUIRED",
					"SETUP_REQUIRED",
					"SETUP_OPTIONAL"
				]),
				challengeToken: z.string()
			}).nullish()
		})),
		authenticatorSendResetCode: (token) => request(`/v1/vibe/applications/${applicationId}/users/authenticator/reset/send-code`, {
			method: "POST",
			token
		}, z.null()),
		authenticatorReset: (token, code) => request(`/v1/vibe/applications/${applicationId}/users/authenticator/reset`, {
			method: "POST",
			token,
			json: { code }
		}, z.null()),
		authenticatorRemove: (token, code) => request(`/v1/vibe/applications/${applicationId}/users/authenticator/remove`, {
			method: "POST",
			token,
			json: { code }
		}, z.null()),
		updateProfile: (token, form) => request(`/v1/vibe/applications/${applicationId}/users/me/profile`, {
			method: "PATCH",
			token,
			form
		}, profileSchema),
		removeAvatar: (token) => request(`/v1/vibe/applications/${applicationId}/users/me/profile/avatar`, {
			method: "DELETE",
			token
		}, profileSchema),
		signOut: (token) => request(`/v1/applications/${applicationId}/users/sign-out`, {
			method: "POST",
			token
		}, z.null())
	};
}
var errorSchema = z.object({ message: z.string() });
var userGroupNamesSchema = z.object({ userGroups: z.array(z.object({
	id: z.string(),
	name: z.string().nullable()
})).optional() });
async function request(path, init, schema, parse = (response$1) => response$1.json()) {
	assert(init.json === void 0 || init.form === void 0, "A platform request carries a JSON body or a form, not both");
	const response = await fetch(`${softrApiUrl("SOFTR_PLATFORM_API_URL")}${path}`, {
		method: init.method,
		headers: {
			accept: "application/json",
			...init.json === void 0 ? {} : { "content-type": "application/json" },
			...init.token ? { authorization: `Bearer ${init.token}` } : {}
		},
		...init.json === void 0 ? {} : { body: JSON.stringify(init.json) },
		...init.form === void 0 ? {} : { body: init.form }
	});
	if (!response.ok) {
		const body = await response.json().catch(() => null);
		const error = errorSchema.safeParse(body);
		return {
			ok: false,
			status: response.status,
			message: error.success && error.data.message ? error.data.message : response.statusText,
			body
		};
	}
	const parsed = schema.safeParse(await parse(response).catch(() => null));
	if (!parsed.success) throw new Error(`Unexpected ${path.split("/").pop()} response: ` + z.prettifyError(parsed.error));
	return {
		ok: true,
		status: response.status,
		data: parsed.data
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/context.js
/** The context that `softrAuthMiddleware` resolved for this request. Server only. */
function readSoftrContext() {
	const context = getGlobalStartContext();
	assert(typeof context === "object" && context !== null && "user" in context && "permissions" in context && "formatting" in context, "softrAuthMiddleware has not run: the Start global context carries no session. Register it as a global request middleware, e.g. createStart(() => ({ requestMiddleware: [softrAuthMiddleware()] })).");
	return context;
}
export { isTemplateDemoError as a, templateDemoRefusalResponse as c, getLogo as d, softrConfig as f, softAssert as g, requireDefined as h, TemplateDemoBanner as i, softrApiUrl as l, panic as m, makePlatform as n, isTemplateDemoRefusal as o, assert as p, fetch as r, templateDemoError as s, readSoftrContext as t, sessionConfig as u };
