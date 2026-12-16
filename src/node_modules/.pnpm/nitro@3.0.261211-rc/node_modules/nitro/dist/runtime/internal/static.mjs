import { HTTPError, defineHandler } from "h3";
import { decodePath, withLeadingSlash, withoutTrailingSlash } from "../_libs/ufo.mjs";
import { getAsset, hasAsset, hasEncodedVariants, isPublicAssetBaseURL, isPublicAssetURL, readAsset, resolveAsset } from "#nitro/virtual/public-assets";
const METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
const Encodings = {
	br: ".br",
	gzip: ".gz",
	zstd: ".zst",
	identity: ""
};
const encodingsCache = /* @__PURE__ */ new Map();
const noCacheHeaders = { "cache-control": "no-store" };
const RANGE_RE = /^bytes=(\d*)-(\d*)$/i;
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	const path = withLeadingSlash(withoutTrailingSlash(event.url.pathname));
	let id = path.includes("%") ? decodePath(path) : path;
	if (!hasAsset(id) && !isPublicAssetBaseURL(id)) return;
	const encodings = getEncodings(event.req.headers.get("accept-encoding") || "");
	const assetId = resolveAsset(id, encodings);
	const asset = assetId ? getAsset(assetId) : void 0;
	if (hasEncodedVariants(id)) {
		event.res.headers.append("Vary", "Accept-Encoding");
		event.res.errHeaders.append("Vary", "Accept-Encoding");
	}
	if (!asset) {
		if (isPublicAssetURL(id)) throw new HTTPError({
			status: 404,
			headers: noCacheHeaders
		});
		return;
	}
	id = assetId;
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", asset._lastModified ??= new Date(asset.mtime).toUTCString());
	const precondition = evaluatePreconditions(event.req.headers, asset);
	if (precondition === 412) throw new HTTPError({
		status: 412,
		headers: noCacheHeaders
	});
	if (precondition === 304) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	let range;
	if (!asset.encoding && asset.size > 0) {
		event.res.headers.set("Accept-Ranges", "bytes");
		const ifRange = event.req.headers.get("if-range");
		if (event.req.method === "GET" && (!ifRange || ifRange === asset.etag && !ifRange.startsWith("W/"))) range = parseRange(event.req.headers.get("range") || "", asset.size);
	}
	if (range === "unsatisfiable") throw new HTTPError({
		status: 416,
		headers: {
			...noCacheHeaders,
			"Content-Range": `bytes */${asset.size}`
		}
	});
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	const toBody = (data) => {
		assertAssetData(data);
		if (event.req.method === "HEAD" && data instanceof ReadableStream) data.cancel().catch(() => {});
		if (!range) return data;
		const length = range.end - range.start + 1;
		event.res.status = 206;
		event.res.headers.set("Content-Range", `bytes ${range.start}-${range.end}/${asset.size}`);
		event.res.headers.set("Content-Length", length.toString());
		return data instanceof Uint8Array && data.byteLength > length ? data.subarray(range.start, range.end + 1) : data;
	};
	const data = range ? readAsset(id, range) : readAsset(id);
	return typeof data?.then === "function" ? data.then(toBody) : toBody(data);
});
function assertAssetData(data) {
	if (data === null || data === void 0) throw new HTTPError({
		status: 404,
		headers: noCacheHeaders
	});
	return data;
}
function evaluatePreconditions(headers, asset) {
	const ifMatch = headers.get("if-match");
	if (ifMatch === null ? isModifiedSince(asset.mtime, headers.get("if-unmodified-since")) : !matchesETag(ifMatch, asset.etag, true)) return 412;
	const ifNoneMatch = headers.get("if-none-match");
	if (ifNoneMatch === null ? isModifiedSince(asset.mtime, headers.get("if-modified-since")) === false : matchesETag(ifNoneMatch, asset.etag, false)) return 304;
}
function matchesETag(header, etag, strong) {
	if (header.trim() === "*") return true;
	if (!etag || strong && etag.startsWith("W/")) return false;
	const opaque = etag.replace(/^W\//, "");
	return header.split(",").some((candidate) => {
		candidate = candidate.trim();
		return strong ? candidate === etag : candidate.replace(/^W\//, "") === opaque;
	});
}
function isModifiedSince(mtime, header) {
	if (!header) return;
	const since = Date.parse(header);
	const modified = Date.parse(mtime);
	if (Number.isNaN(since) || Number.isNaN(modified)) return;
	return Math.floor(modified / 1e3) * 1e3 > since;
}
function getEncodings(header) {
	let encodings = encodingsCache.get(header);
	if (!encodings) {
		encodings = parseAcceptEncoding(header);
		if (header.length > 256) return encodings;
		if (encodingsCache.size >= 64) encodingsCache.delete(encodingsCache.keys().next().value);
		encodingsCache.set(header, encodings);
	}
	return encodings;
}
function parseAcceptEncoding(header) {
	const weights = /* @__PURE__ */ new Map();
	for (const entry of header.split(",")) {
		const [name, ...parameters] = entry.split(";");
		const quality = parameters.map((parameter) => parameter.trim().split("=")).find(([key]) => key.trim().toLowerCase() === "q")?.[1];
		const weight = quality === void 0 ? 1 : Number.parseFloat(quality);
		const token = name.trim().toLowerCase();
		weights.set(token, Math.max(weights.get(token) ?? 0, Number.isNaN(weight) ? 1 : weight));
	}
	const encodings = Object.entries(Encodings).map(([name, ext]) => ({
		ext,
		weight: weights.get(name) ?? weights.get("*") ?? 0
	})).filter((entry) => entry.weight > 0).sort((a, b) => b.weight - a.weight).map((entry) => entry.ext);
	return encodings.includes("") ? encodings : [...encodings, ""];
}
function parseRange(header, size) {
	const match = RANGE_RE.exec(header);
	if (!match || size === 0) return;
	const [, startStr, endStr] = match;
	if (!startStr) {
		if (!endStr) return;
		const suffix = Number(endStr);
		if (suffix === 0) return "unsatisfiable";
		return {
			start: Math.max(size - suffix, 0),
			end: size - 1
		};
	}
	const start = Number(startStr);
	if (endStr && Number(endStr) < start) return;
	if (start >= size) return "unsatisfiable";
	return {
		start,
		end: endStr ? Math.min(Number(endStr), size - 1) : size - 1
	};
}
export { static_default as default };
