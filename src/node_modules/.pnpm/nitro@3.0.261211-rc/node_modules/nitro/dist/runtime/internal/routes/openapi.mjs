import { defineHandler } from "h3";
import { joinURL } from "../../_libs/ufo.mjs";
import { defu } from "../../_libs/defu.mjs";
import { handlersMeta } from "#nitro/virtual/routing-meta";
import { useRuntimeConfig } from "../runtime-config.mjs";
var openapi_default = defineHandler((event) => {
	const runtimeConfig = useRuntimeConfig();
	const base = runtimeConfig.app?.baseURL;
	const url = joinURL(new URL(event.req.url).origin, base);
	const meta = {
		title: "Nitro Server Routes",
		...runtimeConfig.nitro?.openAPI?.meta
	};
	const { paths, globals: { components, ...globalsRest } } = getHandlersMeta();
	const extensible = Object.fromEntries(Object.entries(globalsRest).filter(([key]) => key.startsWith("x-")));
	return {
		openapi: "3.1.0",
		info: {
			title: meta?.title,
			version: meta?.version || "1.0.0",
			description: meta?.description
		},
		servers: [{
			url,
			...import.meta.dev ? { description: "Local Development Server" } : {},
			variables: {}
		}],
		paths,
		components,
		...extensible
	};
});
function getHandlersMeta() {
	const paths = {};
	let globals = {};
	for (const h of handlersMeta) {
		const { route, parameters } = normalizeRoute(h.route || "");
		const tags = defaultTags(h.route || "");
		const method = (h.method || "get").toLowerCase();
		const { $global, ...openAPI } = h.meta?.openAPI || {};
		const item = { [method]: {
			tags,
			responses: { 200: { description: "OK" } },
			...openAPI,
			parameters: mergeParameters(parameters, openAPI.parameters)
		} };
		if ($global) globals = defu($global, globals);
		if (paths[route] === void 0) paths[route] = item;
		else if (!(h.ws && paths[route][method])) Object.assign(paths[route], item);
	}
	return {
		paths,
		globals
	};
}
function normalizeRoute(_route) {
	const parameters = [];
	let anonymousCtr = 0;
	const route = _route.replace(/\\.|:(\w+)(?:\(\.\*\))?/g, (m, name) => name ? `{${name}}` : m).replace(/\/(\*)\//g, () => `/{param${++anonymousCtr}}/`).replace(/\*\*{/, "{").replace(/\/(\*\*)$/g, () => `/{*param${++anonymousCtr}}`);
	const paramMatches = route.matchAll(/{(\*?\w+)}/g);
	for (const match of paramMatches) {
		const name = match[1];
		if (!parameters.some((p) => p.name === name)) parameters.push({
			name,
			in: "path",
			required: true,
			schema: { type: "string" }
		});
	}
	return {
		route: route.replace(/\\(.)/g, (_, c) => c === "{" ? "%7B" : c === "}" ? "%7D" : c),
		parameters
	};
}
function defaultTags(route) {
	const tags = [];
	if (route.startsWith("/api/")) tags.push("API Routes");
	else if (route.startsWith("/_")) tags.push("Internal");
	else tags.push("App Routes");
	return tags;
}
function mergeParameters(inferred, configured) {
	if (!configured?.length) return inferred;
	return [...inferred.filter((p) => !configured.some((c) => "name" in c && c.name === p.name && c.in === p.in)), ...configured];
}
export { openapi_default as default };
