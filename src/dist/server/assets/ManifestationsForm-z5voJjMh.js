import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
// src/components/ManifestationsForm.tsx?tss-serverfn-split
/**
* Create or rename one manifestation: its name is the only field the table has to fill in. Delete is the
* list's own row menu, through `deleteRecord`.
*/
var recordQuery = defineQuery({
	id: "formLoadManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var createMutation = defineMutation({
	id: "formCreateManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "create",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var updateMutation = defineMutation({
	id: "formUpdateManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "update",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var deleteMutation = defineMutation({
	id: "formDeleteManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var NameSchema = z.object({ name: z.string().trim().min(1, "Indiquez le nom de la manifestation") });
var loadName_createServerFn_handler = createServerRpc({
	id: "f4dde3d10dcdaed4e11a51155ac9e4fbfec243b4163b7d3d146474ecc4872bda",
	name: "loadName",
	filename: "src/components/ManifestationsForm.tsx"
}, (opts) => loadName.__executeServer(opts));
var loadName = createServerFn().validator(z.object({ recordId: z.string().min(1) })).handler(loadName_createServerFn_handler, async ({ data }) => {
	const record = await ds.get(recordQuery, { id: data.recordId });
	return record === null ? null : record.fields.nomDeLaManifestation ?? "";
});
var createRecord_createServerFn_handler = createServerRpc({
	id: "1988b345dc077409294734a92a6b411e2164159fafff27bfb9fff0bb9cbbed9a",
	name: "createRecord",
	filename: "src/components/ManifestationsForm.tsx"
}, (opts) => createRecord.__executeServer(opts));
var createRecord = createServerFn({ method: "POST" }).validator(NameSchema).handler(createRecord_createServerFn_handler, async ({ data }) => {
	return ds.create(createMutation, { data: { nomDeLaManifestation: data.name } });
});
var updateRecord_createServerFn_handler = createServerRpc({
	id: "8dc36137dffd3f7de2b3faf68756bcf814a6b0bfe2511389319b7e13c751f7ea",
	name: "updateRecord",
	filename: "src/components/ManifestationsForm.tsx"
}, (opts) => updateRecord.__executeServer(opts));
var updateRecord = createServerFn({ method: "POST" }).validator(NameSchema.extend({ recordId: z.string().min(1) })).handler(updateRecord_createServerFn_handler, async ({ data }) => {
	return ds.update(updateMutation, {
		id: data.recordId,
		data: { nomDeLaManifestation: data.name }
	});
});
/** Exported for the list's row menu, whose Delete is this same write. */
var deleteRecord_createServerFn_handler = createServerRpc({
	id: "4b05ef54f20410beed4701ef986de076df4e11e918b010322d2944e24cb3c49c",
	name: "deleteRecord",
	filename: "src/components/ManifestationsForm.tsx"
}, (opts) => deleteRecord.__executeServer(opts));
var deleteRecord = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string().min(1) })).handler(deleteRecord_createServerFn_handler, async ({ data }) => {
	await ds.delete(deleteMutation, { id: data.recordId });
});
export { createRecord_createServerFn_handler, deleteRecord_createServerFn_handler, loadName_createServerFn_handler, updateRecord_createServerFn_handler };
