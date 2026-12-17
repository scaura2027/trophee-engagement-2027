import { ComponentType, SVGProps } from "react";

//#region src/logo-icon.d.ts
/** What the logo's icon takes: a Lucide icon's props. */
type LogoIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
};
/**
 * The Lucide icon `logo.icon` in softr.json names, or "layers" when Lucide has none by that name.
 * It is picked when the app builds, so it renders on the server and only that icon ships.
 */
declare const LogoIcon: ComponentType<LogoIconProps>;
//#endregion
export { LogoIcon, LogoIconProps };