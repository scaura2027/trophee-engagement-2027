import { createOcacheRuleHandler } from "h3/rules/cache";
import { FastResponse } from "srvx";
import { cacheHandlerDefaults } from "#nitro/virtual/cache";
import { cacheStorage, defaultOnError } from "./cache.mjs";
const cache = /* @__PURE__ */ createOcacheRuleHandler({
	storage: cacheStorage,
	defaults: {
		group: "nitro/route-rules",
		onError: defaultOnError,
		createResponse: (body, init) => new FastResponse(body, init),
		...cacheHandlerDefaults
	}
});
export { cache };
