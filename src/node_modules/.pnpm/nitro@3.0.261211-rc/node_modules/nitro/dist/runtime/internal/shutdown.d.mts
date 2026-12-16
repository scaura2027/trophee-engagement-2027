import { Server } from "srvx";
/**
 * Call the Nitro `shutdown` and `close` hooks when the server shuts down.
 *
 * srvx handles graceful shutdown on `SIGINT` and `SIGTERM` by calling `server.close()`,
 * with no knowledge of Nitro hooks. Wrapping `close` covers both the signal path and
 * explicit `server.close()` calls, and keeps hooks awaited as part of the shutdown.
 *
 * `shutdown` hooks are called as soon as the server starts closing. Until the HTTP drain ends
 * and the work registered with `waitUntil` settles, for up to the graceful shutdown timeout of
 * srvx, more work can be registered. `close` hooks are called after that.
 *
 * Hooks run once (a forced close after the graceful timeout awaits the same call) and
 * also run if the underlying close fails.
 */
export declare function setupCloseHooks(server: Server): void;