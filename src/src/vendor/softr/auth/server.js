import { settings } from "./methods/settings.js";
import { confirmAuthenticatorSetup, removeAuthenticator, resetAuthenticator, sendAuthenticatorResetCode, skipAuthenticatorSetup, startAuthenticatorSetup, verifyAuthenticator } from "./methods/authenticator.js";
import { sendSignInCode, signInWithCode } from "./methods/code.js";
import { resendEmailCode, verifyEmailCode } from "./methods/emailCode2fa.js";
import { signInWithMagicLink } from "./methods/magicLink.js";
import { signIn, signOut } from "./methods/password.js";
import { checkPasswordLink, requestPasswordReset, setPasswordWithLink } from "./methods/passwordLink.js";
import { signInMethod } from "./methods/signInMethod.js";
import { discoverSso } from "./methods/sso.js";
import { confirmSignUp, signUp } from "./methods/signup.js";
import { signInWithGoogle } from "./methods/social.js";
import { removeAvatar, updateProfile } from "./methods/profile.js";
import { currentUserRow } from "./current-user-row.js";
import "@tanstack/react-start/server-only";

//#region src/auth/server.ts
/**
* Server-only auth methods, should be called from the app's own `createServerFn` handlers.
*/
const auth = {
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

//#endregion
export { auth };