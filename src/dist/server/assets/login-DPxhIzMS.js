import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import { r as auth } from "./server-C6W9B2zZ.js";
import { d as notInPlanMessage, f as secondFactorNotInPlanMessage, m as userLimitMessage } from "./auth-HUkcmkAF.js";
// src/routes/_auth/login.tsx?tss-serverfn-split
var signIn_createServerFn_handler = createServerRpc({
	id: "b77d428d3ffb3af513f6c0d5c188af715f8b68142f5a1afee75bd44d9cea4b17",
	name: "signIn",
	filename: "src/routes/_auth/login.tsx"
}, (opts) => signIn.__executeServer(opts));
var signIn = createServerFn({ method: "POST" }).validator(z.object({
	email: z.string(),
	password: z.string()
})).handler(signIn_createServerFn_handler, async ({ data }) => {
	const result = await auth.signIn(data);
	if (!result.success) switch (result.error.code) {
		case "invalidCredentials": return { message: "Mot de passe incorrect." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: notInPlanMessage };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "userLimitReached": return { message: userLimitMessage };
		default: return { message: "La connexion a échoué. Réessayez." };
	}
	return {
		message: null,
		outcome: result.data
	};
});
var findSignInStep_createServerFn_handler = createServerRpc({
	id: "0ab8aa0a43bd6fc9f06724899ec27a9022b949f19e26a400874882e8a7cf6d18",
	name: "findSignInStep",
	filename: "src/routes/_auth/login.tsx"
}, (opts) => findSignInStep.__executeServer(opts));
var findSignInStep = createServerFn({ method: "POST" }).validator(z.object({ email: z.string() })).handler(findSignInStep_createServerFn_handler, async ({ data }) => {
	const result = await auth.signInMethod(data);
	if (!result.success) switch (result.error.code) {
		case "invalidDetails": return { message: "Adresse email invalide." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		default: return { message: "Impossible de vérifier cet email. Réessayez." };
	}
	const { account, methods, passwordSet } = result.data;
	if (account === "none") return { message: "Aucun compte n’existe pour cet email." };
	if (account === "deactivated") return { message: "Ce compte est désactivé." };
	switch (methods[0]) {
		case "password": return passwordSet ? {
			message: null,
			step: "password"
		} : {
			message: "Ce compte n’a pas encore de mot de passe.",
			setPassword: true
		};
		case "emailCode": return {
			message: null,
			step: "code"
		};
		case "google": return { message: "Ce compte se connecte avec Google." };
		case "sso": return { message: "Ce compte se connecte avec SSO." };
		default: return { message: "Ce compte ne peut pas se connecter ici." };
	}
});
var sendSignInCode_createServerFn_handler = createServerRpc({
	id: "a3eb1681669b00be0f00a2375da8640162126b7eb5d8b30e427a13dc1dab84bb",
	name: "sendSignInCode",
	filename: "src/routes/_auth/login.tsx"
}, (opts) => sendSignInCode.__executeServer(opts));
var sendSignInCode = createServerFn({ method: "POST" }).validator(z.object({ email: z.string() })).handler(sendSignInCode_createServerFn_handler, async ({ data }) => {
	const result = await auth.sendSignInCode(data);
	if (!result.success) switch (result.error.code) {
		case "invalidDetails": return { message: "Adresse email invalide." };
		case "noAccount": return { message: "Aucun compte n’existe pour cet email." };
		case "accountDeactivated": return { message: "Ce compte est désactivé." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: notInPlanMessage };
		default: return { message: "Impossible d’envoyer le code. Réessayez." };
	}
	return { message: null };
});
var signInWithCode_createServerFn_handler = createServerRpc({
	id: "2d71f795c3d5309c48d2f7e81a1415e3ab15ea86f4afc0973b9e5e4ee84fe8fb",
	name: "signInWithCode",
	filename: "src/routes/_auth/login.tsx"
}, (opts) => signInWithCode.__executeServer(opts));
var signInWithCode = createServerFn({ method: "POST" }).validator(z.object({
	email: z.string(),
	code: z.string()
})).handler(signInWithCode_createServerFn_handler, async ({ data }) => {
	const result = await auth.signInWithCode(data);
	if (!result.success) switch (result.error.code) {
		case "invalidCode": return { message: "Ce code n'est pas valable. Réessayez." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: notInPlanMessage };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "userLimitReached": return { message: userLimitMessage };
		default: return { message: "La connexion a échoué. Réessayez." };
	}
	return {
		message: null,
		outcome: result.data
	};
});
var verifyEmailCode_createServerFn_handler = createServerRpc({
	id: "f8e954da5140349bb1251c4d471e89adf8535d1baa53f3a4957ff1d74d172794",
	name: "verifyEmailCode",
	filename: "src/routes/_auth/login.tsx"
}, (opts) => verifyEmailCode.__executeServer(opts));
var verifyEmailCode = createServerFn({ method: "POST" }).validator(z.object({ code: z.string() })).handler(verifyEmailCode_createServerFn_handler, async ({ data }) => {
	const result = await auth.verifyEmailCode(data);
	if (!result.success) switch (result.error.code) {
		case "invalidCode": return { message: "Ce code n'est pas valable. Réessayez ou reconnectez-vous." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "notEnabled": return { message: notInPlanMessage };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "userLimitReached": return { message: userLimitMessage };
		default: return { message: "Impossible de vérifier ce code. Réessayez." };
	}
	return {
		message: null,
		outcome: result.data
	};
});
var resendEmailCode_createServerFn_handler = createServerRpc({
	id: "205c88cb3ab228979e6bc435eada31bd27ca639b66f2453b09b399d40971a98f",
	name: "resendEmailCode",
	filename: "src/routes/_auth/login.tsx"
}, (opts) => resendEmailCode.__executeServer(opts));
var resendEmailCode = createServerFn({ method: "POST" }).handler(resendEmailCode_createServerFn_handler, async () => {
	const result = await auth.resendEmailCode();
	if (!result.success) switch (result.error.code) {
		case "notEnabled": return { message: notInPlanMessage };
		case "secondFactorNotEnabled": return { message: secondFactorNotInPlanMessage };
		case "notAuthenticated": return { message: "Ce code a expiré. Reconnectez-vous." };
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		default: return { message: "Impossible d’envoyer le code. Réessayez." };
	}
	return { message: null };
});
export { findSignInStep_createServerFn_handler, resendEmailCode_createServerFn_handler, sendSignInCode_createServerFn_handler, signInWithCode_createServerFn_handler, signIn_createServerFn_handler, verifyEmailCode_createServerFn_handler };
