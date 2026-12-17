import { ReactNode } from "react";

//#region src/provider.d.ts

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
declare function SoftrProvider({
  children
}: {
  children: ReactNode;
}): ReactNode;
//#endregion
export { SoftrProvider };