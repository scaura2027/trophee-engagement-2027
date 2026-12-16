import { EventHandlerRequest, EventHandlerWithFetch, H3Event, HTTPError, HTTPResponse, defineHandler, defineMiddleware, defineWebSocketHandler, html } from "h3";
import { FastResponse } from "srvx";
import { NitroConfig } from "nitro/types";
import { FetchContext } from "./_chunks/sub-request.mjs";
import { definePlugin } from "./internal/plugin.mjs";
import { defineRouteMeta } from "./internal/meta.mjs";
import { defineErrorHandler } from "./internal/error/utils.mjs";
import { defineServerEntry } from "./internal/server-entry.mjs";
export declare function defineConfig(config: Omit<NitroConfig, "rootDir">): Omit<NitroConfig, "rootDir">;
/**
 * Call a route of the Nitro app in-process.
 *
 * @param context Context of the request, or the current request (`event.req`) or event to inherit
 *   its context, `runtime` (without `runtime.node`), `waitUntil` and `ip` from. Only the context is
 *   inherited when `resource` is a `Request` passed without `init`.
 */
export declare function serverFetch(resource: string | URL | Request, init?: RequestInit, context?: FetchContext): Promise<Response>;
/**
 * Call a route of the Nitro app in-process for paths starting with `/`, or use global `fetch` otherwise.
 *
 * @param context Context of an in-process request, or the current request (`event.req`) or event to
 *   inherit its context, `runtime` (without `runtime.node`), `waitUntil` and `ip` from.
 */
export declare function fetch(resource: string | URL | Request, init?: RequestInit, context?: FetchContext): Promise<Response>;
export { type EventHandlerRequest, type EventHandlerWithFetch, type FastResponse, type H3Event, HTTPError, HTTPResponse, defineErrorHandler, defineHandler, defineMiddleware, definePlugin, defineRouteMeta, defineServerEntry, defineWebSocketHandler, html };