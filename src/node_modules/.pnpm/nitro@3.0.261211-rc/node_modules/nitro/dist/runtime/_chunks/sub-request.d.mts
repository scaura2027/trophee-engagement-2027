import { H3EventContext, HTTPEvent } from "h3";
import { ServerRequest, ServerRequestContext } from "srvx";
/**
 * Context of an in-process request: either a context object, or the current
 * request (`event.req`) or event, whose context, `runtime` (without
 * `runtime.node`), `waitUntil` and `ip` the in-process request inherits.
 */
export type FetchContext = ServerRequestContext | H3EventContext | ServerRequest | HTTPEvent;
export declare function createSubRequest(resource: string | URL | Request, init: RequestInit | undefined, context: FetchContext | undefined): ServerRequest;
/**
 * Add keys to the context of an in-process request, keeping the parent
 * request of `context` (if any) to inherit from.
 */
export declare function extendFetchContext(context: FetchContext | undefined, extra: ServerRequestContext): FetchContext;