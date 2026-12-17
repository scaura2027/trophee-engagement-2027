import { useEffect } from "react";

//#region src/timezone.ts
function useTimezoneCookie() {
	useEffect(() => {
		document.cookie = `user-timezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}; path=/`;
	}, []);
}
/** @deprecated `SoftrProvider` runs it. Remove the call when the app renders `SoftrProvider`. */
const useUserTimezone = useTimezoneCookie;

//#endregion
export { useTimezoneCookie, useUserTimezone };