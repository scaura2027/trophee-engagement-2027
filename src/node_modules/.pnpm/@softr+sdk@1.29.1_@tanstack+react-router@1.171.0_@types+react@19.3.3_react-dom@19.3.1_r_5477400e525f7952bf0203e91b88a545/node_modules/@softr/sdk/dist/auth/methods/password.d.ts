import { User } from "../user.js";
import { AuthError, Result } from "./utils.js";

//#region src/auth/methods/password.d.ts

/**
 * Signs a visitor in with an email and password.
 *
 * A `signedIn` result means the visitor is signed in. An app that also asks for
 * an authenticator app answers `authenticatorRequired` instead, naming the step
 * to send them to next. An app that also asks for an emailed code answers
 * `emailCodeRequired`; `verifyEmailCode` finishes it.
 */
declare function signIn(credentials: {
  email: string;
  password: string;
}): Promise<Result<{
  status: "signedIn";
  user: User;
} | {
  status: "authenticatorRequired";
  /**
   * `verify`: they have an authenticator app and owe a code.
   * `setup`: the app requires one and they have none yet.
   * `setupOptional`: same, except they may skip it instead.
   */
  step: "verify" | "setup" | "setupOptional";
} | {
  status: "emailCodeRequired";
}, AuthError>>;
/**
 * Signs the visitor out.
 *
 * This ends **every** session that user has in this app, on every device. There
 * is no per-device sign-out. In a preview (Studio's preview, a template demo's
 * toolbar) it ends only this browser's session, since the user is shared.
 */
declare function signOut(): Promise<void>;
//#endregion
export { signIn, signOut };