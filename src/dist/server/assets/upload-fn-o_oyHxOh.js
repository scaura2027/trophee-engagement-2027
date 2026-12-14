import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { a as isTemplateDemoError, c as templateDemoRefusalResponse, p as assert } from "./context-CwKR0ONu.js";
import { t as upload } from "./file-upload-CYo7vLcs.js";
import { r as createServerFn } from "../server.js";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/core/upload-fn.js?tss-serverfn-split
var uploadServerFn_createServerFn_handler = createServerRpc({
	id: "dfbbbda27104b0593e07212972f58afec97cd971011ee057a169b30df9421023",
	name: "uploadServerFn",
	filename: "node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/core/upload-fn.js"
}, (opts) => uploadServerFn.__executeServer(opts));
var uploadServerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(uploadServerFn_createServerFn_handler, async ({ data }) => {
	const actionJson = data.get("action");
	const file = data.get("file");
	assert(typeof actionJson === "string", "upload: action is required");
	assert(file instanceof File, "upload: file is required");
	const action = JSON.parse(actionJson);
	try {
		const attachment = await upload(action, file);
		return new Response(JSON.stringify(attachment), { headers: { "Content-Type": "application/json" } });
	} catch (error) {
		if (!isTemplateDemoError(error)) throw error;
		return templateDemoRefusalResponse();
	}
});
export { uploadServerFn_createServerFn_handler };
