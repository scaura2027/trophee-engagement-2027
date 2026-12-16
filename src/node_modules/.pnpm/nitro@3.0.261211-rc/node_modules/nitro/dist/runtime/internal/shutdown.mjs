import { useNitroHooks } from "./app.mjs";
function setupCloseHooks(server) {
	const closeServer = server.close.bind(server);
	let shutdown;
	let closeHooks;
	server.close = (closeActiveConnections) => {
		const closing = closeServer(closeActiveConnections);
		shutdown ??= callShutdownHooks({
			timeout: resolveShutdownTimeout(server),
			closing
		});
		return closing.finally(() => closeHooks ??= shutdown.then(callCloseHooks));
	};
}
async function callCloseHooks() {
	try {
		await useNitroHooks().callHook("close");
	} catch (error) {
		console.error("[nitro] Error while calling `close` hooks:", error);
	}
}
async function callShutdownHooks({ timeout, closing }) {
	const controller = new AbortController();
	let pending = 0;
	let timer;
	await new Promise((resolve) => {
		timer = setTimeout(() => {
			console.warn(`[nitro] Shutdown did not finish within ${timeout}ms.`);
			controller.abort();
			resolve();
		}, timeout);
		const waitUntil = (promise) => {
			pending++;
			Promise.resolve(promise).catch((error) => console.error("[nitro] Error while shutting down:", error)).finally(() => --pending || resolve());
		};
		waitUntil(closing.catch(() => {}));
		waitUntil(Promise.resolve(useNitroHooks().callHook("shutdown", {
			waitUntil,
			signal: controller.signal
		})));
	});
	clearTimeout(timer);
}
function resolveShutdownTimeout(server) {
	const config = server.options?.gracefulShutdown;
	return (typeof config === "object" && config.gracefulTimeout || Number.parseInt(globalThis.process?.env?.SERVER_SHUTDOWN_TIMEOUT || "") || 5) * 1e3;
}
export { setupCloseHooks };
