import { hash, join, joinURL, withBase } from "../_build/common.mjs";
import { runtimeDir } from "#nitro/meta";
import { normalizeRoute } from "h3";
import { addRoute, createRouter, findAllRoutes, findRoute } from "rou3";
import { compileRouterToString } from "rou3/compiler";
const isGlobalMiddleware = (h) => !h.method && (!h.route || h.route === "/**");
function initNitroRouting(nitro) {
	const envConditions = new Set([
		nitro.options.dev ? "dev" : "prod",
		nitro.options.preset,
		nitro.options.preset === "nitro-prerender" ? "prerender" : void 0
	].filter(Boolean));
	const matchesEnv = (h) => {
		const envs = (Array.isArray(h.env) ? h.env : [h.env]).filter(Boolean);
		return envs.length === 0 || envs.some((env) => envConditions.has(env));
	};
	const routes = new Router(nitro.options.baseURL);
	const routeRules = new Router(nitro.options.baseURL, { normalize: false });
	const webSocketRoutes = new Router(nitro.options.baseURL);
	const globalMiddleware = [];
	const routedMiddleware = new Router(nitro.options.baseURL);
	const warnedShadows = /* @__PURE__ */ new Set();
	const sync = () => {
		routeRules._update(Object.entries(nitro.options.routeRules).map(([route, data]) => ({
			route,
			method: "",
			data: {
				...data,
				_route: route
			}
		})));
		const _routes = dedupeRoutes(nitro, {
			warned: warnedShadows,
			entries: [
				...Object.entries(nitro.options.routes).flatMap(([route, handler]) => {
					if (typeof handler === "string") handler = { handler };
					return {
						handler: {
							...handler,
							route,
							middleware: false
						},
						source: "routes"
					};
				}),
				...nitro.options.handlers.map((handler) => ({
					handler,
					source: "handlers"
				})),
				...nitro.scannedHandlers.map((handler) => ({
					handler,
					source: "scan"
				}))
			].filter(({ handler }) => handler && !handler.middleware && matchesEnv(handler))
		});
		if (nitro.options.serverEntry && nitro.options.serverEntry.handler) _routes.push({
			route: "/**",
			lazy: false,
			format: nitro.options.serverEntry.format,
			handler: nitro.options.serverEntry.handler
		});
		if (nitro.options.renderer?.handler) _routes.push({
			route: "/**",
			lazy: true,
			handler: nitro.options.renderer?.handler
		});
		routes._update(_routes.filter((h) => !h.ws).map((h) => ({
			...h,
			method: h.method || "",
			data: handlerWithImportHash(h)
		})), {
			merge: true,
			headFromGet: true
		});
		webSocketRoutes._update(_routes.filter((h) => h.ws).map((h) => ({
			...h,
			method: "",
			data: handlerWithImportHash(h)
		})));
		const _middleware = [...nitro.scannedHandlers, ...nitro.options.handlers].filter((h) => h && h.middleware && matchesEnv(h));
		if (nitro.options.serveStatic) _middleware.unshift({
			route: "/**",
			middleware: true,
			handler: join(runtimeDir, "internal/static")
		});
		else for (const asset of nitro.options.publicAssets) {
			if (asset.fallthrough || !asset.baseURL || asset.baseURL === "/") continue;
			_middleware.unshift({
				route: joinURL(asset.baseURL, ":path+"),
				method: "GET",
				middleware: true,
				handler: join(runtimeDir, "internal/static-missing")
			});
		}
		globalMiddleware.splice(0, globalMiddleware.length, ..._middleware.filter((h) => isGlobalMiddleware(h)).map((m) => handlerWithImportHash(m)));
		routedMiddleware._update(_middleware.filter((h) => !isGlobalMiddleware(h)).flatMap((h) => {
			const route = {
				...h,
				method: h.method || "",
				data: handlerWithImportHash(h)
			};
			return route.method.toUpperCase() === "GET" && h.head !== false ? [route, {
				...route,
				method: "HEAD"
			}] : [route];
		}));
	};
	nitro.routing = Object.freeze({
		sync,
		routes,
		webSocketRoutes,
		routeRules,
		globalMiddleware,
		routedMiddleware,
		hasRoute: (method, url) => nitro._devHasRoute ? nitro._devHasRoute(method, url) : matchNitroRoute(nitro, method, url).explicit
	});
}
function matchNitroRoute(nitro, method, url) {
	method = method.toUpperCase();
	const pathname = new URL(withBase(url, nitro.options.baseURL), "http://localhost").pathname;
	let match = nitro.routing.routes.match(method, pathname);
	if (method === "HEAD" && !(match && !Array.isArray(match) && match.method)) match = nitro.routing.routes.match("GET", pathname);
	const handlers = match ? Array.isArray(match) ? match : [match] : [];
	return {
		handlers,
		explicit: handlers.some((h) => h?.route && !isCatchAllRoute(h.route))
	};
}
function isCatchAllRoute(route) {
	return route === "/**" || route.startsWith("/**:") || /^\/:\w+\(\.\*\)$/.test(route);
}
function handlerWithImportHash(h) {
	const handler = h.handler.replace(/\\/g, "/");
	const id = (h.lazy ? "_lazy_" : "_") + hash(handler);
	return {
		...h,
		handler,
		_importHash: id
	};
}
function dedupeRoutes(nitro, opts) {
	const routes = [];
	const registered = /* @__PURE__ */ new Map();
	for (const { handler, source } of opts.entries) {
		if (!handler.route || handler.route === "/**") {
			routes.push(handler);
			continue;
		}
		const key = handler.ws ? `ws ${handler.route}` : `http ${handler.method?.toUpperCase() || ""} ${handler.route}`;
		const previous = registered.get(key);
		if (previous) {
			const message = `Route \`${key.split(" ").slice(1).join(" ").trim()}\` from ${sourceLabel(source)} (\`${handler.handler}\`) is shadowed by \`${previous.handler}\` and will not be registered.`;
			if (nitro.options.dev && !opts.warned.has(message)) {
				opts.warned.add(message);
				nitro.logger.warn(message);
			}
			continue;
		}
		registered.set(key, handler);
		routes.push(handler);
	}
	return routes;
}
function sourceLabel(source) {
	return source === "scan" ? "filesystem routing" : `\`${source}\` config`;
}
var Router = class {
	_routes;
	_router;
	_compiled;
	_baseURL;
	_normalize;
	constructor(baseURL, opts) {
		this._normalize = opts?.normalize !== false;
		this._update([]);
		this._baseURL = baseURL ? this._normalize ? normalizeRoute(baseURL) : baseURL : "";
		if (this._baseURL.endsWith("/")) this._baseURL = this._baseURL.slice(0, -1);
	}
	get routes() {
		return this._routes;
	}
	_update(routes, opts) {
		this._routes = routes;
		this._router = createRouter();
		this._compiled = void 0;
		const patterns = routes.map((route) => this._normalize ? normalizeRoute(route.route) : route.route);
		for (let i = 0; i < routes.length; i++) addRoute(this._router, routes[i].method, this._baseURL + patterns[i], routes[i].data);
		if (opts?.headFromGet) {
			const handled = new Set(patterns.filter((_, i) => routes[i].method.toUpperCase() === "HEAD"));
			for (let i = 0; i < routes.length; i++) {
				const route = routes[i];
				if (route.method.toUpperCase() !== "GET" || handled.has(patterns[i])) continue;
				handled.add(patterns[i]);
				if (route.head !== false) addRoute(this._router, "HEAD", this._baseURL + patterns[i], route.data);
			}
		}
		if (opts?.merge) mergeCatchAll(this._router, this._baseURL);
	}
	hasRoutes() {
		return this._routes.length > 0;
	}
	compileToString(opts) {
		if (this._compiled) return this._compiled;
		this._compiled = compileRouterToString(this._router, opts);
		if (this.routes.length === 1 && this.routes[0].route === "/**" && this.routes[0].method === "") {
			const data = (opts?.serialize || JSON.stringify)(this.routes[0].data);
			const base = this._baseURL;
			let retCode = `{data,params:w?{"0":w,_:w}:{}}`;
			if (opts?.matchAll) retCode = `[${retCode}]`;
			const guardCode = base ? `if(p!==${JSON.stringify(base)}&&!p.startsWith(${JSON.stringify(base + "/")})){return ${opts?.matchAll ? "[]" : "undefined"};}` : "";
			this._compiled = `/* @__PURE__ */ (() => {const data=${data};return ((_m, p)=>{${guardCode}if(p.charCodeAt(p.length-1)===47)p=p.slice(0,-1);const w=p.slice(${base.length + 1});return ${retCode};})})()`;
		}
		return this._compiled;
	}
	match(method, path) {
		return findRoute(this._router, method, this._lookupPath(path))?.data;
	}
	matchAll(method, path) {
		return findAllRoutes(this._router, method, this._lookupPath(path)).map((route) => route.data);
	}
	_lookupPath(path) {
		return this._normalize ? path : encodePattern(path);
	}
};
function mergeCatchAll(router, baseURL) {
	let node = router.root;
	for (const segment of baseURL.split("/")) {
		if (!segment) continue;
		node = node?.static?.[segment];
		if (!node) return;
	}
	const handlers = node?.wildcard?.methods?.[""];
	if (!handlers || handlers.length < 2) return;
	handlers.splice(0, handlers.length, {
		...handlers[0],
		data: handlers.map((h) => h.data)
	});
}
function encodePattern(pattern) {
	return pattern.replace(/[\0- "#<>^`\x7F-\uFFFC]+/g, (run) => encodeURIComponent(run.replace(/[\uD800-\uDFFF]/gu, "�")));
}
export { initNitroRouting, matchNitroRoute };
