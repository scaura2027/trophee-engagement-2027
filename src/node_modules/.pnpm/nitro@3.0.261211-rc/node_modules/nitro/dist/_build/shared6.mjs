import { EnvServer } from "env-runner";
import { scanHandlers } from "../_chunks/nitro2.mjs";
import { prepareUnbundledApp, unbundledPlugins } from "./shared4.mjs";
async function startUnbundledPrerenderer(nitro) {
	await nitro.hooks.callHook("build:before", nitro);
	await scanHandlers(nitro);
	nitro.routing.sync();
	const { entry, virtual } = await prepareUnbundledApp(nitro);
	await nitro.hooks.callHook("compiled", nitro);
	return new EnvServer({
		runner: "node-worker",
		name: "nitro-prerender",
		entry,
		data: { virtual },
		plugins: await unbundledPlugins(nitro)
	}).start();
}
export { startUnbundledPrerenderer };
