import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { r as auth } from "./server-C6W9B2zZ.js";
import { z } from "zod";
// src/components/auth.tsx?tss-serverfn-split
var userLimitMessage = "Le nombre maximal d’utilisateurs de l’application est atteint.";
var notInPlanMessage = "This sign-in method is not included in the app’s plan. Contact the app owner for help.";
var secondFactorNotInPlanMessage = "This sign-in step is not included in the app’s plan. Contact the app owner for help.";
var checkPasswordLink_createServerFn_handler = createServerRpc({
	id: "972e5b3a72385381c274dbaf93bc304524dfdfc74c6295acb4708399665d2d8f",
	name: "checkPasswordLink",
	filename: "src/components/auth.tsx"
}, (opts) => checkPasswordLink.__executeServer(opts));
var checkPasswordLink = createServerFn({ method: "POST" }).validator(z.object({ token: z.string() })).handler(checkPasswordLink_createServerFn_handler, async ({ data }) => {
	const result = await auth.checkPasswordLink(data);
	if (!result.success) return result.error.code === "userLimitReached" ? { name: "userLimitReached" } : { name: "expired" };
	return {
		name: "password",
		email: result.data.email
	};
});
var setPasswordWithLink_createServerFn_handler = createServerRpc({
	id: "dfc7f64e5d0b7325f6e83a85ac2be19b2a50c56bd42a9f026bb41bd240a41850",
	name: "setPasswordWithLink",
	filename: "src/components/auth.tsx"
}, (opts) => setPasswordWithLink.__executeServer(opts));
var setPasswordWithLink = createServerFn({ method: "POST" }).validator(z.object({
	token: z.string(),
	password: z.string()
})).handler(setPasswordWithLink_createServerFn_handler, async ({ data }) => {
	const result = await auth.setPasswordWithLink(data);
	if (!result.success) switch (result.error.code) {
		case "linkExpired": return {
			message: "Ce lien a expiré.",
			expired: true
		};
		case "invalidDetails": return { message: result.error.message };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: notInPlanMessage };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "userLimitReached": return { message: userLimitMessage };
		default: return { message: "Impossible de définir le mot de passe. Réessayez." };
	}
	return {
		message: null,
		outcome: result.data
	};
});
var GoogleClaims = z.object({
	email: z.string(),
	name: z.string().optional()
});
var signInWithGoogle_createServerFn_handler = createServerRpc({
	id: "309dce952fa3b54d53c820af22f69d75bc49635be588e2007ab8ac9b24f8b187",
	name: "signInWithGoogle",
	filename: "src/components/auth.tsx"
}, (opts) => signInWithGoogle.__executeServer(opts));
var signInWithGoogle = createServerFn({ method: "POST" }).validator(z.object({ token: z.string() })).handler(signInWithGoogle_createServerFn_handler, async ({ data }) => {
	const payload = z.string().parse(data.token.split(".")[1]);
	const claims = GoogleClaims.parse(JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))));
	const result = await auth.signInWithGoogle({
		email: claims.email,
		token: data.token,
		fullName: claims.name
	});
	if (!result.success) switch (result.error.code) {
		case "emailDomainNotAllowed": return { message: "You don't have the required email domain to join this application." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: "Google sign in is not available." };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "userLimitReached": return { message: userLimitMessage };
		default: return { message: "Google sign in failed. Try again." };
	}
	return {
		message: null,
		outcome: result.data
	};
});
var verifyAuthenticator_createServerFn_handler = createServerRpc({
	id: "b99c1005a4010e79d6e1a41503fb6f93bd15d08b08d69da82bf2c78efe803933",
	name: "verifyAuthenticator",
	filename: "src/components/auth.tsx"
}, (opts) => verifyAuthenticator.__executeServer(opts));
var verifyAuthenticator = createServerFn({ method: "POST" }).validator(z.union([z.object({ code: z.string() }), z.object({ backupCode: z.string() })])).handler(verifyAuthenticator_createServerFn_handler, async ({ data }) => {
	const result = await auth.verifyAuthenticator(data);
	if (!result.success) switch (result.error.code) {
		case "invalidCode": return { message: "code" in data ? "That code didn't work. Try again." : "That backup code isn't valid or was already used." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: notInPlanMessage };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "userLimitReached": return { message: userLimitMessage };
		default: return { message: "Could not check that code. Try again." };
	}
	return { message: null };
});
var startAuthenticatorSetup_createServerFn_handler = createServerRpc({
	id: "4b7d8892ec7b3857b7da1f56215726fdc42c969db16810a002c358874024c825",
	name: "startAuthenticatorSetup",
	filename: "src/components/auth.tsx"
}, (opts) => startAuthenticatorSetup.__executeServer(opts));
var startAuthenticatorSetup = createServerFn({ method: "POST" }).handler(startAuthenticatorSetup_createServerFn_handler, async () => {
	const result = await auth.startAuthenticatorSetup();
	if (!result.success) return { message: "Failed to start authenticator setup. Refresh and try again." };
	return {
		message: null,
		setup: result.data
	};
});
var confirmAuthenticatorSetup_createServerFn_handler = createServerRpc({
	id: "be19fa9e66e57d0e8bd548bf9de6b4d526aafa74d61f59f21dfd330d5c57d7d2",
	name: "confirmAuthenticatorSetup",
	filename: "src/components/auth.tsx"
}, (opts) => confirmAuthenticatorSetup.__executeServer(opts));
var confirmAuthenticatorSetup = createServerFn({ method: "POST" }).validator(z.object({ code: z.string() })).handler(confirmAuthenticatorSetup_createServerFn_handler, async ({ data }) => {
	const result = await auth.confirmAuthenticatorSetup(data);
	if (!result.success) switch (result.error.code) {
		case "invalidCode": return { message: "That code didn't work. Try again." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: notInPlanMessage };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "userLimitReached": return { message: userLimitMessage };
		default: return { message: "Could not finish setup. Try again." };
	}
	return {
		message: null,
		backupCodes: result.data.backupCodes
	};
});
var skipAuthenticatorSetup_createServerFn_handler = createServerRpc({
	id: "268f969525d06411862f6b0dffe4be8085ed5dda23c3ae5932f3db73491b8733",
	name: "skipAuthenticatorSetup",
	filename: "src/components/auth.tsx"
}, (opts) => skipAuthenticatorSetup.__executeServer(opts));
var skipAuthenticatorSetup = createServerFn({ method: "POST" }).handler(skipAuthenticatorSetup_createServerFn_handler, async () => {
	const result = await auth.skipAuthenticatorSetup();
	if (!result.success) return { message: result.error.code === "userLimitReached" ? userLimitMessage : result.error.code === "secondFactorNotEnabled" ? secondFactorNotInPlanMessage : result.error.code === "notEnabled" ? notInPlanMessage : "Could not skip setup. Try again." };
	return { message: null };
});
export { checkPasswordLink_createServerFn_handler, confirmAuthenticatorSetup_createServerFn_handler, setPasswordWithLink_createServerFn_handler, signInWithGoogle_createServerFn_handler, skipAuthenticatorSetup_createServerFn_handler, startAuthenticatorSetup_createServerFn_handler, verifyAuthenticator_createServerFn_handler };
