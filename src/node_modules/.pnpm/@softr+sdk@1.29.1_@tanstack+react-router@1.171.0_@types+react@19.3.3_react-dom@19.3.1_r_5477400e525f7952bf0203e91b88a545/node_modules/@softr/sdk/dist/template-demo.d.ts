import * as react9 from "react";
import { CSSProperties } from "react";

//#region src/template-demo.d.ts

/**
 * True for the error thrown when the app runs as a template's live demo and the
 * demo turns the call off: AI, workflows, emails, uploads, or a change to the
 * visitor's account. Its message is written for the visitor, so show it as is.
 *
 * It matches on the message, because on its way to the browser a server
 * function's error keeps nothing else.
 *
 * @example
 * catch (error) {
 *   toast.error(isTemplateDemoError(error) ? error.message : "Could not send the email")
 * }
 */
declare function isTemplateDemoError(error: unknown): error is Error;
/**
 * True when the app runs as a template's live demo.
 *
 * Requires the root route to resolve `getSoftrContext`.
 */
declare function useIsTemplateDemo(): boolean;
/**
 * Tells visitors they are in a template's live demo. Renders nothing in any
 * other app, so it can stay in the root layout.
 */
declare function TemplateDemoBanner(): react9.DetailedReactHTMLElement<{
  role: "status";
  style: CSSProperties;
  "data-softr-template-demo-banner": string;
}, HTMLElement> | null;
//#endregion
export { TemplateDemoBanner, isTemplateDemoError, useIsTemplateDemo };