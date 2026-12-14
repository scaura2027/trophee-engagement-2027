import { n as createMiddleware, p as isPromise, t as createCsrfMiddleware } from "../server.js";
import { l as softrAuthMiddleware } from "./dist-C4oo2NuT.js";
// node_modules/.pnpm/@tanstack+start-client-core@1.170.40/node_modules/@tanstack/start-client-core/dist/esm/createStart.js
function dedupeSerializationAdapters(deduped, serializationAdapters) {
	for (let i = 0, len = serializationAdapters.length; i < len; i++) {
		const current = serializationAdapters[i];
		if (!deduped.has(current)) {
			deduped.add(current);
			if (current.extends) dedupeSerializationAdapters(deduped, current.extends);
		}
	}
}
function dedupeOptions(options) {
	if (options.serializationAdapters) {
		const deduped = /* @__PURE__ */ new Set();
		dedupeSerializationAdapters(deduped, options.serializationAdapters);
		options.serializationAdapters = Array.from(deduped);
	}
	return options;
}
var createStart = (getOptions) => {
	return {
		getOptions: () => {
			const options = getOptions();
			return isPromise(options) ? Promise.resolve(options).then(dedupeOptions) : dedupeOptions(options);
		},
		createMiddleware
	};
};
// src/lib/plain-validation-errors.ts
/**
* When a server function refuses its input, TanStack Start throws an error
* whose message is the list of issues as JSON. This keeps only the first
* issue's message, so a form can show the error as it is. The full list,
* with the field each issue is about, stays in the server log.
*/
var plainValidationErrors = createMiddleware({ type: "function" }).server(async ({ next }) => {
	try {
		return await next();
	} catch (error) {
		const plain = toPlainError(error);
		if (plain !== error) console.error(error);
		throw plain;
	}
});
function toPlainError(error) {
	if (!(error instanceof Error)) return error;
	const message = firstIssueMessage(error.message);
	return message === void 0 ? error : new Error(message);
}
function firstIssueMessage(text) {
	let issues;
	try {
		issues = JSON.parse(text);
	} catch {
		return;
	}
	if (!Array.isArray(issues)) return void 0;
	const first = issues[0];
	if (typeof first !== "object" || first === null) return void 0;
	if (!("message" in first) || !("path" in first)) return void 0;
	if (!Array.isArray(first.path)) return void 0;
	return typeof first.message === "string" ? first.message : void 0;
}
// src/start.ts
var startInstance = createStart(() => ({
	requestMiddleware: [createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" }), softrAuthMiddleware()],
	functionMiddleware: [plainValidationErrors]
}));
export { startInstance };
