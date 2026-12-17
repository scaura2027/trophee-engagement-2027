import { rootRouteId, useRouteContext } from "@tanstack/react-router";
import { createElement } from "react";

//#region src/template-demo.ts
const TEMPLATE_DEMO_CODE = "TEMPLATE_DEMO_ACTION_RESTRICTED";
const TEMPLATE_DEMO_MESSAGE = "This action is not available in a template demo.";
/** Whether a Softr error body is a template demo's refusal. The platform names it `code`, the datasource API `errorCode`. */
function isTemplateDemoRefusal(body) {
	if (typeof body !== "object" || body === null) return false;
	return ("code" in body ? body.code : "errorCode" in body ? body.errorCode : void 0) === TEMPLATE_DEMO_CODE;
}
function templateDemoError() {
	return new Error(TEMPLATE_DEMO_MESSAGE);
}
async function throwIfTemplateDemoRefusal(response) {
	if (response.status !== 403) return;
	if (isTemplateDemoRefusal(await response.clone().json().catch(() => null))) throw templateDemoError();
}
/** The refusal spelled out as a plain answer, for a caller that reads the response itself rather than a server function's error. */
function templateDemoRefusalResponse() {
	return new Response(JSON.stringify({ code: TEMPLATE_DEMO_CODE }), {
		status: 403,
		headers: { "Content-Type": "application/json" }
	});
}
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
function isTemplateDemoError(error) {
	return error instanceof Error && error.message === TEMPLATE_DEMO_MESSAGE;
}
/**
* True when the app runs as a template's live demo.
*
* Requires the root route to resolve `getSoftrContext`.
*/
function useIsTemplateDemo() {
	return useRouteContext({
		from: rootRouteId,
		select: (context) => context.templateDemo === true
	});
}
/**
* Tells visitors they are in a template's live demo. Renders nothing in any
* other app, so it can stay in the root layout.
*/
function TemplateDemoBanner() {
	if (!useIsTemplateDemo()) return null;
	return createElement("div", {
		role: "status",
		style: bannerStyle,
		"data-softr-template-demo-banner": ""
	}, "This is a template demo. Changes are reset regularly, and some actions are turned off.");
}
const bannerStyle = {
	padding: "6px 12px",
	textAlign: "center",
	fontSize: 13,
	lineHeight: "20px",
	background: "#111827",
	color: "#ffffff"
};

//#endregion
export { TemplateDemoBanner, isTemplateDemoError, isTemplateDemoRefusal, templateDemoError, templateDemoRefusalResponse, throwIfTemplateDemoRefusal, useIsTemplateDemo };