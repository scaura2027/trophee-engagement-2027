import { NitroAsyncContext } from "nitro/types";
import { ServerRequest } from "srvx";
import { UseContext } from "../_libs/unctx.mjs";
export declare const nitroAsyncContext: UseContext<NitroAsyncContext>;
/**
 *
 * Access to the current Nitro request.
 *
 * @experimental
 *  - Requires `experimental.asyncContext: true` config to work.
 *  - Works in Node.js and limited runtimes only
 *
 */
export declare function useRequest(): ServerRequest;