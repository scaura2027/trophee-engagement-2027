import { assert } from "../assertions.js";
import { isTemplateDemoError, templateDemoRefusalResponse } from "../template-demo.js";
import { upload } from "./file-upload.js";
import { createServerFn } from "@tanstack/react-start";

//#region src/core/upload-fn.ts
const uploadServerFn = createServerFn({ method: "POST" }).validator((data) => data).handler(async ({ data }) => {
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

//#endregion
export { uploadServerFn };