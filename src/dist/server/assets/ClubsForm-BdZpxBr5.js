import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
// src/components/ClubsForm.tsx?tss-serverfn-split
/**
* Create or rename one club: its name is the only field the table has to fill in. Delete is the
* list's own row menu, through `deleteRecord`.
*/
var recordQuery = defineQuery({
	id: "formLoadClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var createMutation = defineMutation({
	id: "formCreateClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "create",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var updateMutation = defineMutation({
	id: "formUpdateClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "update",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var deleteMutation = defineMutation({
	id: "formDeleteClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var NameSchema = z.object({ name: z.string().trim().min(1, "Indiquez le nom du club") });
var loadName_createServerFn_handler = createServerRpc({
	id: "4d31a46c1db8f099cffa711f04f65055aaf6ace0ecfdfa2545865c3f10b61f8a",
	name: "loadName",
	filename: "src/components/ClubsForm.tsx"
}, (opts) => loadName.__executeServer(opts));
var loadName = createServerFn().validator(z.object({ recordId: z.string().min(1) })).handler(loadName_createServerFn_handler, async ({ data }) => {
	const record = await ds.get(recordQuery, { id: data.recordId });
	return record === null ? null : record.fields.nomDuClub ?? "";
});
var createRecord_createServerFn_handler = createServerRpc({
	id: "a8a9a2110970b82166a97f8fd52ab3144437f6d8351f854715a7f53dd4f2a1f2",
	name: "createRecord",
	filename: "src/components/ClubsForm.tsx"
}, (opts) => createRecord.__executeServer(opts));
var createRecord = createServerFn({ method: "POST" }).validator(NameSchema).handler(createRecord_createServerFn_handler, async ({ data }) => {
	return ds.create(createMutation, { data: { nomDuClub: data.name } });
});
var updateRecord_createServerFn_handler = createServerRpc({
	id: "7f25d5656114a812a90bc6bd790c2074860890c3d6de1feb4e25e013164a7d43",
	name: "updateRecord",
	filename: "src/components/ClubsForm.tsx"
}, (opts) => updateRecord.__executeServer(opts));
var updateRecord = createServerFn({ method: "POST" }).validator(NameSchema.extend({ recordId: z.string().min(1) })).handler(updateRecord_createServerFn_handler, async ({ data }) => {
	return ds.update(updateMutation, {
		id: data.recordId,
		data: { nomDuClub: data.name }
	});
});
/** Exported for the list's row menu, whose Delete is this same write. */
var deleteRecord_createServerFn_handler = createServerRpc({
	id: "d1ea5bb479ce70a36601e08361f2b511463625c29343a0252e142268da6eef46",
	name: "deleteRecord",
	filename: "src/components/ClubsForm.tsx"
}, (opts) => deleteRecord.__executeServer(opts));
var deleteRecord = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string().min(1) })).handler(deleteRecord_createServerFn_handler, async ({ data }) => {
	await ds.delete(deleteMutation, { id: data.recordId });
});
export { createRecord_createServerFn_handler, deleteRecord_createServerFn_handler, loadName_createServerFn_handler, updateRecord_createServerFn_handler };
