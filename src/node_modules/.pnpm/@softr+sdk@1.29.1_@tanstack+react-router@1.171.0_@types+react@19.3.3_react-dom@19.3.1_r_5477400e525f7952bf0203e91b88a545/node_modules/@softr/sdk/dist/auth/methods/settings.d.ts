import { AuthSettings } from "../platform.js";

//#region src/auth/methods/settings.d.ts

/**
 * How visitors may sign in and sign up to this app, as configured in Studio.
 * A login or sign-up page renders only the methods it lists.
 */
declare function settings(): Promise<AuthSettings>;
//#endregion
export { settings };