import { useIdleSignOut } from "./auth/idle-timeout.js";
import { useTimezoneCookie } from "./timezone.js";

//#region src/provider.tsx
/**
* Wires the app into the Softr runtime, so it reacts to the platform and its settings without extra code.
*
* Wrap the app with it once, in the root route's document component.
*
* @example
* <body>
*   <SoftrProvider>{children}</SoftrProvider>
*   <Scripts />
* </body>
*/
function SoftrProvider({ children }) {
	useTimezoneCookie();
	useIdleSignOut();
	return children;
}

//#endregion
export { SoftrProvider };