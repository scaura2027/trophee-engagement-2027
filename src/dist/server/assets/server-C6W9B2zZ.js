import "./file-upload-CYo7vLcs.js";
import { i as guardedPageOf } from "./datasource-F0CFBVTy.js";
import { t as settings } from "./settings-IPJoF-xC.js";
import { g as softAssert, h as requireDefined, m as panic, n as makePlatform, p as assert, t as readSoftrContext, u as sessionConfig } from "./context-CwKR0ONu.js";
import { a as clearSessionData, c as makePendingAuthCookie, g as readSessionToken, i as clearSession, l as makeSessionDataCookie, m as readPendingAuthToken, n as assertCanChange, r as clearPendingAuth, t as asSignedOutVisitor, u as makeSessionTokenCookie, w as writeCookies } from "./session-C-7WN6No.js";
import { z } from "zod";
import { a as exportRecords, m as makeChain, s as listRecords } from "./record-D4HFSTRb.js";
import { i as getStartContext } from "../server.js";
// node_modules/.pnpm/@tanstack+start-client-core@1.170.40/node_modules/@tanstack/start-client-core/dist/esm/getRouterInstance.js
var getRouterInstance = () => getStartContext().getRouter();
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/utils.js
function authError(code, message) {
	return {
		success: false,
		error: {
			code,
			message
		}
	};
}
var errorBodySchema = z.object({ code: z.string() });
/**
* True when Softr refused because the plan of the app's workspace has no room
* for this user. It arrives as a 400, like a wrong code, so the status cannot
* tell them apart.
*/
function isUserLimitReached(result) {
	const body = errorBodySchema.safeParse(result.body);
	return body.success && body.data.code === "USER_LIMIT_REACHED";
}
/**
* True when Softr refused because the plan of the app's workspace does not
* include this way to sign in: Google sign-in or the one-time email code, as
* after a downgrade.
*/
function isNotInPlan(result) {
	const body = errorBodySchema.safeParse(result.body);
	return body.success && (body.data.code === "GOOGLE_NOT_IN_PLAN" || body.data.code === "EMAIL_CODE_NOT_IN_PLAN");
}
/**
* True when Softr refused because the visitor owes an authenticator app step
* that the plan of the app's workspace does not include, as after a downgrade.
*/
function isAuthenticatorNotInPlan(result) {
	const body = errorBodySchema.safeParse(result.body);
	return body.success && body.data.code === "AUTHENTICATOR_NOT_IN_PLAN";
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/authenticator.js
/**
* Starts enrolling an authenticator app, for a sign-in that asked to set one up
* or for a signed-in visitor adding one.
*
* `otpauthUri` is what an authenticator app reads. `qrPngBase64` is that same
* URI as a PNG for `<img src="data:image/png;base64,…">`, so a page can show
* the QR code without a QR library. Neither one enrols anybody.
* {@link confirmAuthenticatorSetup} does that, once it accepts a first code.
*
* Call it again to hand back a fresh QR code, for a visitor who lost the first
* one. Only the newest one enrols them.
*/
async function startAuthenticatorSetup() {
	assertCanChange("auth.startAuthenticatorSetup");
	const result = await makePlatform(sessionConfig().applicationId).authenticatorSetupInit(readPendingAuthToken() ?? readSessionToken());
	if (!result.ok) {
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (result.status === 401) return authError("notAuthenticated", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected authenticator setup to start, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows an authenticator app.`);
	}
	return {
		success: true,
		data: result.data
	};
}
/**
* Enrols the authenticator app on its first code and signs the visitor in.
*
* This is the only call that returns the backup codes, and it returns them
* once. Nothing fetches them again, so render them before leaving the page.
*/
async function confirmAuthenticatorSetup(details) {
	assertCanChange("auth.confirmAuthenticatorSetup");
	const result = await makePlatform(sessionConfig().applicationId).authenticatorSetupComplete(readPendingAuthToken() ?? readSessionToken(), details.code);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (result.status === 400 || result.status === 401) return authError("invalidCode", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected authenticator setup to finish, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows an authenticator app.`);
	}
	const { session, backupCodes } = result.data;
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: {
			user: session.user,
			backupCodes
		}
	};
}
/**
* Skips enrolment and finishes the sign-in, for a visitor whose app offers an
* authenticator without requiring one. Only the `setupOptional` step.
*
* Later sign-ins stop asking.
*/
async function skipAuthenticatorSetup() {
	assertCanChange("auth.skipAuthenticatorSetup");
	const result = await makePlatform(sessionConfig().applicationId).authenticatorSetupDismiss(readPendingAuthToken() ?? readSessionToken());
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (result.status === 401) return authError("notAuthenticated", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected to skip authenticator setup, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows an authenticator app.`);
	}
	const { session } = result.data;
	assert(session, "Expected a session from skipping setup, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: session.user
	};
}
/**
* Finishes a sign-in that stopped at the `verify` step, with the code the
* visitor's authenticator app shows or one of their backup codes.
*
* Each backup code works once.
*/
async function verifyAuthenticator(credentials) {
	assertCanChange("auth.verifyAuthenticator");
	const result = await makePlatform(sessionConfig().applicationId).authenticatorVerify(readPendingAuthToken() ?? readSessionToken(), "code" in credentials ? { totpCode: credentials.code } : { backupCode: credentials.backupCode });
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (result.status === 400 || result.status === 401) return authError("invalidCode", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected to verify the authenticator, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows an authenticator app.`);
	}
	const { session } = result.data;
	assert(session, "Expected a session from verification, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: session.user
	};
}
/**
* Emails the signed-in visitor the code that {@link resetAuthenticator} and
* {@link removeAuthenticator} ask for.
*
* Both change how the visitor signs in, so both want a code from their inbox
* on top of being signed in.
*/
async function sendAuthenticatorResetCode() {
	assertCanChange("auth.sendAuthenticatorResetCode");
	const result = await makePlatform(sessionConfig().applicationId).authenticatorSendResetCode(readSessionToken());
	if (!result.ok) {
		if (result.status === 401) return authError("notAuthenticated", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected the reset code to be emailed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows an authenticator app.`);
	}
	return {
		success: true,
		data: null
	};
}
/**
* Unpairs the visitor's authenticator app so they can enrol a new one with
* {@link startAuthenticatorSetup}, after a lost or replaced phone.
*
* `code` is the one {@link sendAuthenticatorResetCode} emailed.
*/
async function resetAuthenticator(details) {
	assertCanChange("auth.resetAuthenticator");
	const result = await makePlatform(sessionConfig().applicationId).authenticatorReset(readSessionToken(), details.code);
	if (!result.ok) {
		if (result.status === 400 || result.status === 401) return authError("invalidCode", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected the authenticator to be reset, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows an authenticator app.`);
	}
	return {
		success: true,
		data: null
	};
}
/**
* Turns the visitor's authenticator app off entirely.
*
* `code` is the one {@link sendAuthenticatorResetCode} emailed. An app that
* requires an authenticator will ask them to set one up again on their next
* sign-in.
*/
async function removeAuthenticator(details) {
	assertCanChange("auth.removeAuthenticator");
	const result = await makePlatform(sessionConfig().applicationId).authenticatorRemove(readSessionToken(), details.code);
	if (!result.ok) {
		if (result.status === 400 || result.status === 401) return authError("invalidCode", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected the authenticator to be removed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows an authenticator app.`);
	}
	return {
		success: true,
		data: null
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/code.js
var SEND_CODE_ERRORS = /* @__PURE__ */ new Map([["No account exists for this email.", "noAccount"], ["This account is deactivated. Please contact the application owner.", "accountDeactivated"]]);
/**
* Emails a one-time sign-in code, for an app that signs people in with a code
* rather than a password.
*
* An address with no account fails as `noAccount`, and a deactivated one as
* `accountDeactivated`, so the visitor is not left waiting for an email.
*/
async function sendSignInCode(details) {
	assertCanChange("auth.sendSignInCode");
	const result = await makePlatform(sessionConfig().applicationId).sendSignInCode(details.email);
	if (!result.ok) {
		if (isNotInPlan(result)) return authError("notEnabled", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400) return authError(SEND_CODE_ERRORS.get(result.message) ?? "invalidDetails", result.message);
		if (result.status >= 500) panic(`Expected the sign-in code to be emailed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app signs people in with an emailed code.`);
	}
	return {
		success: true,
		data: null
	};
}
/**
* Signs a visitor in with the code {@link sendSignInCode} emailed them.
*
* A `signedIn` result means the visitor is signed in. An app that also asks for
* an authenticator app answers `authenticatorRequired` instead, naming the step
* to send them to next.
*/
async function signInWithCode(credentials) {
	assertCanChange("auth.signInWithCode");
	const result = await makePlatform(sessionConfig().applicationId).signInWithCode(credentials);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (isNotInPlan(result)) return authError("notEnabled", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400 || result.status === 401) return authError("invalidCode", result.message);
		if (result.status >= 500) panic(`Expected sign-in to succeed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app signs people in with an emailed code.`);
	}
	if (result.data.status === "MFA_REQUIRED") {
		const { mfa } = result.data;
		assert(mfa, "Expected a challenge from sign-in, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		return {
			success: true,
			data: {
				status: "authenticatorRequired",
				step: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional"
			}
		};
	}
	const { session } = result.data;
	assert(session, "Expected a session from sign-in, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: {
			status: "signedIn",
			user: session.user
		}
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/emailCode2fa.js
/**
* Finishes a sign-in that answered `emailCodeRequired`, with the code emailed
* to the visitor.
*
* A `signedIn` result means the visitor is signed in. An app that also asks for
* an authenticator app answers `authenticatorRequired` instead, naming the step
* to send them to next.
*/
async function verifyEmailCode(details) {
	assertCanChange("auth.verifyEmailCode");
	const result = await makePlatform(sessionConfig().applicationId).emailCodeVerify(readPendingAuthToken(), details.code);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result) || isNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (result.status === 400 || result.status === 401) return authError("invalidCode", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected to verify the emailed code, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app asks for an emailed code at sign-in.`);
	}
	if (result.data.status === "MFA_REQUIRED") {
		const { mfa } = result.data;
		assert(mfa, "Expected a challenge from verification, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		return {
			success: true,
			data: {
				status: "authenticatorRequired",
				step: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional"
			}
		};
	}
	const { session } = result.data;
	assert(session, "Expected a session from verification, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: {
			status: "signedIn",
			user: session.user
		}
	};
}
/**
* Emails the code for {@link verifyEmailCode} again. Asking again within a
* short wait sends nothing and still succeeds.
*/
async function resendEmailCode() {
	assertCanChange("auth.resendEmailCode");
	const result = await makePlatform(sessionConfig().applicationId).emailCodeResend(readPendingAuthToken());
	if (!result.ok) {
		if (isAuthenticatorNotInPlan(result) || isNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (result.status === 401) return authError("notAuthenticated", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected the code to be emailed again, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app asks for an emailed code at sign-in.`);
	}
	return {
		success: true,
		data: null
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/magicLink.js
/**
* Signs a visitor in with the token from a magic link they followed.
*
* The token keeps working after it is used, so anyone holding the link can sign
* in as that visitor. Never log it, and redirect away from the URL that carried
* it.
*
*/
async function signInWithMagicLink(credentials) {
	assertCanChange("auth.signInWithMagicLink");
	const result = await makePlatform(sessionConfig().applicationId).signInWithMagicLink(credentials);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (isNotInPlan(result)) return authError("notEnabled", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400 || result.status === 401) return authError("invalidCredentials", result.message);
		if (result.status >= 500) panic(`Expected magic-link sign-in to succeed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app signs people in with a magic link.`);
	}
	if (result.data.status === "MFA_REQUIRED") {
		const { mfa } = result.data;
		assert(mfa, "Expected a challenge from magic-link sign-in, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		return {
			success: true,
			data: {
				status: "authenticatorRequired",
				step: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional"
			}
		};
	}
	const { session } = result.data;
	assert(session, "Expected a session from magic-link sign-in, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	return {
		success: true,
		data: {
			status: "signedIn",
			user: session.user
		}
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/password.js
/**
* Signs a visitor in with an email and password.
*
* A `signedIn` result means the visitor is signed in. An app that also asks for
* an authenticator app answers `authenticatorRequired` instead, naming the step
* to send them to next. An app that also asks for an emailed code answers
* `emailCodeRequired`; `verifyEmailCode` finishes it.
*/
async function signIn(credentials) {
	assertCanChange("auth.signIn");
	const result = await makePlatform(sessionConfig().applicationId).tokens(credentials);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result) || isNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (result.status === 401) return authError("invalidCredentials", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status >= 500) panic(`Expected sign-in to succeed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows sign-in.`);
	}
	if (result.data.status === "MFA_REQUIRED") {
		const { mfa } = result.data;
		assert(mfa, "Expected a challenge from sign-in, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		if (mfa.action === "EMAIL_CODE_REQUIRED") return {
			success: true,
			data: { status: "emailCodeRequired" }
		};
		return {
			success: true,
			data: {
				status: "authenticatorRequired",
				step: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional"
			}
		};
	}
	const { session } = result.data;
	assert(session, "Expected a session from sign-in, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: {
			status: "signedIn",
			user: session.user
		}
	};
}
/**
* Signs the visitor out.
*
* This ends **every** session that user has in this app, on every device. There
* is no per-device sign-out. In a preview (Studio's preview, a template demo's
* toolbar) it ends only this browser's session, since the user is shared.
*/
async function signOut() {
	assertCanChange("auth.signOut");
	const token = readSessionToken();
	clearSession();
	if (!token) return;
	const result = await makePlatform(sessionConfig().applicationId).signOut(token);
	softAssert(result.ok || result.status < 500, () => `Expected sign-out to succeed, but got ${result.status}. This browser is signed out, other devices may not be.`);
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/passwordLink.js
/**
* Emails a link to set a new password.
*
* Succeeds whether or not the address has an account, and sends nothing when
* it has none.
*/
async function requestPasswordReset(details) {
	assertCanChange("auth.requestPasswordReset");
	const result = await makePlatform(sessionConfig().applicationId).forgotPassword(details);
	if (!result.ok) {
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		panic(`Expected the password reset link to be emailed, but got ${result.status}: ${result.message}.`);
	}
	return {
		success: true,
		data: null
	};
}
/**
* Checks a password reset or invitation link, and returns the address it was
* mailed to. The link stays usable.
*/
async function checkPasswordLink(details) {
	const result = await makePlatform(sessionConfig().applicationId).checkPasswordToken(details);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400 || result.status === 401) return authError("linkExpired", result.message);
		panic(`Expected the link to be checked, but got ${result.status}: ${result.message}.`);
	}
	return {
		success: true,
		data: result.data
	};
}
/**
* Sets a new password with a password reset or invitation link, and signs the
* visitor in.
*
* Any success uses up the link, `authenticatorRequired` included, and ends
* the visitor's other sessions.
*/
async function setPasswordWithLink(details) {
	assertCanChange("auth.setPasswordWithLink");
	const result = await makePlatform(sessionConfig().applicationId).setPassword(details);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (isNotInPlan(result)) return authError("notEnabled", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400 && result.message.startsWith("Password must be at least")) return authError("invalidDetails", result.message);
		if (result.status === 400 || result.status === 401) return authError("linkExpired", result.message);
		panic(`Expected the password to be set, but got ${result.status}: ${result.message}.`);
	}
	if (result.data.status === "MFA_REQUIRED") {
		const { mfa } = result.data;
		assert(mfa, "Expected a challenge from setting a password, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		return {
			success: true,
			data: {
				status: "authenticatorRequired",
				step: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional"
			}
		};
	}
	const { session } = result.data;
	assert(session, "Expected a session from setting a password, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: {
			status: "signedIn",
			user: session.user
		}
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/signInMethod.js
var METHODS = {
	PASSWORD: "password",
	EMAIL_CODE: "emailCode",
	GOOGLE: "google",
	SSO: "sso"
};
var ACCOUNTS = {
	NONE: "none",
	DEACTIVATED: "deactivated",
	ACTIVE: "active"
};
/**
* How a visitor with this email signs in, for a login page that asks for the
* email first and routes from there.
*
* `account` is `none` when the email has no account, and `deactivated` for a
* deactivated one. For an `active` account, `methods` lists what the app
* offers and also works for that account, in the order to prefer them.
* `passwordSet` is false when the account has no password yet: `password` is
* then listed after the methods that work right away, and the visitor sets
* one through the password reset first. `methods` can be empty when nothing
* the app offers works for the account.
*
* It tells anyone who asks whether an email has an account.
*/
async function signInMethod(details) {
	const result = await makePlatform(sessionConfig().applicationId).signInMethod(details);
	if (!result.ok) {
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400) return authError("invalidDetails", result.message);
		if (result.status >= 500) panic(`Expected to learn how that email signs in, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID.`);
	}
	return {
		success: true,
		data: {
			account: ACCOUNTS[result.data.account],
			methods: result.data.methods.flatMap((method) => Object.hasOwn(METHODS, method) ? [METHODS[method]] : []),
			passwordSet: result.data.passwordSet
		}
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/sso.js
/**
* Whether a visitor with this email signs in with single sign-on, for a login
* page that asks for the email first and routes from there.
*
* Decided by the email's domain against the domains the builder set for single
* sign-on in Softr. It says nothing about whether an account exists, and an
* address that is not an email answers `false`.
*/
async function discoverSso(details) {
	const result = await makePlatform(sessionConfig().applicationId).ssoDiscover(details);
	if (!result.ok) {
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		panic(`Expected to learn whether that email signs in with single sign-on, but got ${result.status}: ` + result.message);
	}
	return {
		success: true,
		data: result.data
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/signup.js
/**
* Starts a sign-up flow by emailing a verification code.
*
* User only exists once `confirmSignUp` returns the code.
*/
async function signUp(details) {
	assertCanChange("auth.signUp");
	const result = await makePlatform(sessionConfig().applicationId).sendSignUpCode(details);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (isNotInPlan(result)) return authError("notEnabled", result.message);
		if (result.status === 409) return authError("emailTaken", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400) return authError("invalidDetails", result.message);
		if (result.status === 401 && result.message === "Email domain not allowed") return authError("emailDomainNotAllowed", result.message);
		if (result.status >= 500) panic(`Expected the sign-up code to be emailed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows sign-up.`);
	}
	return {
		success: true,
		data: null
	};
}
/**
* Finishes a sign-up with the emailed code, creating the account and signing
* the visitor in.
*
* `password` is what the account is created with. Leave it out only for an app
* that signs people in with an emailed code. An app expecting a password
* rejects a sign-up without one, and the other way round.
*
* A `signedIn` result means the visitor is signed in. An app that also asks for
* an authenticator app answers `authenticatorRequired` instead, naming the step
* to send them to next.
*/
async function confirmSignUp(details) {
	assertCanChange("auth.confirmSignUp");
	const platform = makePlatform(sessionConfig().applicationId);
	const { password, ...rest } = details;
	const result = password === void 0 ? await platform.signUpWithCode(rest) : await platform.signUpWithPassword({
		...rest,
		password
	});
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (isNotInPlan(result)) return authError("notEnabled", result.message);
		if (result.status === 409) return authError("emailTaken", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400 && result.message.startsWith("Password must be at least")) return authError("invalidDetails", result.message);
		if (result.status === 400 || result.status === 401) return authError("invalidCode", result.message);
		if (result.status >= 500) panic(`Expected sign-up to succeed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows sign-up.`);
	}
	if (result.data.status === "MFA_REQUIRED") {
		const { mfa } = result.data;
		assert(mfa, "Expected a challenge from sign-up, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		return {
			success: true,
			data: {
				status: "authenticatorRequired",
				step: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional"
			}
		};
	}
	const { session } = result.data;
	assert(session, "Expected a session from sign-up, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: {
			status: "signedIn",
			user: session.user
		}
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/social.js
/**
* Signs a visitor in with a Google token the browser obtained, creating their
* account the first time.
*
* Pass the id token Google Identity Services handed the page. An access token
* is rejected, and so is a token minted for another app. `fullName` names a
* first-time visitor and does nothing for one who already has an account.
*
* A `signedIn` result means the visitor is signed in. An app that also asks for
* an authenticator app answers `authenticatorRequired` instead, naming the step
* to send them to next.
*
* It fails as `notEnabled` when the app's plan no longer includes Google
* sign-in, as after a downgrade.
*/
async function signInWithGoogle(credentials) {
	assertCanChange("auth.signInWithGoogle");
	const result = await makePlatform(sessionConfig().applicationId).signInWithGoogle(credentials);
	if (!result.ok) {
		if (isUserLimitReached(result)) return authError("userLimitReached", result.message);
		if (isAuthenticatorNotInPlan(result)) return authError("secondFactorNotEnabled", result.message);
		if (isNotInPlan(result)) return authError("notEnabled", result.message);
		if (result.status === 429) return authError("tooManyAttempts", result.message);
		if (result.status === 400 && result.message.startsWith("Emails with ") && result.message.endsWith(" domain is not allowed to signup.")) return authError("emailDomainNotAllowed", result.message);
		if (result.status === 400 || result.status === 401) return authError("invalidCredentials", result.message);
		if (result.status >= 500) panic(`Expected Google sign-in to succeed, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID and that the app allows Google sign-in.`);
	}
	if (result.data.status === "MFA_REQUIRED") {
		const { mfa } = result.data;
		assert(mfa, "Expected a challenge from Google sign-in, but got none");
		writeCookies([makePendingAuthCookie(mfa.challengeToken)]);
		return {
			success: true,
			data: {
				status: "authenticatorRequired",
				step: mfa.action === "VERIFICATION_REQUIRED" ? "verify" : mfa.action === "SETUP_REQUIRED" ? "setup" : "setupOptional"
			}
		};
	}
	const { session } = result.data;
	assert(session, "Expected a session from Google sign-in, but got none");
	writeCookies([...makeSessionTokenCookie(session.jwt), makeSessionDataCookie({ user: session.user }, session.jwt)]);
	clearPendingAuth();
	return {
		success: true,
		data: {
			status: "signedIn",
			user: session.user
		}
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/profile.js
/**
* Changes the signed-in visitor's own name, photo, or both. A field left out
* stays as it is. {@link removeAvatar} removes the photo.
*
* The photo can change only where `user.avatarEditable` is true. Elsewhere a
* photo answers `avatarNotSupported`, so hide the photo controls instead.
*
* Answers with the visitor as they are now, without `properties`. The page keeps showing what it
* loaded until its route context loads again, so call `router.invalidate()`
* after a success.
*
* A bad name answers `invalidName`. A photo the platform refuses, sent alone,
* answers `invalidPhoto`. When a name and a photo are sent together, a refusal
* answers `invalidName`.
*
* @example
* const result = await auth.updateProfile({ fullName: 'Ann Lee' })
* const result = await auth.updateProfile({ avatar: file })
*/
async function updateProfile(changes) {
	assertCanChange("auth.updateProfile");
	assert(changes.fullName !== void 0 || changes.avatar !== void 0, "updateProfile needs a name or a photo to change");
	const token = readSessionToken();
	if (token === null) return authError("notAuthenticated", "Nobody is signed in.");
	const form = new FormData();
	if (changes.fullName !== void 0) form.set("fullName", changes.fullName);
	if (changes.avatar) form.set("avatar", changes.avatar);
	const platform = makePlatform(sessionConfig().applicationId);
	const badRequest = changes.fullName === void 0 ? "invalidPhoto" : "invalidName";
	return answer(await platform.updateProfile(token, form), badRequest);
}
/**
* Removes the signed-in visitor's own photo. Like {@link updateProfile}, it
* works only where `user.avatarEditable` is true, and answers with the visitor
* as they are now, without `properties`.
*
* @example
* const result = await auth.removeAvatar()
*/
async function removeAvatar() {
	assertCanChange("auth.removeAvatar");
	const token = readSessionToken();
	if (token === null) return authError("notAuthenticated", "Nobody is signed in.");
	return answer(await makePlatform(sessionConfig().applicationId).removeAvatar(token), "invalidPhoto");
}
function answer(result, badRequest) {
	if (!result.ok) {
		switch (result.status) {
			case 400: return authError(badRequest, result.message);
			case 401: return authError("notAuthenticated", result.message);
			case 409: return authError("avatarNotSupported", result.message);
			case 413: return authError("fileTooLarge", result.message);
			case 415: return authError("notAnImage", result.message);
			case 429: return authError("tooManyAttempts", result.message);
		}
		if (result.status >= 500) panic(`Expected the profile to update, but got ${result.status}: ` + result.message);
		throw new Error(`${result.message}. Check SOFTR_APPLICATION_ID.`);
	}
	clearSessionData();
	return {
		success: true,
		data: result.data
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/current-user-row.js
/**
* The signed-in visitor's own row of the Users table, found by email, or null when they are signed out
* or the table holds no row for them. For a "mine" filter, an owner set on create, or a page scoped to
* what the visitor owns: the row's id is what a link to Users holds.
*
* @example
* const me = await auth.currentUserRow(context.user, usersQuery, 'email')
* if (me === null) return []
* return ds.list(tasks).where((q) => q.assignee.isOneOf([me.id]))
*/
async function currentUserRow(user, usersQuery, email) {
	if (user === null) return null;
	return (await listRecords(usersQuery).where(() => makeChain(email).is(user.email)).limit(1)).records[0] ?? null;
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/server.js
/**
* Server-only auth methods, should be called from the app's own `createServerFn` handlers.
*/
var auth = {
	signIn,
	signOut,
	signUp,
	confirmSignUp,
	signInMethod,
	sendSignInCode,
	signInWithCode,
	signInWithGoogle,
	signInWithMagicLink,
	discoverSso,
	requestPasswordReset,
	checkPasswordLink,
	setPasswordWithLink,
	startAuthenticatorSetup,
	confirmAuthenticatorSetup,
	skipAuthenticatorSetup,
	verifyAuthenticator,
	sendAuthenticatorResetCode,
	resetAuthenticator,
	removeAuthenticator,
	verifyEmailCode,
	resendEmailCode,
	settings,
	updateProfile,
	removeAvatar,
	currentUserRow
};
z.object({
	url: z.string(),
	type: z.string().nullish(),
	thumbnails: z.array(z.object({
		size: z.string(),
		url: z.string()
	})).optional()
});
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/search-engines.js
/** The sitemap protocol's limit for one file. */
var MAX_ENTRIES = 5e4;
/** How long a sitemap stays cached before the next request builds it again. */
var CACHE_SECONDS = 86400;
/** App workers cannot use the default cache, so the sitemap has a named cache of its own. */
var CACHE_NAME = "softr-sitemap";
var TRAINING_CRAWLERS = [
	["Amazonbot"],
	["Applebot-Extended"],
	["Bytespider"],
	["CCBot"],
	["ClaudeBot"],
	["Diffbot"],
	["Google-Extended"],
	["GPTBot"],
	["omgili"],
	["anthropic-ai"],
	["Claude-Web"],
	["cohere-ai"],
	["MistralAI-Training"],
	["meta-externalagent"],
	["GoogleOther"],
	["AwarioSmartBot", "AwarioRssBot"],
	["Google-CloudVertexBot"],
	["QualifiedBot"],
	["Cotoyogi"],
	["ICC-Crawler"],
	["atlassian-bot"],
	["FishBot"],
	["BorderxBot"],
	["NavuBot"],
	["WARDBot"],
	["magpie-crawler"],
	["KimiBot"],
	["CitibotSiteCrawler"]
];
/**
* Answers `/robots.txt`: search engines may crawl the app, AI training crawlers
* may not, and the `Sitemap:` line points to the app's `/sitemap.xml`. An
* app's own `public/robots.txt` wins over this route.
*
* @example
* // src/routes/robots[.]txt.ts
* export const Route = createFileRoute("/robots.txt")({
*   server: { handlers: { GET: robotsTxt() } },
* })
*/
function robotsTxt() {
	return () => {
		const groups = [
			"User-agent: *\nContent-Signal: search=yes,ai-train=no,use=reference\nAllow: /",
			...TRAINING_CRAWLERS.map((agents) => `${agents.map((agent) => `User-agent: ${agent}`).join("\n")}\nDisallow: /`),
			`Sitemap: ${visitorOrigin()}/sitemap.xml`
		];
		return new Response(`${groups.join("\n\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
	};
}
/**
* Answers `/sitemap.xml` with the app's public pages and one page per public
* record. It reads the records as a signed-out visitor and keeps the file for
* a day, so search engines get only public records and the datasource is read
* at most once a day per region. A new publish starts a new file.
*
* Without `pages`, it lists each page that every visitor can open, from the
* app's routes: a page whose `guardRoute` and those of its layouts admit
* signed-out and signed-in visitors, with no path parameter, and that does not
* turn `searchEngineIndexing` off. A page whose `beforeLoad` is not
* `guardRoute` alone, such as one that calls `assertRouteAccess`, is left out.
* So is a page whose `searchEngineIndexing` is a function, because the
* sitemap cannot know what it gives for each record.
* A record path is then listed only when its page passes the same check.
*
* @example
* // src/routes/sitemap[.]xml.ts
* export const Route = createFileRoute("/sitemap.xml")({
*   server: {
*     handlers: {
*       GET: sitemapXml({
*         records: [{
*           query: bikesQuery,
*           path: (bike) => `/bikes/${bike.id}`,
*           lastModified: (bike) => bike.fields.updatedAt ?? bike.fields.createdAt,
*         }],
*       }),
*     },
*   },
* })
*/
function sitemapXml(sources) {
	return async () => {
		const origin = visitorOrigin();
		const cache = typeof caches !== "undefined" ? await caches.open(CACHE_NAME) : null;
		const key = new Request(`${origin}/sitemap.xml?build=mxneejqd`);
		const stored = await cache?.match(key);
		if (stored !== void 0) return new Response(stored.body, stored);
		let pages = sources.pages;
		let router = null;
		if (pages === void 0) {
			const routes = await getRouterInstance();
			pages = Object.keys(routes.routesByPath).filter((path) => !/[$*]/.test(path) && opensToEveryone(routes, path));
			router = routes;
		}
		const entries = pages.map((path) => ({ path }));
		for (const { query, path, lastModified } of sources.records ?? []) {
			if (entries.length >= MAX_ENTRIES) break;
			const { records } = await asSignedOutVisitor(async () => await exportRecords(query).limit(MAX_ENTRIES - entries.length));
			for (const record of records) {
				const recordPath = path(record);
				if (router !== null && !opensToEveryone(router, recordPath)) continue;
				const changed = lastModified?.(record);
				const date = changed instanceof Date ? changed : typeof changed === "string" && changed !== "" ? new Date(changed) : void 0;
				entries.push({
					path: recordPath,
					lastModified: date === void 0 || Number.isNaN(date.getTime()) ? void 0 : date.toISOString()
				});
			}
		}
		const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.slice(0, MAX_ENTRIES).map(({ path, lastModified }) => {
			assert(path.startsWith("/"), `A sitemap path starts with "/", got "${path}"`);
			return `  <url><loc>${(origin + path.toWellFormed().replace(/[^\x21-\x7e]+/g, encodeURI)).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)}</loc>${lastModified === void 0 ? "" : `<lastmod>${lastModified}</lastmod>`}</url>`;
		}).join("\n")}\n</urlset>\n`;
		const response = new Response(xml, { headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": `max-age=${CACHE_SECONDS}`
		} });
		if (cache !== null) await cache.put(key, response.clone());
		return response;
	};
}
/** The address the visitor opened the app at, as `softrAuthMiddleware` resolved it for this request. */
function visitorOrigin() {
	return requireDefined(readSoftrContext().origin, "softrAuthMiddleware sets the origin on every request");
}
/**
* True when `path` is a page that every visitor can open and search engines may list. Its route renders a page, and
* each guard from the root down admits signed-out and signed-in visitors, with no custom group. The nearest page that
* sets `searchEngineIndexing` sets it to `true`, or no page sets it. A function value is not known here, so it leaves the
* page out.
*
* A `beforeLoad` that is not a guard checks access in a way this cannot read, so its page is left out. A missing page
* is the safe mistake.
*/
function opensToEveryone(router, path) {
	const [branch, params, route] = router.getMatchedRoutes(path);
	if (route === void 0 || params["**"] !== void 0) return false;
	if (route.options.component === void 0 && route.lazyFn === void 0) return false;
	let indexing;
	for (const { isRoot, options } of branch) {
		const page = guardedPageOf(options.beforeLoad);
		if (page === void 0) {
			if (options.beforeLoad !== void 0 && !isRoot) return false;
			continue;
		}
		const { userGroupTypes, customGroups = [] } = page.visibility;
		const audiences = userGroupTypes;
		if (!audiences.includes("NON_LOGGED_IN_USERS") || !audiences.includes("LOGGED_IN_USERS") || customGroups.length > 0) return false;
		indexing = page.searchEngineIndexing ?? indexing;
	}
	return indexing === void 0 || indexing === true;
}
export { sitemapXml as n, auth as r, robotsTxt as t };
