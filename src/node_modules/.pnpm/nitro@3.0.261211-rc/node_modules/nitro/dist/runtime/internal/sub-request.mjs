import { toRequest } from "h3";
function createSubRequest(resource, init, context) {
	const req = toRequest(resource, init);
	const parent = getParentRequest(context);
	if (!parent) {
		req.context = {
			...req.context,
			...context
		};
		return req;
	}
	req.context = {
		...req.context,
		...context.context ?? parent.context
	};
	if (req === resource) return req;
	if (parent.runtime) {
		const { node: _node, ...runtime } = parent.runtime;
		req.runtime = runtime;
	}
	if (parent.waitUntil) req.waitUntil = parent.waitUntil;
	if (parent.ip !== void 0) req.ip = parent.ip;
	return req;
}
function extendFetchContext(context, extra) {
	const parent = getParentRequest(context);
	if (!parent) return {
		...context,
		...extra
	};
	return {
		req: parent,
		context: {
			...context.context ?? parent.context,
			...extra
		}
	};
}
function getParentRequest(context) {
	if (context instanceof Request) return context;
	const req = context?.req;
	return req instanceof Request ? req : void 0;
}
export { createSubRequest, extendFetchContext };
