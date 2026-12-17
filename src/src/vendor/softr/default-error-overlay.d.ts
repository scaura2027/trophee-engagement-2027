import * as react8 from "react";

//#region src/default-error-overlay.d.ts
type Props = {
  error: unknown;
  reset?: () => void;
};
declare function DefaultErrorOverlay({
  error,
  reset
}: Props): react8.JSX.Element;
//#endregion
export { DefaultErrorOverlay };