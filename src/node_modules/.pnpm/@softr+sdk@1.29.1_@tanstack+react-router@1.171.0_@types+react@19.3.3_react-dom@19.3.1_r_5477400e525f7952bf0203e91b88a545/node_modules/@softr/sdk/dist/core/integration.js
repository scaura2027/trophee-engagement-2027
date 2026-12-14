import { fetch } from "../fetch.js";
import { assertCanChange, readSessionToken } from "../auth/session.js";
import { dsUrl, refererHeader } from "../datasource/record.js";

//#region src/core/integration.ts
async function integrationFetch(action, { params, query, headers = {}, body, signal } = {}) {
	if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
	const method = action.resource.method;
	if (method !== "GET" && method !== "HEAD") assertCanChange(`Integration "${action.id}"`);
	const payload = {
		method,
		url: buildUrl(action.resource.url, params, query),
		headers
	};
	if (body !== void 0) payload.body = body;
	return fetch(`${dsUrl(action.id)}/proxy`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"Authorization": `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify(payload),
		signal
	});
}
function buildUrl(template, params, query) {
	let url = params === void 0 ? template : template.replace(/\{(\w+)\}/g, (_, key) => {
		const value = params[key];
		return value !== void 0 ? encodeURIComponent(value) : `{${key}}`;
	});
	if (query !== void 0 && Object.keys(query).length > 0) url += `?${new URLSearchParams(query).toString()}`;
	return url;
}
function integrationCreateFetcher(action) {
	return (init) => integrationFetch(action, init);
}
const integration = { createFetcher: integrationCreateFetcher };

//#endregion
export { integration };