import "#nitro/virtual/polyfills";
import { useNitroApp, useNitroHooks } from "nitro/app";
import { startScheduleRunner } from "#nitro/runtime/task";
import { trapUnhandledErrors } from "#nitro/runtime/error/hooks";
import { resolveWebsocketHooks } from "#nitro/runtime/app";
import { tracingSrvxPlugins } from "#nitro/virtual/tracing";
import { serverEntryOptions } from "#nitro/virtual/server-entry";
const nitroApp = useNitroApp();
const nitroHooks = useNitroHooks();
trapUnhandledErrors();
if (import.meta._tasks) startScheduleRunner({});
var nitro_serve_default = {
	...serverEntryOptions,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins],
	websocket: import.meta._websocket ? { resolve: resolveWebsocketHooks } : void 0,
	ipc: { onClose: () => nitroHooks.callHook("close") }
};
export { nitro_serve_default as default };
