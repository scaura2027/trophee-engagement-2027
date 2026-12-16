import "#nitro/virtual/polyfills";
import { NodeRequest } from "srvx/node";
import { useNitroApp } from "nitro/app";
const nitroApp = useNitroApp();
async function handle(req) {
	const request = new NodeRequest({ req });
	return nitroApp.fetch(request);
}
export { handle as default };
