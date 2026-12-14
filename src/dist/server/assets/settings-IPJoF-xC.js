import { m as panic, n as makePlatform, u as sessionConfig } from "./context-CwKR0ONu.js";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/auth/methods/settings.js
/**
* How visitors may sign in and sign up to this app, as configured in Studio.
* A login or sign-up page renders only the methods it lists.
*/
async function settings() {
	const result = await makePlatform(sessionConfig().applicationId).authSettings();
	if (!result.ok) panic(`Expected the auth settings, but got ${result.status}: ${result.message}`);
	return result.data;
}
export { settings as t };
