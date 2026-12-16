import { NitroApp, ResolvedRouteRules } from "nitro/types";
import { ServerRequest } from "srvx";
import { H3Route, Middleware, WebSocketHooks } from "h3";
import { MatchedRoute } from "rou3";
import { FetchContext } from "../_chunks/sub-request.mjs";
declare global {
  var __nitro__: Partial<Record<"default" | "prerender" | (string & {}), NitroApp | undefined>> | undefined;
}
export declare function useNitroApp(): NitroApp;
export declare function useNitroHooks(): NonNullable<NitroApp["hooks"]>;
/**
 * Call a route of the Nitro app in-process.
 *
 * @param context Context of the request, or the current request (`event.req`) or event to inherit
 *   its context, `runtime` (without `runtime.node`), `waitUntil` and `ip` from. Only the context is
 *   inherited when `resource` is a `Request` passed without `init`.
 */
export declare function serverFetch(resource: string | URL | Request, init?: RequestInit, context?: FetchContext): Promise<Response>;
export declare function resolveWebsocketHooks(req: ServerRequest): Promise<Partial<WebSocketHooks>>;
/**
 * Call a route of the Nitro app in-process for paths starting with `/`, or use global `fetch` otherwise.
 *
 * @param context Context of an in-process request, or the current request (`event.req`) or event to
 *   inherit its context, `runtime` (without `runtime.node`), `waitUntil` and `ip` from.
 */
export declare function fetch(resource: string | URL | Request, init?: RequestInit, context?: FetchContext): Promise<Response>;
/**
 * Get the resolved route rules for a method and pathname.
 *
 * The result is memoized and shared, so treat it as read-only.
 */
export declare function getRouteRules(method: string, pathname: string): {
  routeRules: ResolvedRouteRules;
};
/**
 * Middleware that runs the route-rule middleware (`redirect`, `headers`,
 * `cors`, ...) matched for the current request, except `cache` (see
 * `createCacheRuleMiddleware`). The composed chain is cached per memoized
 * match, so each distinct match is composed once.
 *
 * `event.context.routeRules` is assigned earlier, from `~findRoute`, so it is
 * populated for every middleware regardless of its position in the chain.
 */
export declare function createRouteRulesMiddleware(): Middleware;
/**
 * Middleware that runs the `cache` route rule matched for the current request.
 * The rule dispatches the matched route handler itself, so it is registered
 * after global and routed middleware for them to run on cached routes too.
 *
 * The rule is matched by `createRouteRulesMiddleware`, on the same pathname as
 * the other rules, even if a middleware rewrites `event.url` in between.
 */
export declare function createCacheRuleMiddleware(): Middleware;
/**
 * Middleware that runs the routed (`server/middleware/**` with a route)
 * middleware matched for the current request. Chains are cached by the identity
 * of the matched handlers (a trie keyed on the router's stable data slots), so
 * the cache is bounded by the number of distinct match combinations rather than
 * by request pathnames.
 */
export declare function createRoutedMiddleware(findRoutedMiddleware: (method: string, pathname: string) => RoutedMatch[]): Middleware;
export declare function createMethodNotAllowedMatcher(findRoute: (method: string, pathname: string) => unknown, methods: string[]): (method: string, pathname: string) => MatchedRoute<H3Route> | undefined;
type RoutedMatch = {
  data: Middleware;
  params?: Record<string, string>;
};
export {};