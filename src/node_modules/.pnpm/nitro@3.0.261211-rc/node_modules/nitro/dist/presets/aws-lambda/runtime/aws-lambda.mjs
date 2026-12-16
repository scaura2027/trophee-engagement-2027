import "#nitro/virtual/polyfills";
import { handleLambdaEvent } from "srvx/aws-lambda";
import { useNitroApp } from "nitro/app";
const nitroApp = useNitroApp();
async function handler(event, context) {
	return handleLambdaEvent(nitroApp.fetch, event, context);
}
export { handler };
