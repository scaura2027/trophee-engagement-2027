import { assert, panic } from "../assertions.js";
import { softrApiUrl } from "../softr-api.js";
import { fetch } from "../fetch.js";
import { softrConfig } from "../softr-config.js";
import { z } from "zod";

//#region src/auth/platform.ts
const authSettingsSchema = z.object({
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
	const userSchema = profileSchema.extend({ attributes: z.record(z.string(), z.unknown()).optional() }).transform(({ attributes,...identity }) => {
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
const errorSchema = z.object({ message: z.string() });
const userGroupNamesSchema = z.object({ userGroups: z.array(z.object({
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

//#endregion
export { makePlatform };