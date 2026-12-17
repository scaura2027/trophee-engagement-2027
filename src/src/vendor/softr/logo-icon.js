import icon from "virtual:softr/logo-icon";

//#region src/logo-icon.ts
/**
* The Lucide icon `logo.icon` in softr.json names, or "layers" when Lucide has none by that name.
* It is picked when the app builds, so it renders on the server and only that icon ships.
*/
const LogoIcon = icon;

//#endregion
export { LogoIcon };