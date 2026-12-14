//#region src/timezone.d.ts
declare function useTimezoneCookie(): void;
/** @deprecated `SoftrProvider` runs it. Remove the call when the app renders `SoftrProvider`. */
declare const useUserTimezone: typeof useTimezoneCookie;
//#endregion
export { useUserTimezone };