import { createNitro } from "./nitro.mjs";
import { L, basename, build, colors, compressPublicAssets, consola, createWatcher, decodePath, defu, dirname, extname, getPrerenderMeta, isCaseInsensitiveFS, isCompressibleFile, join, joinURL, parseURL, prettyPath, r, relative, resolve, runParallel, scanUnprefixedPublicAssets, src_default, viteDepPaths, withBase, withQuery, withTrailingSlash, withoutBase, withoutTrailingSlash, writeDevBuildInfo, writeFile as writeFile$1 } from "../_build/common.mjs";
import { EnvServer, RunnerManager, loadRunner } from "env-runner";
import { H3, HTTPError, defineHandler, fromNodeHandler, getRequestURL, serveStatic, toEventHandler, toRequest } from "h3";
import { FastResponse, serve } from "srvx";
import { debounce } from "../_libs/perfect-debounce.mjs";
import { addRoute, createRouter, findAllRoutes, findRoute, routeToRegExp } from "rou3";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createReadStream, existsSync } from "node:fs";
import { Readable } from "node:stream";
import { createBrotliCompress, createGzip } from "node:zlib";
import { isLocalDevRequest } from "../_request.mjs";
import { createProxyServer, proxyFetch } from "../_libs/httpxy.mjs";
import { createHash, randomUUID } from "node:crypto";
import { DEV_RELOAD_ROUTE, DevReloadSignal, resolveRunnerDeps, shutdownRunner, withDevErrorRecovery } from "../_dev.mjs";
import { parse } from "../_libs/cookie-es.mjs";
import { js_default, js_template_literals, jsdoc, json_default, regex, todo, tokenize, ts_default } from "../_libs/rangi.mjs";
import bunAdapter from "crossws/adapters/bun";
import denoAdapter from "crossws/adapters/deno";
import "./nitro5.mjs";
import { execSync } from "node:child_process";
import { resolveRolldown } from "../_import.mjs";
import { parse as parse$1, walk } from "../_libs/ultrahtml.mjs";
import httpNative from "node:http";
function createVFSHandler(nitro) {
	return defineHandler(async (event) => {
		if (!isLocalDevRequest(event)) throw new HTTPError({
			statusText: "Forbidden IP",
			status: 403
		});
		const url = event.context.params?.[0] || "";
		const isJson = url.endsWith(".json") || event.req.headers.get("accept")?.includes("application/json");
		const id = decodeURIComponent(url.replace(/^(\.json)?\/?/, "") || "");
		if (id && !nitro.vfs.has(id)) throw new HTTPError({
			message: "File not found",
			status: 404
		});
		const content = id ? await nitro.vfs.get(id)?.render() : void 0;
		if (isJson) return {
			rootDir: nitro.options.rootDir,
			entries: [...nitro.vfs.keys()].map((id) => ({
				id,
				path: "/_vfs.json/" + encodeURIComponent(id)
			})),
			current: id ? {
				id,
				content
			} : null
		};
		const directories = { [nitro.options.rootDir]: {} };
		const fpaths = [...nitro.vfs.keys()];
		for (const item of fpaths) {
			const segments = item.replace(nitro.options.rootDir, "").split("/").filter(Boolean);
			let currentDir = item.startsWith(nitro.options.rootDir) ? directories[nitro.options.rootDir] : directories;
			for (const segment of segments) {
				if (!currentDir[segment]) currentDir[segment] = {};
				currentDir = currentDir[segment];
			}
		}
		const generateHTML = (directory, path = []) => Object.entries(directory).map(([fname, value = {}]) => {
			const subpath = [...path, fname];
			const key = subpath.join("/");
			const encodedUrl = encodeURIComponent(key);
			const linkClass = url === `/${encodedUrl}` ? "bg-gray-700 text-white" : "hover:bg-gray-800 text-gray-200";
			return Object.keys(value).length === 0 ? `
            <li class="flex flex-nowrap">
              <a href="/_vfs/${encodedUrl}" class="w-full text-sm px-2 py-1 border-b border-gray-10 ${linkClass}">
                ${fname}
              </a>
            </li>
            ` : `
            <li>
              <details ${url.startsWith(`/${encodedUrl}`) ? "open" : ""}>
                <summary class="w-full text-sm px-2 py-1 border-b border-gray-10 hover:bg-gray-800 text-gray-200">
                  ${fname}
                </summary>
                <ul class="ml-4">
                  ${generateHTML(value, subpath)}
                </ul>
              </details>
            </li>
            `;
		}).join("");
		const rootDirectory = directories[nitro.options.rootDir];
		delete directories[nitro.options.rootDir];
		const files = `
      <div class="h-full overflow-auto border-r border-gray:10">
        <p class="text-white text-bold text-center py-1 opacity-50">Virtual Files</p>
        <ul class="flex flex-col">${generateHTML(rootDirectory, [nitro.options.rootDir]) + generateHTML(directories)}</ul>
      </div>
      `;
		const file = id ? editorTemplate({
			readOnly: true,
			language: id.endsWith("html") ? "html" : "javascript",
			theme: "vs-dark",
			value: content,
			wordWrap: "wordWrapColumn",
			wordWrapColumn: 80
		}) : `
        <div class="w-full h-full flex opacity-50">
          <h1 class="text-white m-auto">Select a virtual file to inspect</h1>
        </div>
      `;
		event.res.headers.set("Content-Type", "text/html; charset=utf-8");
		return `
<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@unocss/reset/tailwind.min.css" />
  <link rel="stylesheet" data-name="vs/editor/editor.main" href="${vsUrl}/editor/editor.main.min.css">
  <script src="https://cdn.jsdelivr.net/npm/@unocss/runtime"><\/script>
  <style>
    html {
      background: #1E1E1E;
      color: white;
    }
    [un-cloak] {
      display: none;
    }
  </style>
</head>
<body class="bg-[#1E1E1E]">
  <div un-cloak class="h-screen grid grid-cols-[300px_1fr]">
    ${files}
    ${file}
  </div>
</body>
</html>`;
	});
}
const monacoUrl = `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.30.0/min`;
const vsUrl = `${monacoUrl}/vs`;
const editorTemplate = (options) => `
<div id="editor" class="min-h-screen w-full h-full"></div>
<script src="${vsUrl}/loader.min.js"><\/script>
<script>
  require.config({ paths: { vs: '${vsUrl}' } })

  const proxy = URL.createObjectURL(new Blob([\`
    self.MonacoEnvironment = { baseUrl: '${monacoUrl}' }
    importScripts('${vsUrl}/base/worker/workerMain.min.js')
  \`], { type: 'text/javascript' }))
  window.MonacoEnvironment = { getWorkerUrl: () => proxy }

  setTimeout(() => {
    require(['vs/editor/editor.main'], function () {
      monaco.editor.create(document.getElementById('editor'), ${JSON.stringify(options)})
    })
  }, 0);
<\/script>
`;
function createDevProxy(defaults = {}) {
	const opts = {
		xfwd: true,
		...defaults
	};
	const proxy = createProxyServer(opts);
	const nodeHandler = fromNodeHandler((req, res) => proxy.web(req, res));
	let wsHooks;
	return {
		proxy,
		async handleEvent(event) {
			try {
				if (event.runtime?.node?.res) return await nodeHandler(event);
				return await proxyWebRequest(event.req, opts);
			} catch (error) {
				event.res.headers.set("refresh", "3");
				throw new HTTPError({
					status: 503,
					message: "Dev server is unavailable.",
					cause: error
				});
			}
		},
		proxyUpgrade(req, socket, head) {
			return proxy.ws(req, socket, {}, head);
		},
		websocket() {
			return wsHooks ??= createWebSocketProxy({
				target: (peer) => {
					const target = parseTarget(opts.target);
					const path = resolveUpstreamPath(opts, target, new URL(peer.request.url));
					return target.socketPath ? `ws+unix://${target.socketPath}:${path}` : `${target.url.protocol.replace(/^http/, "ws")}//${target.url.host}${path}`;
				},
				headers: (peer) => {
					const headers = forwardHeaders(peer.request.headers);
					if (opts.xfwd) setForwardedHeaders(headers, {
						url: peer.request.url,
						ip: peer.remoteAddress,
						ws: true
					});
					for (const [key, value] of Object.entries(opts.headers || {})) headers.set(key, value);
					setBasicAuth(headers, opts.auth);
					return Object.fromEntries(headers);
				}
			});
		}
	};
}
function createWorkerWebSocketProxy(getAddress, opts = {}) {
	let hooks;
	const dialed = /* @__PURE__ */ new WeakMap();
	const settles = /* @__PURE__ */ new WeakMap();
	const { track } = opts;
	return () => hooks ??= createWebSocketProxy({
		target: async (peer) => {
			const addr = await resolveWorkerAddress(getAddress);
			dialed.set(peer, addr);
			const { pathname, search } = new URL(peer.request.url);
			return addr.socketPath ? `ws+unix://${addr.socketPath}:${pathname}${search}` : `ws://${formatHost(addr.host || "localhost")}:${addr.port}${pathname}${search}`;
		},
		headers: (peer) => {
			const headers = forwardHeaders(peer.request.headers);
			setForwardedHeaders(headers, {
				url: peer.request.url,
				ip: peer.remoteAddress,
				ws: true,
				append: true
			});
			return Object.fromEntries(headers);
		},
		onUpstreamConnect: track && ((peer) => {
			const settle = track(dialed.get(peer));
			if (settle) settles.set(peer, settle);
		}),
		onUpstreamClose: track && ((peer) => {
			settles.get(peer)?.();
			settles.delete(peer);
		})
	}).then((proxy) => ({
		...proxy,
		async upgrade(request) {
			try {
				await resolveWorkerAddress(getAddress);
			} catch (error) {
				return new Response(error instanceof Error ? error.message : String(error), { status: 503 });
			}
			return proxy.upgrade?.(request);
		}
	}));
}
async function createWebSocketProxy(opts) {
	const { createWebSocketProxy } = await import("crossws");
	return createWebSocketProxy(opts);
}
async function resolveWorkerAddress(getAddress) {
	const addr = await getAddress();
	if (!addr?.socketPath && !addr?.port) throw new Error("Dev worker has no address to proxy WebSocket upgrades to. Some runners only support upgrades when the dev server runs on Node.js.");
	return addr;
}
function proxyWebRequest(req, opts) {
	const target = parseTarget(opts.target);
	const url = new URL(req.url);
	const headers = new Headers(req.headers);
	if (opts.xfwd) setForwardedHeaders(headers, {
		url,
		ip: req.ip
	});
	for (const [key, value] of Object.entries(opts.headers || {})) headers.set(key, value);
	setBasicAuth(headers, opts.auth);
	const ssl = target.tls || opts.ssl || opts.secure === false ? {
		...target.tls,
		...opts.ssl,
		...opts.secure === false && { rejectUnauthorized: false }
	} : void 0;
	return proxyFetch(target.addr, url.origin + resolveUpstreamPath(opts, target, url), {
		method: req.method,
		headers,
		body: req.body,
		signal: req.signal
	}, {
		changeOrigin: opts.changeOrigin,
		followRedirects: opts.followRedirects,
		timeout: opts.proxyTimeout,
		agent: opts.agent,
		ssl
	});
}
const tlsKeys = [
	"key",
	"passphrase",
	"pfx",
	"cert",
	"ca",
	"ciphers",
	"secureProtocol"
];
function parseTarget(target) {
	if (!target) throw new Error("[nitro] `devProxy` rule is missing a `target`.");
	let url;
	let socketPath;
	let tls;
	if (typeof target === "string" || target instanceof URL) url = new URL(target);
	else {
		const protocol = target.protocol ? target.protocol.replace(/:?$/, ":") : "http:";
		const hostname = formatHost(target.hostname || target.host || "localhost");
		const port = target.port ? `:${target.port}` : "";
		url = new URL(`${protocol}//${hostname}${port}${target.pathname || ""}`);
		socketPath = target.socketPath;
		for (const key of tlsKeys) if (target[key] !== void 0) (tls ??= {})[key] = target[key];
	}
	const secure = /^(?:https|wss):$/.test(url.protocol);
	const addr = socketPath ? { socketPath } : secure ? url.origin : {
		host: url.hostname.replace(/^\[(.*)\]$/, "$1"),
		port: Number(url.port) || 80
	};
	return {
		url,
		addr,
		socketPath,
		tls
	};
}
function resolveUpstreamPath(opts, target, reqURL) {
	const prepend = opts.prependPath !== false;
	const reqPath = opts.ignorePath ? "" : reqURL.pathname + reqURL.search;
	let path = joinURL(prepend ? target.url.pathname : "", reqPath) || "/";
	const targetSearch = prepend ? target.url.search : "";
	if (targetSearch) path = path.includes("?") ? path.replace("?", `${targetSearch}&`) : path + targetSearch;
	return path;
}
const skipHeaders = /* @__PURE__ */ new Set([
	"host",
	"connection",
	"upgrade",
	"keep-alive",
	"transfer-encoding",
	"sec-websocket-key",
	"sec-websocket-version",
	"sec-websocket-extensions",
	"sec-websocket-protocol",
	"sec-websocket-accept"
]);
function forwardHeaders(input) {
	const headers = new Headers();
	for (const [key, value] of input) if (!skipHeaders.has(key)) headers.append(key, value);
	return headers;
}
function setForwardedHeaders(headers, opts) {
	const url = typeof opts.url === "string" ? new URL(opts.url) : opts.url;
	const secure = /^(?:https|wss):$/.test(url.protocol);
	const values = {
		for: opts.ip,
		port: url.port || (secure ? "443" : "80"),
		proto: opts.ws ? secure ? "wss" : "ws" : secure ? "https" : "http"
	};
	for (const [key, value] of Object.entries(values)) {
		const name = `x-forwarded-${key}`;
		const existing = headers.get(name);
		if (value === void 0 || existing && !opts.append) continue;
		headers.set(name, existing ? `${existing},${value}` : value);
	}
	if (!opts.ws && !headers.has("x-forwarded-host")) headers.set("x-forwarded-host", url.host);
}
function setBasicAuth(headers, auth) {
	if (auth && !headers.has("authorization")) {
		const bytes = new TextEncoder().encode(auth);
		headers.set("authorization", `Basic ${btoa(String.fromCharCode(...bytes))}`);
	}
}
function formatHost(host) {
	return host.includes(":") && !host.startsWith("[") ? `[${host}]` : host;
}
const DEVTOOLS_JSON_ROUTE = "/.well-known/appspecific/com.chrome.devtools.json";
function createDevToolsJSONHandler(nitro) {
	let uuid;
	return async (event) => {
		const rootDir = withoutTrailingSlash(nitro.options.rootDir);
		return { workspace: {
			root: isLocalDevRequest(event) ? toDevToolsPath(rootDir) : basename(rootDir),
			uuid: await (uuid ??= getWorkspaceUUID(nitro))
		} };
	};
}
async function getWorkspaceUUID(nitro) {
	const uuidFile = join(nitro.options.buildDir, "devtools-uuid");
	const cached = await readFile(uuidFile, "utf8").then((contents) => contents.trim(), () => "");
	if (UUID_RE.test(cached)) return cached;
	const uuid = randomUUID();
	try {
		await mkdir(dirname(uuidFile), { recursive: true });
		await writeFile(uuidFile, uuid, "utf8");
	} catch (error) {
		nitro.logger.warn(`Failed to persist Chrome DevTools workspace UUID to \`${uuidFile}\`:`, error);
	}
	return uuid;
}
function toDevToolsPath(path) {
	const distro = process.env.WSL_DISTRO_NAME || (process.env.DOCKER_DESKTOP ? "docker-desktop-data" : "");
	if (distro && path.startsWith("/")) return `\\\\wsl.localhost\\${distro}${path.replaceAll("/", "\\")}`;
	return process.platform === "win32" ? path.replaceAll("/", "\\") : path;
}
const UUID_RE = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
function defineErrorHandler(handler) {
	return handler;
}
function createErrorHeaders(error, event, unhandled) {
	const headers = new Headers(unhandled ? {} : error.headers);
	const errHeaders = event.res?.errHeaders;
	if (errHeaders) for (const [name, value] of errHeaders) if (name === "set-cookie") headers.append(name, value);
	else headers.set(name, value);
	return headers;
}
function createSourceMapper() {
	const cache = /* @__PURE__ */ new Map();
	return async (frame) => {
		if (frame.type !== "app" || !frame.file || !frame.line || !frame.col) return;
		let loaded = cache.get(frame.file);
		if (!loaded) {
			loaded = loadSourceMap(frame.file).catch(() => void 0);
			cache.set(frame.file, loaded);
		}
		const sourceMap = await loaded;
		if (!sourceMap) return;
		const entry = sourceMap.map.findEntry(frame.line - 1, frame.col - 1);
		if (!("originalSource" in entry) || !entry.originalSource || entry.generatedLine !== frame.line - 1) return;
		const root = sourceMap.sourceRoot ? sourceMap.sourceRoot.replace(/\/?$/, "/") : "";
		const url = /^[a-z]:[\\/]/i.test(entry.originalSource) ? void 0 : new URL(escapeURLPath(root + entry.originalSource), sourceMap.url);
		frame.file = url?.protocol === "file:" ? globalThis.process.getBuiltinModule("node:url").fileURLToPath(url) : entry.originalSource;
		frame.line = entry.originalLine + 1;
		frame.col = entry.originalColumn + 1;
		const content = sourceMap.sourcesContent[sourceMap.sources.indexOf(entry.originalSource)];
		frame.source = typeof content === "string" ? content : void 0;
	};
}
async function readFrameSource(frame) {
	if (frame.source !== void 0) return frame.source;
	if (!frame.file || frame.type === "native") return;
	return globalThis.process.getBuiltinModule("node:fs").promises.readFile(frame.file.replace(/\?.*$/, ""), "utf8").catch(() => void 0);
}
async function loadSourceMap(file) {
	const { promises: fs } = globalThis.process.getBuiltinModule("node:fs");
	const { pathToFileURL } = globalThis.process.getBuiltinModule("node:url");
	const fileURL = pathToFileURL(file);
	let url = new URL(fileURL.href + ".map");
	let raw = await fs.readFile(url, "utf8").catch(() => void 0);
	if (!raw) {
		const ref = (await fs.readFile(fileURL, "utf8").catch(() => "")).match(/\/\/[#@] sourceMappingURL=(\S+)\s*$/)?.[1];
		if (!ref) return;
		if (ref.startsWith("data:")) {
			url = fileURL;
			raw = decodeDataURL(ref);
		} else {
			url = new URL(ref, fileURL);
			raw = await fs.readFile(url, "utf8");
		}
	}
	const payload = JSON.parse(raw);
	const { SourceMap } = globalThis.process.getBuiltinModule("node:module");
	return {
		map: new SourceMap(payload),
		url,
		sourceRoot: payload.sourceRoot,
		sources: payload.sources || [],
		sourcesContent: payload.sourcesContent || []
	};
}
function escapeURLPath(path) {
	return path.replace(/[%#?]/g, (c) => encodeURIComponent(c));
}
function decodeDataURL(url) {
	const comma = url.indexOf(",");
	const data = url.slice(comma + 1);
	if (!url.slice(0, comma).endsWith(";base64")) return decodeURIComponent(data);
	return new TextDecoder().decode(Uint8Array.from(atob(data), (c) => c.charCodeAt(0)));
}
const framesCache = /* @__PURE__ */ new WeakMap();
async function loadStackTrace(error) {
	const mapper = createSourceMapper();
	const queue = [error];
	const seen = /* @__PURE__ */ new Set();
	while (queue.length > 0) {
		const err = queue.shift();
		if (!(err instanceof Error) || seen.has(err)) continue;
		seen.add(err);
		queue.push(err.cause, ...err instanceof AggregateError ? err.errors : []);
		if (framesCache.has(err) || typeof err.stack !== "string") continue;
		const frames = parseStack(err.stack);
		for (const frame of frames) {
			await mapper(frame).catch(() => {});
			frame.type = frameType(frame.file);
		}
		framesCache.set(err, frames);
		if (frames.length > 0) {
			const stack = err.message + "\n" + frames.map((frame) => formatFrame(frame)).join("\n");
			try {
				Object.defineProperty(err, "stack", { value: stack });
			} catch {}
		}
	}
}
function getFrames(error) {
	if (!(error instanceof Error)) return [];
	return framesCache.get(error) || parseStack(error.stack || "");
}
function parseStack(stack) {
	const lines = stack.split("\n");
	const start = lines.findIndex((line) => /^\s/.test(line) && FRAME_RE.test(line));
	if (start === -1) return [];
	return lines.slice(start).filter((line) => line.trim()).map((line) => parseFrame(line));
}
function parseFrame(raw) {
	const match = raw.match(FRAME_RE);
	if (!match) return {
		raw,
		type: "native"
	};
	const isAsync = !!match[1];
	const fn = match[2];
	let location = match[3] ?? match[4] ?? "";
	if (location.startsWith("eval at ")) location = location.match(/\((.+?:\d+:\d+)\)/)?.[1] || location;
	const loc = location.match(/^(.+?)(?::(\d+))?(?::(\d+))?$/);
	const frame = {
		raw,
		type: "native",
		fn,
		async: isAsync || void 0
	};
	if (loc && loc[2] && /[/\\]/.test(loc[1])) {
		frame.file = toPath(loc[1]);
		frame.line = Number(loc[2]);
		frame.col = loc[3] ? Number(loc[3]) : void 0;
	}
	frame.type = frameType(frame.file);
	return frame;
}
function formatFrame(frame) {
	if (frame.type === "native" || !frame.file) return frame.raw;
	const location = [
		frame.file,
		frame.line,
		frame.col
	].filter((v) => v !== void 0).join(":");
	const prefix = frame.async ? "    at async " : "    at ";
	return frame.fn ? `${prefix}${frame.fn} (${location})` : `${prefix}${location}`;
}
function frameType(file) {
	if (!file || /^(node|ext|bun|deno):/.test(file)) return "native";
	return /[/\\]node_modules[/\\](?!\.)/.test(file) ? "module" : "app";
}
function displayPath(file) {
	const pkgPath = file.split(/[/\\]node_modules[/\\]/).pop();
	if (pkgPath !== file && !pkgPath.startsWith(".")) return pkgPath.replace(/\\/g, "/");
	return relativePath(file);
}
function relativePath(file) {
	let cwd = globalThis.process?.cwd?.();
	if (!cwd) return file;
	let path = file;
	if (/^(?:[a-z]:|\\\\)/i.test(cwd)) {
		cwd = normalizeWindowsPath(cwd);
		path = normalizeWindowsPath(path);
	}
	if (path.startsWith(cwd) && path[cwd.length] === "/") return "." + path.slice(cwd.length);
	return file;
}
const FRAME_RE = /^\s*at (async )?(?:(.+?) \((.*)\)|(.*))$/;
function toPath(file) {
	if (!file.startsWith("file:")) return file;
	try {
		const { fileURLToPath } = globalThis.process.getBuiltinModule("node:url");
		return fileURLToPath(file);
	} catch {
		return file;
	}
}
function normalizeWindowsPath(path) {
	return path.replace(/\\/g, "/").replace(/^[a-z]:/i, (drive) => drive.toUpperCase());
}
const languages = {
	js: js_default,
	ts: ts_default,
	json: json_default,
	jsdoc,
	js_template_literals,
	regex,
	todo
};
const extToLang = {
	js: "js",
	mjs: "js",
	cjs: "js",
	jsx: "js",
	ts: "ts",
	mts: "ts",
	cts: "ts",
	tsx: "ts",
	json: "json"
};
function highlightLines(code, file) {
	const ext = file?.match(/\.(\w+)(?:\?.*)?$/)?.[1];
	const lang = file ? ext ? extToLang[ext] : "js" : void 0;
	const tokens = lang ? tokenize(code, {
		lang,
		languages
	}) : [{ text: code }];
	const lines = [[]];
	for (const { text, type } of tokens) {
		const parts = text.split("\n");
		for (let i = 0; i < parts.length; i++) {
			if (i > 0) lines.push([]);
			const line = lines.at(-1);
			const last = line.at(-1);
			if (parts[i] && last && last.type === type) last.text += parts[i];
			else if (parts[i]) line.push({
				text: parts[i],
				type
			});
		}
	}
	return lines;
}
const MAX_LINE_LENGTH = 1e3;
const MAX_CODE_FRAMES = 10;
const MAX_JSON_HIGHLIGHT = 5e4;
const reasonPhrases = {
	400: "Bad Request",
	401: "Unauthorized",
	403: "Forbidden",
	404: "Not Found",
	500: "Internal Server Error",
	502: "Bad Gateway",
	503: "Service Unavailable",
	504: "Gateway Timeout"
};
const ansiTokenColors = {
	kwd: "magenta",
	section: "magenta",
	str: "green",
	esc: "green",
	num: "yellow",
	bool: "yellow",
	func: "blue",
	class: "cyan",
	type: "cyan",
	cmnt: "gray",
	bracket: "gray"
};
const lightVars = "color-scheme:light;--sun:none;--moon:inline;--bg:#fff;--fg:#1f2328;--dim:#6e7781;--card:#f6f8fa;--line:#d8dee4;--red:#cf222e;--hl:#ffebe9;--kwd:#cf222e;--str:#0a3069;--num:#0550ae;--fn:#8250df;--type:#953800";
const darkVars = "color-scheme:dark;--sun:inline;--moon:none;--bg:#0d1117;--fg:#e6edf3;--dim:#8d96a0;--card:#161b22;--line:#30363d;--red:#ff7b72;--hl:#3d1d20;--kwd:#ff7b72;--str:#a5d6ff;--num:#79c0ff;--fn:#d2a8ff;--type:#ffa657";
const styles = `
:root{${lightVars}}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${darkVars}}}
:root[data-theme=dark]{${darkVars}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:1100px;margin:auto;padding:24px 16px 32px}
.block{position:relative}
.copy{position:absolute;z-index:1;top:8px;right:8px;padding:4px 8px;font:12px/16px system-ui,sans-serif;color:var(--dim);background:var(--bg);border:1px solid var(--line);border-radius:6px;cursor:pointer}
.copy:hover{color:var(--fg);border-color:var(--dim)}
.head{display:flex;align-items:flex-start;gap:8px}
.meta{flex:1;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-height:26px;margin:0;font-size:13px;color:var(--dim)}
.pill{padding:0 8px;border-radius:99px;background:var(--hl);color:var(--red);font:600 12px/20px ui-monospace,monospace}
.reason::after{content:"·";margin-left:8px}
.name{color:var(--red);font-weight:600}
.actions{display:flex;gap:4px}
.actions>.copy{position:static}
.actions>.theme{border-color:transparent;background:none}
.theme .sun{display:var(--sun)}
.theme .moon{display:var(--moon)}
.copy-loc{padding:0;font:inherit;text-align:left;color:var(--dim);background:none;border:0;cursor:pointer}
.copy-loc:hover{color:var(--fg);text-decoration:underline}
.copy-loc svg{margin-left:4px;vertical-align:-2px}
.cp,.done .ok{display:inline-flex;align-items:center;gap:4px}
.ok,.done .cp{display:none}
.done{color:var(--fg)}
.json{border:1px solid var(--line);border-radius:8px}
pre,.code,.frame,td,.request p{font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
h1{margin:12px 0 0;font-size:22px;line-height:1.35;font-weight:600;overflow-wrap:anywhere}
h2{margin:32px 0 8px;font-size:15px}
h3{margin:16px 0 4px;font-size:13px;color:var(--dim)}
.msg{margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.hint{margin:8px 0 0;color:var(--dim)}
.stack{margin:20px 0 0;padding:0;list-style:none;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.frame+.frame{border-top:1px solid var(--line)}
.frame summary,.frame>div{padding:6px 12px;overflow-wrap:anywhere}
.frame summary{cursor:pointer}
.native,.module{opacity:.6}
.loc{color:var(--dim)}
.code{padding:8px 0;background:var(--card);overflow-x:auto;border-top:1px solid var(--line)}
.code>div{padding:0 12px;white-space:pre;min-width:max-content}
.code .hl{background:var(--hl)}
.caret{color:var(--red);font-weight:bold}
.ln{display:inline-block;width:5ch;margin-right:16px;text-align:right;color:var(--dim);user-select:none}
.nested{margin-top:32px;padding-left:16px;border-left:2px solid var(--line)}
.nested h2{margin-top:0}
.nested>.error+.error{margin-top:24px}
.nested h1{margin-top:4px;font-size:17px}
table{width:100%;border-collapse:collapse}
td{padding:4px 8px;border-top:1px solid var(--line);vertical-align:top;overflow-wrap:anywhere}
td:first-child{width:1%;white-space:nowrap;color:var(--dim)}
.request p{margin:0;overflow-wrap:anywhere}
@media(max-width:640px){h1{font-size:18px}td{display:block}td:first-child{width:auto;padding-bottom:0}td+td{padding-top:0;border-top:0}}
.kwd,.section{color:var(--kwd)}
.str,.esc{color:var(--str)}
.num,.bool{color:var(--num)}
.func{color:var(--fn)}
.class,.type{color:var(--type)}
.cmnt,.bracket{color:var(--dim)}
`.trim().replaceAll("\n", "");
const icons = "<svg style=\"display:none\"><symbol id=\"i-sun\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></symbol><symbol id=\"i-moon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></symbol><symbol id=\"i-copy\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"9\" y=\"9\" width=\"13\" height=\"13\" rx=\"2\"/><path d=\"M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1\"/></symbol><symbol id=\"i-ok\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\"><path d=\"M4 12l5 5L20 6\"/></symbol></svg>";
const themeButton = "<button type=\"button\" class=\"copy theme\" title=\"Toggle theme\" aria-label=\"Toggle theme\"><svg class=\"sun\" width=\"14\" height=\"14\"><use href=\"#i-sun\"/></svg><svg class=\"moon\" width=\"14\" height=\"14\"><use href=\"#i-moon\"/></svg></button>";
const pageScript = `
const root = document.documentElement;
try {
  root.dataset.theme = localStorage.getItem("nitro-error-theme") || "";
} catch {}
document.addEventListener("mousedown", (event) => {
  if (event.detail > 1 && event.target.closest("summary")) event.preventDefault();
});
document.addEventListener("click", async (event) => {
  if (event.target.closest(".theme")) {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try {
      localStorage.setItem("nitro-error-theme", root.dataset.theme);
    } catch {}
    return;
  }
  const btn = event.target.closest("button[data-text]");
  if (!btn) return;
  event.preventDefault();
  const text = btn.dataset.text;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value: text });
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  btn.classList.add("done");
  clearTimeout(btn.timer);
  btn.timer = setTimeout(() => btn.classList.remove("done"), 1500);
});
`.trim().replace(/\n\s*/g, "");
async function renderErrorHTML(error, opts = {}) {
	await loadStackTrace(error).catch(() => {});
	const { name, message } = errorInfo(error);
	const title = `${name}: ${message.trim().split("\n")[0].slice(0, 100)}${opts.status ? ` (${opts.status})` : ""}`;
	const reason = opts.statusText || opts.status && reasonPhrases[opts.status];
	const status = opts.status ? `<span class="pill">${esc(String(opts.status))}</span>${reason ? `<span class="reason">${esc(reason)}</span>` : ""}` : "";
	const actions = `<div class="actions">${copyButton((opts.request ? `${opts.request.method} ${opts.request.url}\n\n` : "") + stripColors(await ansiError(error, /* @__PURE__ */ new Set())), {
		title: "Copy error",
		label: true
	})}${themeButton}</div>`;
	const body = await htmlError(error, /* @__PURE__ */ new Set(), {
		status,
		actions
	});
	return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${styles}</style><script>${pageScript}<\/script></head><body>${icons}<main>${body}${opts.request ? htmlRequest(opts.request) : ""}</main></body></html>`;
}
async function renderErrorANSI(error) {
	await loadStackTrace(error).catch(() => {});
	return ansiError(error, /* @__PURE__ */ new Set());
}
async function getCodeFrame(frame, opts = {}) {
	if (!frame.line || frame.type === "native") return;
	const source = await readFrameSource(frame);
	if (!source) return;
	const context = opts.context ?? 5;
	const allLines = source.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");
	if (frame.line > allLines.length || allLines[frame.line - 1].length > MAX_LINE_LENGTH) return;
	const start = Math.max(1, frame.line - context);
	const end = Math.min(allLines.length, frame.line + context);
	const tokenizeStart = Math.max(1, start - 50);
	const lines = highlightLines(allLines.slice(tokenizeStart - 1, end).map((line) => line.slice(0, MAX_LINE_LENGTH)).join("\n"), frame.file);
	return {
		start,
		line: frame.line,
		col: frame.col,
		lines: lines.slice(start - tokenizeStart)
	};
}
async function htmlError(error, seen, head = {}) {
	seen.add(error);
	const { name, message, hint } = errorInfo(error);
	const [summary, ...details] = message.trim().split("\n");
	let html = `<section class="error"><header class="head"><p class="meta">${head.status || ""}<span class="name">${esc(name)}</span></p>${head.actions || ""}</header><h1>${esc(summary || name)}</h1>`;
	if (details.length > 0) html += `<pre class="msg">${esc(details.join("\n"))}</pre>`;
	if (hint) html += `<p class="hint">${esc(hint)}</p>`;
	if (!(error instanceof Error)) return html + "</section>";
	html += await htmlFrames(getFrames(error));
	if (error.cause !== void 0) html += `<h2>Caused by</h2>${htmlJSON(error.cause)}`;
	const errors = error instanceof AggregateError ? error.errors.filter((e) => !seen.has(e)) : [];
	if (errors.length > 0) {
		html += `<div class="nested"><h2>Errors</h2>`;
		for (const item of errors) html += await htmlError(item, seen);
		html += "</div>";
	}
	return html + "</section>";
}
async function htmlFrames(frames) {
	if (frames.length === 0) return "";
	const focus = focusFrame(frames);
	const withCode = new Set([focus, ...frames.filter((f) => f.type === "app").slice(0, MAX_CODE_FRAMES)].filter(Boolean));
	return `<ol class="stack">${(await Promise.all(frames.map(async (frame) => {
		const label = htmlFrameLabel(frame);
		const code = withCode.has(frame) ? await getCodeFrame(frame) : void 0;
		if (!code) return `<li class="frame ${frame.type}"><div>${label}</div></li>`;
		return `<li class="frame ${frame.type}"><details${frame === focus ? " open" : ""}><summary>${label}</summary>${htmlCode(code)}</details></li>`;
	}))).join("")}</ol>`;
}
function htmlJSON(value) {
	const json = toJSON(value);
	const html = highlightLines(json, json.length > MAX_JSON_HIGHLIGHT ? void 0 : "cause.json").map((tokens) => `<div>${htmlTokens(tokens)}</div>`).join("");
	return `<div class="block">${copyButton(json, { label: true })}<div class="code json">${html}</div></div>`;
}
function htmlFrameLabel(frame) {
	if (!frame.file) return `<span class="fn">${esc(frame.raw.trim().replace(/^at /, ""))}</span>`;
	const pos = [frame.line, frame.col].filter(Boolean).join(":");
	const location = `${displayPath(frame.file)}${pos ? `:${pos}` : ""}`;
	const fn = `<span class="fn">${frame.async ? "async " : ""}${esc(frame.fn || "<anonymous>")}</span>`;
	if (frame.type === "native") return `${fn} <span class="loc">${esc(location)}</span>`;
	return `${fn} ${copyButton(`${relativePath(frame.file)}${pos ? `:${pos}` : ""}`, {
		className: "copy-loc",
		title: "Copy path",
		content: esc(location)
	})}`;
}
function htmlCode(code) {
	let html = "";
	for (const [i, tokens] of code.lines.entries()) {
		const n = code.start + i;
		html += `<div${n === code.line ? ` class="hl"` : ""}><span class="ln">${n}</span>${htmlTokens(tokens)}</div>`;
		if (n === code.line && code.col) html += `<div class="caret"><span class="ln"></span>${caretPadding(tokens, code.col)}^</div>`;
	}
	return `<div class="code">${html}</div>`;
}
function htmlTokens(tokens) {
	return tokens.map((t) => t.type ? `<span class="${esc(t.type)}">${esc(t.text)}</span>` : esc(t.text)).join("");
}
function copyButton(text, opts = {}) {
	const { className = "copy", title = "Copy", label, content = "" } = opts;
	const icon = (id) => `<svg width="14" height="14"><use href="#i-${id}"/></svg>`;
	const aria = content ? "" : ` aria-label="${title}"`;
	return `<button type="button" class="${className}" data-text="${esc(text)}" title="${title}"${aria}>${content}<span class="cp">${icon("copy")}${label ? "Copy" : ""}</span><span class="ok">${icon("ok")}${label ? "Copied!" : ""}</span></button>`;
}
function htmlRequest(request) {
	const headers = new Headers(request.headers);
	const cookies = parse(headers.get("cookie") || "");
	const rows = (entries) => `<table>${entries.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v || "")}</td></tr>`).join("")}</table>`;
	let html = `<section class="request"><h2>Request</h2><p><b>${esc(request.method)}</b> ${esc(request.url)}</p>`;
	html += `<h3>Headers</h3>${rows([...headers.entries()].filter(([k]) => k !== "cookie"))}`;
	if (Object.keys(cookies).length > 0) html += `<h3>Cookies</h3>${rows(Object.entries(cookies))}`;
	return html + "</section>";
}
async function ansiError(error, seen) {
	seen.add(error);
	if (!(error instanceof Error)) return color("red", String(error));
	const lines = [color("bold", color("red", `${error.name || "Error"}: ${error.message}`))];
	const hint = error.hint;
	if (typeof hint === "string") lines.push(color("dim", hint));
	const frames = getFrames(error);
	const focus = focusFrame(frames);
	const code = focus && await getCodeFrame(focus, { context: 2 });
	if (code) lines.push("", ansiCode(code));
	if (frames.length > 0) lines.push("", ...frames.map((frame) => ansiFrame(frame)));
	const nested = [error.cause, ...error instanceof AggregateError ? error.errors : []];
	for (const [i, item] of nested.entries()) if (item !== void 0 && !seen.has(item)) {
		const label = i === 0 ? "[cause]" : `[errors][${i - 1}]`;
		lines.push("", `${color("gray", label)} ${await ansiError(item, seen)}`);
	}
	return lines.join("\n");
}
function ansiFrame(frame) {
	if (!frame.file) return color("gray", `  ${frame.raw.trim()}`);
	const location = displayPath(frame.file) + [frame.line, frame.col].map((n) => n ? `:${n}` : "").join("");
	const at = frame.async ? "at async" : "at";
	if (frame.type !== "app") return color("gray", `  ${at} ${frame.fn ? `${frame.fn} (${location})` : location}`);
	return `  ${color("gray", at)} ${frame.fn ? `${frame.fn} (${color("cyan", location)})` : color("cyan", location)}`;
}
function ansiCode(code) {
	const width = String(code.start + code.lines.length - 1).length;
	const out = [];
	for (const [i, tokens] of code.lines.entries()) {
		const n = code.start + i;
		const isLine = n === code.line;
		const gutter = `${isLine ? color("red", "❯") : " "} ${color("gray", `${String(n).padStart(width)} │`)}`;
		const text = tokens.map((t) => t.type && ansiTokenColors[t.type] ? color(ansiTokenColors[t.type], t.text) : t.text);
		out.push(`  ${gutter} ${text.join("")}`);
		if (isLine && code.col) out.push(`    ${color("gray", `${" ".repeat(width)} │`)} ${caretPadding(tokens, code.col)}${color("red", "^")}`);
	}
	return out.join("\n");
}
function focusFrame(frames) {
	return frames.find((f) => f.type === "app") || frames.find((f) => f.type === "module");
}
function caretPadding(tokens, col) {
	return tokens.map((t) => t.text).join("").slice(0, col - 1).replace(/[^\t]/g, " ");
}
function toJSON(value) {
	const seen = /* @__PURE__ */ new WeakSet();
	return JSON.stringify(value, (_key, v) => {
		if (typeof v === "bigint") return `${v}n`;
		if (typeof v === "function") return `[Function ${v.name || "anonymous"}]`;
		if (typeof v === "symbol") return v.toString();
		if (!v || typeof v !== "object") return v;
		if (seen.has(v)) return "[Circular]";
		seen.add(v);
		if (!(v instanceof Error)) return v;
		return Object.assign({
			name: v.name,
			message: v.message
		}, v, {
			stack: getFrames(v).map((frame) => stripColors(ansiFrame(frame)).trim()),
			errors: v instanceof AggregateError ? v.errors : void 0,
			cause: v.cause
		});
	}, 2) ?? String(value);
}
function errorInfo(error) {
	if (!(error instanceof Error)) return {
		name: "Error",
		message: inspect(error)
	};
	const hint = error.hint;
	return {
		name: error.name || "Error",
		message: error.message,
		hint: typeof hint === "string" ? hint : void 0
	};
}
function inspect(value) {
	const util = globalThis.process?.getBuiltinModule?.("node:util");
	return util ? util.inspect(value) : String(value);
}
function color(format, text) {
	try {
		const { styleText } = globalThis.process.getBuiltinModule("node:util");
		return styleText(format, text, { stream: globalThis.process.stderr });
	} catch {
		return text;
	}
}
function stripColors(text) {
	const util = globalThis.process?.getBuiltinModule?.("node:util");
	return util ? util.stripVTControlCharacters(text) : text;
}
function esc(str) {
	return str.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
const errorHandler = defineErrorHandler(async function defaultNitroErrorHandler(error, event) {
	const res = await defaultHandler(error, event);
	return new FastResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
});
async function defaultHandler(error, event, opts) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	const url = getRequestURL(event, {
		xForwardedHost: true,
		xForwardedProto: true
	});
	if (status === 404) {
		const baseURL = import.meta.baseURL || "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
			const path = url.pathname === baseURL.slice(0, -1) ? "" : url.pathname.slice(1);
			return {
				status: 302,
				statusText: "Found",
				headers: new Headers({ location: `${baseURL}${path}${url.search}` }),
				body: `Redirecting...`
			};
		}
	}
	await loadStackTrace(error).catch(console.error);
	const displayError = unhandled && error.cause instanceof Error ? error.cause : error;
	if (unhandled && !opts?.silent) {
		const ansiError = await renderErrorANSI(displayError);
		console.error(`[request error] [${event.req.method}] ${url}`);
		console.error(ansiError + "\n");
	}
	const useJSON = opts?.json ?? !event.req.headers.get("accept")?.includes("text/html");
	const headers = createErrorHeaders(error, event, unhandled);
	if (useJSON) {
		headers.set("Content-Type", "application/json; charset=utf-8");
		const jsonBody = typeof error.toJSON === "function" ? error.toJSON() : {
			status,
			statusText,
			message: error.message
		};
		return {
			status,
			statusText,
			headers,
			body: {
				error: true,
				stack: error.stack?.split("\n").map((line) => line.trim()),
				...jsonBody
			}
		};
	}
	headers.set("Content-Type", "text/html; charset=utf-8");
	return {
		status,
		statusText: unhandled ? "" : error.statusText,
		headers,
		body: await renderErrorHTML(displayError, {
			status,
			statusText: unhandled ? "" : error.statusText,
			request: {
				url: url.href,
				method: event.req.method,
				headers: event.req.headers
			}
		})
	};
}
var NitroDevApp = class {
	nitro;
	fetch;
	reloadSignal = new DevReloadSignal();
	#wsProxies;
	#routes = createRouter();
	constructor(nitro, catchAllHandler) {
		this.nitro = nitro;
		const app = this.#createApp(catchAllHandler);
		this.fetch = app.fetch.bind(app);
	}
	#createApp(catchAllHandler) {
		const app = new H3({
			debug: true,
			onError: async (error, event) => {
				const errorHandler$1 = this.nitro.options.devErrorHandler || errorHandler;
				await loadStackTrace(error).catch(() => {});
				return errorHandler$1(error, event, { defaultHandler });
			}
		});
		const reloadRoute = joinURL(this.nitro.options.baseURL, DEV_RELOAD_ROUTE);
		app.get(reloadRoute, (event) => this.reloadSignal.handle(event));
		this.#addRoute("GET", reloadRoute);
		for (const h of this.nitro.options.devHandlers) {
			const handler = toEventHandler(h.handler);
			if (!handler) {
				this.nitro.logger.warn("Invalid dev handler:", h);
				continue;
			}
			if (h.middleware || !h.route) {
				if (h.route) app.use(h.route, handler, { method: h.method });
				else app.use(handler, { method: h.method });
			} else {
				app.on(h.method || "", h.route, handler, { meta: h.meta });
				this.#addRoute(h.method || "", h.route);
			}
		}
		if (this.nitro.options.devServer?.devtoolsJson !== false) {
			const handler = createDevToolsJSONHandler(this.nitro);
			const routes = /* @__PURE__ */ new Set([DEVTOOLS_JSON_ROUTE, joinURL(this.nitro.options.baseURL, DEVTOOLS_JSON_ROUTE)]);
			for (const route of routes) {
				app.get(route, handler);
				this.#addRoute("GET", route);
			}
		}
		app.get("/_vfs/**", createVFSHandler(this.nitro));
		const assertLocalTaskRequest = (event) => {
			if (!isLocalDevRequest(event)) throw new HTTPError({
				statusText: "Forbidden IP",
				status: 403
			});
		};
		app.use("/_nitro/tasks", assertLocalTaskRequest);
		app.use("/_nitro/tasks/**", assertLocalTaskRequest);
		for (const asset of this.nitro.options.publicAssets) {
			const assetBase = joinURL(this.nitro.options.baseURL, asset.baseURL || "/");
			app.use(joinURL(assetBase, "**"), (event) => serveStaticDir(event, {
				dir: asset.dir,
				base: assetBase,
				fallthrough: asset.fallthrough,
				compress: this.nitro.options.compressPublicAssets
			}));
			if (!asset.fallthrough && asset.baseURL && asset.baseURL !== "/") this.#addRoute("", joinURL(assetBase, ":path+"));
		}
		const routes = Object.keys(this.nitro.options.devProxy).sort().reverse();
		for (const route of routes) {
			let opts = this.nitro.options.devProxy[route];
			if (typeof opts === "string") opts = { target: opts };
			const proxy = createDevProxy(opts);
			app.all(route, proxy.handleEvent);
			this.#addRoute("", route);
			if (opts.ws) {
				this.#wsProxies ??= createRouter();
				addRoute(this.#wsProxies, "", route, proxy);
			}
		}
		if (catchAllHandler) app.all("/**", catchAllHandler);
		return app;
	}
	hasRoute(method, url) {
		method = method.toUpperCase();
		const path = new URL(withBase(url, this.nitro.options.baseURL), "http://localhost").pathname;
		return !!(findRoute(this.#routes, method, path) || method === "HEAD" && findRoute(this.#routes, "GET", path));
	}
	#addRoute(method, route) {
		const path = withoutBase(route, this.nitro.options.baseURL);
		if (path !== "/**" && !path.startsWith("/**:")) addRoute(this.#routes, method.toUpperCase(), route);
	}
	proxyUpgrade(req, socket, head) {
		const path = (req.url || "/").split("?")[0];
		const proxy = this.#findWSProxy(path);
		if (!proxy) return false;
		proxy.proxyUpgrade(req, socket, head).catch((error) => {
			this.nitro.logger.error(`Failed to proxy WebSocket upgrade for \`${path}\`:`, error);
			socket.destroy();
		});
		return true;
	}
	resolveWebSocketProxy(req) {
		return this.#findWSProxy(new URL(req.url).pathname)?.websocket();
	}
	#findWSProxy(path) {
		return this.#wsProxies && findRoute(this.#wsProxies, "", path)?.data;
	}
};
function serveStaticDir(event, opts) {
	const dir = resolve(opts.dir) + "/";
	const r = (id) => {
		if (!id.startsWith(opts.base) || !extname(id)) return;
		const resolved = join(dir, id.slice(opts.base.length));
		if (resolved.startsWith(dir)) return resolved;
	};
	const compress = opts.compress === true ? {
		gzip: true,
		brotli: true
	} : opts.compress || {};
	return serveStatic(event, {
		fallthrough: opts.fallthrough,
		getMeta: async (id) => {
			const path = r(id);
			if (!path) return;
			const s = await stat(path).catch(() => null);
			if (!s?.isFile()) return;
			const ext = extname(path);
			return {
				size: s.size,
				mtime: s.mtime,
				type: src_default.getType(ext) || "application/octet-stream"
			};
		},
		getContents(id) {
			const path = r(id);
			if (!path) return;
			const stream = createReadStream(path);
			const acceptEncoding = isCompressibleFile(path) ? event.req.headers.get("accept-encoding") || "" : "";
			if (compress.brotli && acceptEncoding.includes("br")) {
				event.res.headers.set("Content-Encoding", "br");
				event.res.headers.delete("Content-Length");
				event.res.headers.set("Vary", "Accept-Encoding");
				return toBody(event, stream.pipe(createBrotliCompress()));
			} else if (compress.gzip && acceptEncoding.includes("gzip")) {
				event.res.headers.set("Content-Encoding", "gzip");
				event.res.headers.delete("Content-Length");
				event.res.headers.set("Vary", "Accept-Encoding");
				return toBody(event, stream.pipe(createGzip()));
			}
			return toBody(event, stream);
		}
	});
}
function toBody(event, stream) {
	return event.runtime?.node ? stream : Readable.toWeb(stream);
}
function webSocketPlugin(resolve) {
	return (server) => {
		if (server.runtime === "bun") {
			server.options.bun ??= {};
			if (server.options.bun.websocket) return;
			const ws = bunAdapter({ resolve });
			server.options.bun.websocket = ws.websocket;
			server.options.middleware.unshift((req, next) => isUpgrade(req) ? ws.handleUpgrade(req, req.runtime.bun.server) : next());
		} else if (server.runtime === "deno") {
			const ws = denoAdapter({ resolve });
			server.options.middleware.unshift((req, next) => isUpgrade(req) ? ws.handleUpgrade(req, req.runtime.deno.info) : next());
		}
	};
}
function isUpgrade(req) {
	return req.headers.get("upgrade")?.toLowerCase() === "websocket";
}
function createDevServer(nitro) {
	return new DevServer(nitro);
}
var DevServer = class DevServer extends NitroDevApp {
	#entry;
	#workerData = {};
	#plugins;
	#listeners = [];
	#devInfo = {};
	#devInfoWrite = Promise.resolve();
	#watcher;
	#manager;
	#workerWebSocket;
	#workerIdCtr = 0;
	#runner;
	#bootedRunners = /* @__PURE__ */ new WeakSet();
	#runnerName;
	#workerError;
	#workerRetries = 0;
	#building = true;
	#buildError;
	#reloadPromise;
	#shuttingDown = false;
	#closing = false;
	constructor(nitro) {
		super(nitro, async (event) => {
			const req = event.req;
			let waitedRunner;
			while (true) {
				if (this.#building) await this.#waitForBuild();
				if (this.#reloadPromise) await this.#reloadPromise;
				if (this.#buildError) return this.#generateError();
				const runner = this.#runner;
				const response = await this.#manager.fetch(req);
				if (response.status === 503) {
					const retryable = !this.#bootedRunners.has(runner) && !req.bodyUsed && !req.signal?.aborted;
					if (retryable && runner !== this.#runner) {
						await response.body?.cancel().catch(() => {});
						continue;
					}
					if (retryable && runner && !runner.closed && waitedRunner !== runner) {
						waitedRunner = runner;
						await response.body?.cancel().catch(() => {});
						if (await this.#waitForBuild().then(() => true, () => false)) continue;
						return this.#generateError();
					}
					if (!this.#manager.ready) {
						await response.body?.cancel().catch(() => {});
						return this.#generateError();
					}
				}
				return response;
			}
		});
		for (const key of Object.getOwnPropertyNames(DevServer.prototype)) {
			const value = this[key];
			if (typeof value === "function" && key !== "constructor") this[key] = value.bind(this);
		}
		const appFetch = this.fetch;
		this.fetch = async (req) => withDevErrorRecovery(req, await appFetch(req), {
			signal: this.reloadSignal,
			base: nitro.options.baseURL
		});
		nitro.fetch = this.fetch.bind(this);
		this.#entry = resolve(nitro.options.output.dir, nitro.options.output.serverDir, "index.mjs");
		this.#manager = new RunnerManager();
		this.#workerWebSocket = createWorkerWebSocketProxy(async () => {
			if (this.#building) await this.#waitForBuild();
			if (this.#reloadPromise) await this.#reloadPromise;
			if (!this.#manager.ready) await this.#waitForBuild();
			return this.#manager.address;
		}, { track: (addr) => trackRunnerExchange(this.#manager, addr) });
		this.#manager.onReady(async (_runner, addr) => {
			this.#workerRetries = 0;
			this.#devInfo.workerAddress = addr;
			this.#writeDevInfo();
		});
		this.#manager.onClose((_runner, cause) => {
			if (this.#shuttingDown) return;
			this.#workerError = cause;
			if (this.#workerRetries++ < 3) {
				this.nitro.logger.info("Restarting dev worker...", cause ? `Cause: ${cause}` : "");
				this.#queueReload();
			} else this.nitro.logger.error("Dev worker failed after 3 retries.", cause ? `Last cause: ${cause}` : "");
		});
		nitro.hooks.hook("close", () => this.close());
		nitro.hooks.hook("dev:start", () => {
			this.#building = true;
			this.#buildError = void 0;
		});
		nitro.hooks.hook("dev:reload", (payload) => {
			this.#buildError = void 0;
			this.#building = false;
			if (payload?.entry) this.#entry = payload.entry;
			if (payload?.workerData) this.#workerData = payload.workerData;
			if (payload?.plugins) this.#plugins = payload.plugins;
			this.reload();
		});
		nitro.hooks.hook("dev:error", (cause) => {
			this.#buildError = cause;
			this.#building = false;
			this.reloadSignal.bump();
		});
		const devWatch = nitro.options.devServer.watch;
		if (devWatch && devWatch.length > 0) {
			const debouncedReload = debounce(() => this.reload());
			this.#watcher = createWatcher(nitro, devWatch, nitro.options.watchOptions);
			this.#watcher.on("add", debouncedReload).on("change", debouncedReload);
		}
	}
	async upgrade(req, socket, head) {
		if (this.proxyUpgrade(req, socket, head)) return;
		if (!this.#manager.upgrade) throw new HTTPError({
			status: 501,
			statusText: "Worker does not support upgrades."
		});
		return this.#manager.upgrade({ node: {
			req,
			socket,
			head
		} });
	}
	resolveWebSocketHooks(req) {
		return this.resolveWebSocketProxy(req) || this.#workerWebSocket();
	}
	listen(opts) {
		const server = serve({
			...opts,
			fetch: this.fetch,
			gracefulShutdown: false,
			plugins: [...opts?.plugins || [], webSocketPlugin(this.resolveWebSocketHooks)]
		});
		this.#listeners.push(server);
		server.ready().then(() => {
			if (!this.#devInfo.url && server.url) {
				this.#devInfo.url = server.url;
				this.#writeDevInfo();
			}
		}, () => {});
		if (server.node?.server) server.node.server.on("upgrade", (req, sock, head) => this.upgrade(req, sock, head));
		return server;
	}
	async close() {
		this.#closing = true;
		this.reloadSignal.close();
		await this.#reloadPromise?.catch(() => {});
		const drain = this.nitro.options.devServer.drain;
		if (!drain) await this.#shutdownWorker();
		await Promise.all([
			Promise.all(this.#listeners.map((l) => l.close())).then(() => {
				this.#listeners = [];
			}),
			drain ? this.#manager.shutdown() : this.#manager.close(),
			Promise.resolve(this.#watcher?.close()).then(() => {
				this.#watcher = void 0;
			})
		].map((p) => p.catch((error) => {
			consola.error(error);
		})));
		await this.#devInfoWrite;
	}
	reload() {
		this.#queueReload()?.catch(() => {}).finally(() => this.reloadSignal.bump());
	}
	#queueReload() {
		if (this.#closing) return;
		const nextReload = (this.#reloadPromise ?? Promise.resolve()).catch(() => {}).then(() => this.#reload());
		this.#reloadPromise = nextReload.finally(() => {
			if (this.#reloadPromise === nextReload) this.#reloadPromise = void 0;
		});
		return nextReload;
	}
	async #reload() {
		const drain = this.nitro.options.devServer.drain;
		if (!drain) await this.#shutdownWorker();
		const runnerName = this.nitro.options.devServer.runner || process.env.NITRO_DEV_RUNNER || "node-worker";
		this.#runnerName = runnerName;
		const runner = await loadRunner(runnerName, {
			...await resolveRunnerDeps(this.nitro, runnerName),
			name: `Nitro_${this.#workerIdCtr++}`,
			data: {
				entry: this.#entry,
				...this.#workerData
			},
			plugins: this.#plugins
		});
		runner.onMessage((message) => {
			if (message?.address) this.#bootedRunners.add(runner);
		});
		this.#runner = runner;
		await this.#manager.reload(runner, { drain });
	}
	sendMessage(message) {
		this.#manager.sendMessage(message);
	}
	onMessage(listener) {
		this.#manager.onMessage(listener);
	}
	offMessage(listener) {
		this.#manager.offMessage(listener);
	}
	async #shutdownWorker() {
		if (!this.#manager.ready || this.#runnerName === "miniflare") return;
		this.#shuttingDown = true;
		try {
			await shutdownRunner(this.#manager, { warn: (message) => this.nitro.logger.warn(message) });
		} finally {
			this.#shuttingDown = false;
		}
	}
	#writeDevInfo() {
		if (this.#closing) return;
		this.#devInfoWrite = this.#devInfoWrite.then(() => writeDevBuildInfo(this.nitro, this.#devInfo)).catch((error) => {
			this.nitro.logger.warn(`Failed to write dev build info: ${error instanceof Error ? error.message : String(error)}`);
		});
	}
	async #waitForBuild() {
		const timeout = r || L ? 6e4 : 6e3;
		await this.#manager.waitForReady(timeout);
	}
	#generateError() {
		const error = this.#buildError || this.#workerError;
		if (error) {
			try {
				error.unhandled = false;
				let id = error.id || error.path;
				if (id) {
					const cause = error.errors?.[0];
					const loc = error.location || error.loc || cause?.location || cause?.loc;
					if (loc) id += `:${loc.line}:${loc.column}`;
					error.stack = (error.stack || "").replace(/(^\s*at\s+.+)/m, `    at ${id}\n$1`);
				}
			} catch {}
			return new HTTPError(error);
		}
		return new Response(JSON.stringify({
			error: "Dev server is unavailable.",
			hint: "Please reload the page and check the console for errors if the issue persists."
		}, null, 2), {
			status: 503,
			statusText: "Dev server is unavailable",
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "no-store",
				Refresh: "3"
			}
		});
	}
};
function trackRunnerExchange(manager, addr) {
	const internal = manager;
	if (typeof internal._beginExchange !== "function") return;
	const runner = internal._runner;
	if (!runner || runner.address !== addr) throw new Error("The dev worker changed before the WebSocket connected");
	return internal._beginExchange(runner);
}
async function deploy(nitro, opts = {}) {
	const outputDir = nitro.options.output.dir;
	if (!existsSync(resolve(outputDir, "nitro.json"))) throw new Error(`No build output found in \`${outputDir}\`. Make sure to build first before deploying.`);
	const deployCommand = nitro.options.commands.deploy;
	if (!deployCommand) throw new Error(`The \`${nitro.options.preset}\` preset does not have a default deploy command.\n\nTry using a different preset with the \`--preset\` option, or configure a deploy command in the Nitro config, or deploy manually.`);
	if (typeof deployCommand === "function") {
		await deployCommand(nitro, opts);
		return;
	}
	const cwd = nitro.options.rootDir;
	const command = [deployCommand.replace(/(^|[\s:])\.\/(\S*)/g, `$1${relative(cwd, outputDir) || "."}/$2`), ...opts.args || []].join(" ");
	consola.info(`$ ${command}`);
	execSync(command, {
		stdio: "inherit",
		cwd
	});
}
const allowedExtensions = /* @__PURE__ */ new Set(["", ".json"]);
const linkParents = /* @__PURE__ */ new Map();
const HTML_ENTITIES = {
	"&lt;": "<",
	"&gt;": ">",
	"&amp;": "&",
	"&apos;": "'",
	"&quot;": "\""
};
function escapeHtml(text) {
	return text.replace(/&(lt|gt|amp|apos|quot);/g, (ch) => HTML_ENTITIES[ch] || ch);
}
async function extractLinks(html, from, res, crawlLinks, baseURL = "/") {
	const links = [];
	const _links = [];
	if (crawlLinks) await walk(parse$1(html), (node) => {
		if (!node.attributes?.href) return;
		const link = escapeHtml(node.attributes.href);
		if (!decodeURIComponent(link).startsWith("#") && allowedExtensions.has(getExtension(link))) _links.push(link);
	});
	const header = res.headers.get("x-nitro-prerender") || "";
	_links.push(...header.split(",").map((i) => decodeURIComponent(i.trim())));
	for (const link of _links.filter(Boolean)) {
		const _link = parseURL(link);
		if (_link.protocol || _link.host) continue;
		if (!_link.pathname.startsWith("/")) {
			const fromURL = new URL(from, "http://localhost");
			_link.pathname = new URL(_link.pathname, fromURL).pathname;
		}
		links.push(_link.pathname + _link.search);
	}
	for (const _link of links) {
		let link;
		try {
			link = decodeURI(withoutBase(_link, baseURL));
		} catch {
			continue;
		}
		const _parents = linkParents.get(link);
		if (_parents) _parents.add(from);
		else linkParents.set(link, /* @__PURE__ */ new Set([from]));
	}
	return links;
}
const EXT_REGEX = /\.[\da-z]+$/;
function getExtension(link) {
	return (parseURL(link).pathname.match(EXT_REGEX) || [])[0] || "";
}
function getLinkParents(route) {
	return [...linkParents.get(route) ?? []];
}
function clearLinkParents() {
	linkParents.clear();
}
function formatPrerenderRoute(route) {
	let str = `  ├─ ${route.route} (${route.generateTimeMS}ms)`;
	if (route.error) {
		const parents = route.linkedFrom;
		const errorColor = colors[route.error.status === 404 ? "yellow" : "red"];
		const errorLead = parents?.length ? "├──" : "└──";
		str += `\n  │ ${errorLead} ${errorColor(route.error.message || "unknown error")}`;
		if (parents?.length) str += `\n${parents.map((link) => `  │ └── Linked from ${link}`).join("\n")}`;
	}
	if (route.skip) str += colors.gray(" (skipped)");
	return colors.gray(str);
}
function matchesIgnorePattern(path, pattern) {
	if (typeof pattern === "string") {
		if (!PATTERN_MARKER_RE.test(pattern)) return path.startsWith(pattern);
		let regexp = ignorePatternCache.get(pattern);
		if (!regexp) {
			regexp = routeToRegExp(pattern);
			ignorePatternCache.set(pattern, regexp);
		}
		return regexp.test(path.split("?", 1)[0]);
	}
	if (typeof pattern === "function") return pattern(path) === true;
	if (pattern instanceof RegExp) return pattern.test(path);
	return false;
}
const PATTERN_MARKER_RE = /[*:]/;
const ignorePatternCache = /* @__PURE__ */ new Map();
const JsonSigRx = /^\s*["[{]|^\s*-?\d{1,16}(\.\d{1,17})?([Ee][+-]?\d+)?\s*$/;
async function prerender(nitro) {
	if (nitro.options.noPublicDir) {
		nitro.logger.warn("Skipping prerender since `noPublicDir` option is enabled.");
		return;
	}
	const routes = new Set(nitro.options.prerender.routes);
	const prerenderRulePaths = Object.entries(nitro.options.routeRules).filter(([path, options]) => options.prerender && !path.includes("*")).map((e) => e[0]);
	for (const route of prerenderRulePaths) routes.add(route);
	await nitro.hooks.callHook("prerender:routes", routes);
	if (routes.size === 0) {
		if (nitro.options.prerender.crawlLinks) routes.add("/");
		else return;
	}
	nitro.logger.info("Initializing prerenderer");
	nitro._prerenderedRoutes = [];
	const prerendererConfig = {
		...nitro.options._config,
		static: false,
		compressPublicAssets: false,
		rootDir: nitro.options.rootDir,
		renderer: nitro.options.renderer,
		services: nitro.options.services,
		virtual: { ...nitro.options.virtual },
		logLevel: 0,
		preset: "nitro-prerender",
		builder: prerenderBuilder(nitro),
		deps: {
			...nitro.options.deps,
			paths: { ...viteDepPaths(nitro) }
		}
	};
	await nitro.hooks.callHook("prerender:config", prerendererConfig);
	const nitroRenderer = await createNitro(prerendererConfig, { c12: { envName: [nitro.options.envName, "prerender"] } });
	nitroRenderer._pageTemplate = nitro._pageTemplate;
	nitroRenderer._serviceLoader = nitro._serviceLoader;
	const prerenderStartTime = Date.now();
	await nitro.hooks.callHook("prerender:init", nitroRenderer);
	await nitroRenderer.routing.sync();
	let path = relative(nitro.options.output.dir, nitro.options.output.publicDir);
	if (!path.startsWith(".")) path = `./${path}`;
	nitroRenderer.options.commands.preview = `npx serve ${path}`;
	nitroRenderer.options.output.dir = nitro.options.output.dir;
	const prerenderer = await startPrerenderer(nitroRenderer);
	const routeRules = createRouter();
	for (const [route, rules] of Object.entries(nitro.options.routeRules)) addRoute(routeRules, void 0, route, rules);
	const _getRouteRules = (path) => defu({}, ...findAllRoutes(routeRules, void 0, path).map((r) => r.data).reverse());
	const generatedRoutes = /* @__PURE__ */ new Set();
	const crawledLinkPaths = /* @__PURE__ */ new Map();
	const failedRoutes = /* @__PURE__ */ new Set();
	const skippedRoutes = /* @__PURE__ */ new Set();
	const displayedLengthWarns = /* @__PURE__ */ new Set();
	const outputByFile = /* @__PURE__ */ new Map();
	const caseInsensitiveFS = await isCaseInsensitiveFS(nitro.options.output.publicDir);
	const outputKey = (filePath) => caseInsensitiveFS ? filePath.toLowerCase() : filePath;
	const publicAssetBases = nitro.options.publicAssets.filter((a) => !!a.baseURL && a.baseURL !== "/" && !a.fallthrough).map((a) => withTrailingSlash(a.baseURL));
	for (const route of routes) {
		const base = publicAssetBases.find((base) => decodePath(route).startsWith(base));
		if (base) nitro.logger.warn(`Skipping prerender of \`${route}\`: \`${base}\` is a public assets directory, which only serves its own files. Move the route out of it.`);
	}
	const scannedPublicAssets = nitro.options.prerender.ignoreUnprefixedPublicAssets ? new Set(await scanUnprefixedPublicAssets(nitro)) : /* @__PURE__ */ new Set();
	const canPrerender = (route = "/") => {
		if (generatedRoutes.has(route) || skippedRoutes.has(route)) return false;
		if (nitro.options.prerender.ignore) {
			for (const pattern of nitro.options.prerender.ignore) if (matchesIgnorePattern(route, pattern)) return false;
		}
		if (publicAssetBases.some((base) => route.startsWith(base))) return false;
		if (scannedPublicAssets.has(route)) return false;
		if (_getRouteRules(route).prerender === false) return false;
		return true;
	};
	const canWriteToDisk = (route) => {
		if (route.route.includes("?") || route.route.split(/[/\\]/).includes("..")) return false;
		const FS_MAX_SEGMENT = 255;
		const FS_MAX_PATH_PUBLIC_HTML = 1024 - (nitro.options.output.publicDir.length + 10);
		if ((route.route.length >= FS_MAX_PATH_PUBLIC_HTML || route.route.split("/").some((s) => s.length > FS_MAX_SEGMENT)) && !displayedLengthWarns.has(route)) {
			displayedLengthWarns.add(route);
			const _route = route.route.slice(0, 60) + "...";
			if (route.route.length >= FS_MAX_PATH_PUBLIC_HTML) nitro.logger.warn(`Prerendering long route "${_route}" (${route.route.length}) can cause filesystem issues since it exceeds ${FS_MAX_PATH_PUBLIC_HTML}-character limit when writing to \`${nitro.options.output.publicDir}\`.`);
			else {
				nitro.logger.warn(`Skipping prerender of the route "${_route}" since it exceeds the ${FS_MAX_SEGMENT}-character limit in one of the path segments and can cause filesystem issues.`);
				return false;
			}
		}
		return true;
	};
	const generateRoute = async (route) => {
		const start = Date.now();
		const crawledPath = crawledLinkPaths.get(route);
		route = decodeURI(route);
		const routePath = crawledPath ? decodeURI(crawledPath) : route;
		if (!canPrerender(route)) {
			skippedRoutes.add(route);
			return;
		}
		generatedRoutes.add(route);
		const _route = { route };
		const encodedRoute = encodeURI(routePath);
		const req = toRequest(withBase(encodedRoute, nitro.options.baseURL), { headers: [["x-nitro-prerender", encodedRoute]] });
		const res = await prerenderer.fetch(req);
		let dataBuff = Buffer.from(await res.arrayBuffer());
		Object.defineProperty(_route, "contents", {
			get: () => {
				return dataBuff ? dataBuff.toString("utf8") : void 0;
			},
			set(value) {
				if (dataBuff) dataBuff = Buffer.from(value);
			}
		});
		Object.defineProperty(_route, "data", {
			get: () => {
				return dataBuff ? dataBuff.buffer : void 0;
			},
			set(value) {
				if (dataBuff) dataBuff = Buffer.from(value);
			}
		});
		if (![200, ...[
			301,
			302,
			303,
			304,
			307,
			308
		]].includes(res.status)) {
			_route.error = /* @__PURE__ */ new Error(`[${res.status}] ${res.statusText}`);
			_route.error.status = res.status;
			_route.error.statusText = res.statusText;
		}
		_route.generateTimeMS = Date.now() - start;
		const contentType = res.headers.get("content-type") || "";
		const isImplicitHTML = !routePath.endsWith(".html") && contentType.includes("html") && !JsonSigRx.test(dataBuff.subarray(0, 32).toString("utf8"));
		const routeWithIndex = routePath.endsWith("/") ? routePath + "index" : routePath;
		const htmlPath = routePath.endsWith("/") || nitro.options.prerender.autoSubfolderIndex ? joinURL(routePath, "index.html") : routePath + ".html";
		_route.fileName = withoutBase(isImplicitHTML ? htmlPath : routeWithIndex, nitro.options.baseURL);
		const inferredContentType = src_default.getType(_route.fileName) || "text/plain";
		_route.contentType = contentType || inferredContentType;
		await nitro.hooks.callHook("prerender:generate", _route, nitro);
		const filePath = join(nitro.options.output.publicDir, _route.fileName);
		const claimed = outputByFile.get(outputKey(filePath));
		if (_route.contentType !== inferredContentType && !claimed) {
			const prerenderMeta = getPrerenderMeta(nitro);
			prerenderMeta[_route.fileName] ||= {};
			prerenderMeta[_route.fileName].contentType = _route.contentType;
		}
		if (_route.error) {
			_route.linkedFrom = getLinkParents(_route.route);
			failedRoutes.add(_route);
		}
		if (_route.skip || _route.error) {
			await nitro.hooks.callHook("prerender:route", _route);
			nitro.logger.log(formatPrerenderRoute(_route));
			dataBuff = void 0;
			return _route;
		}
		if (claimed) {
			if (claimed.hash === hashContents(dataBuff)) nitro._prerenderedRoutes.push(_route);
			else {
				nitro.logger.warn(`Routes \`${claimed.route}\` and \`${route}\` both prerender to \`${_route.fileName}\` with different contents. Keeping the output of \`${claimed.route}\`.`);
				_route.skip = true;
			}
		} else if (canWriteToDisk(_route) && filePath.startsWith(nitro.options.output.publicDir)) {
			outputByFile.set(outputKey(filePath), {
				route,
				hash: hashContents(dataBuff)
			});
			await writeFile$1(filePath, dataBuff);
			nitro._prerenderedRoutes.push(_route);
		} else _route.skip = true;
		if (!_route.error) {
			const crawlLinks = (nitro.options.prerender.crawlLinks ?? false) && (isImplicitHTML || routePath.endsWith(".html"));
			const extractedLinks = await extractLinks(crawlLinks ? dataBuff.toString("utf8") : "", routePath, res, crawlLinks, nitro.options.baseURL);
			for (const _link of extractedLinks) {
				const link = withoutBase(_link, nitro.options.baseURL);
				if (canPrerender(link) && !routes.has(link)) {
					if (link !== _link) crawledLinkPaths.set(link, _link);
					routes.add(link);
				}
			}
		}
		await nitro.hooks.callHook("prerender:route", _route);
		nitro.logger.log(formatPrerenderRoute(_route));
		dataBuff = void 0;
		return _route;
	};
	nitro.logger.info(nitro.options.prerender.crawlLinks ? `Prerendering ${routes.size} initial routes with crawler` : `Prerendering ${routes.size} routes`);
	clearLinkParents();
	const generateRouteOrFail = async (route) => {
		const start = Date.now();
		try {
			return await generateRoute(route);
		} catch (error) {
			const _route = {
				route: safeDecodeURI(route),
				generateTimeMS: Date.now() - start,
				error: {
					status: error?.status,
					statusText: error?.statusText,
					message: error instanceof Error ? error.message : String(error)
				}
			};
			_route.linkedFrom = getLinkParents(_route.route);
			failedRoutes.add(_route);
			nitro.logger.log(formatPrerenderRoute(_route));
			throw error;
		}
	};
	await runParallel(routes, generateRouteOrFail, {
		concurrency: nitro.options.prerender.concurrency || 1,
		interval: nitro.options.prerender.interval
	});
	await prerenderer.close();
	for (const route of failedRoutes) route.linkedFrom = getLinkParents(route.route);
	await nitro.hooks.callHook("prerender:done", {
		prerenderedRoutes: nitro._prerenderedRoutes,
		failedRoutes: [...failedRoutes]
	});
	if (failedRoutes.size > 0 && nitro._prerenderedRoutes.length === 0) {
		logPrerenderErrors(nitro, failedRoutes);
		throw new Error(`Prerendered 0 routes. All ${failedRoutes.size} route(s) failed, so nothing was written to \`${prettyPath(nitro.options.output.publicDir)}\`.` + missingRendererHint(nitro));
	}
	const ignoreStatusCodes = nitro.options.prerender.ignoreStatusCodes || [];
	const fatalRoutes = new Set([...failedRoutes].filter((route) => !ignoreStatusCodes.includes(route.error.status)));
	if (nitro.options.prerender.failOnError && fatalRoutes.size > 0) {
		logPrerenderErrors(nitro, fatalRoutes);
		throw new Error("Exiting due to prerender errors.", { cause: `${fatalRoutes.size} route(s) failed to prerender:\n${formatFailedRoutes(fatalRoutes)}\n\nFix the routes above, add them to \`prerender.ignore\`, add their status codes to \`prerender.ignoreStatusCodes\`, or set \`prerender.failOnError\` to \`false\` to continue the build.` });
	}
	const prerenderTimeInMs = Date.now() - prerenderStartTime;
	nitro.logger.info(`Prerendered ${nitro._prerenderedRoutes.length} routes in ${prerenderTimeInMs / 1e3} seconds`);
	if (nitro.options.compressPublicAssets) await compressPublicAssets(nitro);
}
function prerenderBuilder(nitro) {
	if (nitro.options.builder === "vite") return resolveRolldown(nitro.options.rootDir, { paths: viteDepPaths(nitro) }) ? "rolldown" : false;
	return nitro.options.builder;
}
async function startPrerenderer(nitroRenderer) {
	const prerenderer = await createPrerenderer(nitroRenderer);
	let onClose;
	try {
		await Promise.race([prerenderer.waitForReady(6e4), new Promise((_resolve, reject) => {
			onClose = (_runner, cause) => reject(cause ?? /* @__PURE__ */ new Error("Prerender worker closed before becoming ready"));
			prerenderer.onClose(onClose);
		})]);
	} catch (error) {
		await prerenderer.close();
		throw error;
	} finally {
		prerenderer.offClose(onClose);
	}
	return prerenderer;
}
async function createPrerenderer(nitroRenderer) {
	if (nitroRenderer.options.builder === false) {
		const { startUnbundledPrerenderer } = await import("../_build/shared6.mjs");
		return startUnbundledPrerenderer(nitroRenderer);
	}
	await build(nitroRenderer);
	const serverFilename = typeof nitroRenderer.options.rollupConfig?.output?.entryFileNames === "string" ? nitroRenderer.options.rollupConfig.output.entryFileNames : "index.mjs";
	const serverEntrypoint = resolve(nitroRenderer.options.output.serverDir, serverFilename);
	return new EnvServer({
		runner: "node-worker",
		entry: serverEntrypoint
	}).start();
}
function logPrerenderErrors(nitro, failedRoutes) {
	nitro.logger.log("\nErrors prerendering:");
	for (const route of failedRoutes) nitro.logger.log(formatPrerenderRoute(route));
	nitro.logger.log("");
}
function missingRendererHint(nitro) {
	if (nitro.options.renderer) return "";
	if (nitro.options.builder === "vite") return " No Vite SSR entry was detected. If the app renders HTML, place `entry-server` in `app/`, `src/` or the project root, or set `environments.ssr.build.rollupOptions.input` in the Vite config.";
	return " No `renderer` is configured. Check that the app has a route or renderer able to serve the prerendered routes.";
}
function safeDecodeURI(route) {
	try {
		return decodeURI(route);
	} catch {
		return route;
	}
}
function hashContents(data) {
	return createHash("sha256").update(data).digest("hex");
}
function formatFailedRoutes(failedRoutes) {
	return [...failedRoutes].map((route) => {
		const status = route.error ? [route.error.status, route.error.statusText].filter(Boolean).join(" ") : "";
		return `  - ${route.route}${status ? ` (${status})` : ""}`;
	}).join("\n");
}
async function runTask(taskEvent, opts) {
	return await (await _getTasksContext(opts)).devFetch(`/_nitro/tasks/${taskEvent.name}`, {
		method: "POST",
		body: taskEvent
	});
}
async function listTasks(opts) {
	return (await (await _getTasksContext(opts, { defaultTimeout: 3e4 })).devFetch("/_nitro/tasks")).tasks;
}
const _devHint = `(is dev server running?)`;
async function _getTasksContext(opts, internalOpts) {
	const cwd = resolve(process.cwd(), opts?.cwd || ".");
	const buildDir = resolve(cwd, opts?.buildDir || "node_modules/.nitro");
	const timeout = opts?.timeout ?? internalOpts?.defaultTimeout;
	const buildInfoPath = resolve(buildDir, "nitro.dev.json");
	if (!existsSync(buildInfoPath)) throw new Error(`Missing info file: \`${buildInfoPath}\` ${_devHint}`);
	const buildInfo = JSON.parse(await readFile(buildInfoPath, "utf8"));
	if (!buildInfo.dev?.pid || !buildInfo.dev?.workerAddress) throw new Error(`Missing dev server info in: \`${buildInfoPath}\` ${_devHint}`);
	if (!_pidIsRunning(buildInfo.dev.pid)) throw new Error(`Dev server is not running (pid: ${buildInfo.dev.pid})`);
	const baseURL = `http://${buildInfo.dev.workerAddress.host || "localhost"}:${buildInfo.dev.workerAddress.port || "3000"}`;
	const socketPath = buildInfo.dev.workerAddress.socketPath;
	const devFetch = (path, options) => {
		return new Promise((resolve, reject) => {
			let url = withBase(path, baseURL);
			if (options?.query) url = withQuery(url, options.query);
			const request = httpNative.request(url, {
				socketPath,
				method: options?.method,
				...timeout ? { timeout } : {},
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json"
				}
			}, (response) => {
				if (!response.statusCode || response.statusCode >= 400 && response.statusCode < 600) {
					reject(new Error(response.statusMessage));
					return;
				}
				let data = "";
				response.on("data", (chunk) => data += chunk).on("end", () => resolve(JSON.parse(data))).on("error", (e) => reject(e));
			});
			if (timeout) request.on("timeout", () => {
				request.destroy(/* @__PURE__ */ new Error(`Request timed out after ${timeout}ms ${_devHint}`));
			});
			request.on("error", (e) => reject(e));
			if (options?.body) request.write(JSON.stringify(options.body));
			request.end();
		});
	};
	return {
		buildInfo,
		devFetch
	};
}
function _pidIsRunning(pid) {
	try {
		process.kill(pid, 0);
		return true;
	} catch {
		return false;
	}
}
export { NitroDevApp, createDevServer, deploy, listTasks, prerender, runTask };
