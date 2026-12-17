import { Logo } from "./softr-config.schema.js";

//#region src/softr-config.d.ts

/** The app's logo, as `logo` in softr.json sets it. An app without the key gets the "layers" icon. */
declare function getLogo(): Logo;
//#endregion
export { getLogo };