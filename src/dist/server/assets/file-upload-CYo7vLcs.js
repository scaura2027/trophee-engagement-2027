import { l as softrApiUrl, r as fetch, u as sessionConfig } from "./context-CwKR0ONu.js";
import { g as readSessionToken, n as assertCanChange } from "./session-C-7WN6No.js";
import { r as describeFailure } from "./record-D4HFSTRb.js";
import { randomUUID } from "node:crypto";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/core/file-upload.js
async function upload(action, file) {
	assertCanChange(`Upload "${action.id}"`);
	const { applicationId } = sessionConfig();
	const baseUrl = softrApiUrl("SOFTR_PLATFORM_API_URL");
	const uploadUrl = new URL(`${baseUrl}/v1/vibe/applications/${applicationId}/actions/${action.id}/uploads`);
	uploadUrl.searchParams.set("fileName", file.name);
	const formData = new FormData();
	formData.append("file", file);
	const token = readSessionToken();
	const res = await fetch(uploadUrl.toString(), {
		method: "POST",
		headers: token ? { Authorization: `Bearer ${token}` } : {},
		body: formData
	});
	if (!res.ok) throw new Error(`File upload failed: ${await describeFailure(res)}`);
	const resultJSON = await res.json();
	return {
		url: resultJSON.url,
		filename: resultJSON.filename || "Untitled file",
		id: resultJSON.id || randomUUID(),
		type: resultJSON.type ?? null
	};
}
export { upload as t };
