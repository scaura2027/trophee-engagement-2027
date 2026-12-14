import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
// src/components/ActionsForm.tsx?tss-serverfn-split
/**
* Create or edit one action, every field the table has in one form.
*
* Edit loads the record each time it opens. A save writes only the fields that changed. Without
* `onSaved` it reloads the page's data; with it, the host decides, so a list can swap one row
* instead of dropping the pages it has loaded. Edit shows Delete only when the host passes
* `onDeleted`, since the host decides where to go once the record is gone.
*/
var LINK_VALUE = z.object({
	id: z.string().min(1),
	label: z.string()
});
/**
* A choice id as a SELECT write takes it, once it is one of `choices`, the field's own now. Softr adds a
* choice for an id it does not know, so a stale or forged id is refused rather than written.
*/
function choiceIn(choices, id) {
	if (!choices.some((choice) => choice.id === id)) throw new Error(`No choice with id "${id}"`);
	return { id };
}
/** Each select's choices as the field holds them now, filled when a form opens: its controls and the text naming an answer read them here. */
var recordQuery = defineQuery({
	id: "formLoadActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	fields: {
		nomDeLAction: "p38La",
		domaine: "b7nPo",
		points: "MkihX",
		cible: "Qhw5i",
		ordreDAffichage: "L4c28",
		unite: "f4ec2",
		quantiteDemandee: "MMzmB",
		detail: "akTge",
		created: "i0NNb",
		lastModified: "Oyxkl"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var createMutation = defineMutation({
	id: "formCreateActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "create",
	fields: {
		nomDeLAction: "p38La",
		domaine: "b7nPo",
		points: "MkihX",
		cible: "Qhw5i",
		ordreDAffichage: "L4c28",
		unite: "f4ec2",
		quantiteDemandee: "MMzmB",
		detail: "akTge"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var updateMutation = defineMutation({
	id: "formUpdateActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "update",
	fields: {
		nomDeLAction: "p38La",
		domaine: "b7nPo",
		points: "MkihX",
		cible: "Qhw5i",
		ordreDAffichage: "L4c28",
		unite: "f4ec2",
		quantiteDemandee: "MMzmB",
		detail: "akTge"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var deleteMutation = defineMutation({
	id: "formDeleteActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var formSchema = z.object({
	nomDeLAction: z.string().trim().min(1, "Indiquez le nom de l’action"),
	domaine: z.array(LINK_VALUE).min(1, "Choisissez un domaine").max(1),
	points: z.number().nullable(),
	cible: z.string().min(1, "Choisissez la cible"),
	ordreDAffichage: z.number().nullable(),
	unite: z.string(),
	quantiteDemandee: z.boolean(),
	detail: z.string()
});
/** The keys an edit may write. A read-only field is never among them. */
var UPDATE_KEYS = [
	"nomDeLAction",
	"domaine",
	"points",
	"cible",
	"ordreDAffichage",
	"unite",
	"quantiteDemandee",
	"detail"
];
/** Exported for a route that loads the record itself, so the form starts with it. */
var loadRecord_createServerFn_handler = createServerRpc({
	id: "1b01cc840587ebe13f4a47f7fed683942906ccab1c5742b15a40c4eda6867905",
	name: "loadRecord",
	filename: "src/components/ActionsForm.tsx"
}, (opts) => loadRecord.__executeServer(opts));
var loadRecord = createServerFn().validator(z.object({ recordId: z.string().min(1) })).handler(loadRecord_createServerFn_handler, async ({ data }) => ds.get(recordQuery, { id: data.recordId }));
var createRecord_createServerFn_handler = createServerRpc({
	id: "69a55431ba4cd5608ee5eb54a52cc1c13ccc477315708351298634b8d476b0aa",
	name: "createRecord",
	filename: "src/components/ActionsForm.tsx"
}, (opts) => createRecord.__executeServer(opts));
/** An empty field is left out, so the server applies its default. */
var createRecord = createServerFn({ method: "POST" }).validator(formSchema).handler(createRecord_createServerFn_handler, async ({ data: values }) => {
	return ds.create(createMutation, { data: {
		...values.nomDeLAction === "" ? {} : { nomDeLAction: values.nomDeLAction },
		...values.domaine[0] === void 0 ? {} : { domaine: { id: values.domaine[0].id } },
		...values.points === null ? {} : { points: values.points },
		...values.cible === "" ? {} : { cible: choiceIn(await ds.choices(createMutation, "cible"), values.cible) },
		...values.ordreDAffichage === null ? {} : { ordreDAffichage: values.ordreDAffichage },
		...values.unite === "" ? {} : { unite: values.unite },
		...values.quantiteDemandee ? { quantiteDemandee: values.quantiteDemandee } : {},
		...values.detail === "" ? {} : { detail: values.detail }
	} });
});
/** Only the fields that changed. A cleared one writes null. */
var updateRecord_createServerFn_handler = createServerRpc({
	id: "9e069769277c5f6de932c5dcd0f672e8f8361497bd0a9b07e8663918fcc3498e",
	name: "updateRecord",
	filename: "src/components/ActionsForm.tsx"
}, (opts) => updateRecord.__executeServer(opts));
var updateRecord = createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string().min(1),
	values: formSchema,
	dirty: z.array(z.enum(UPDATE_KEYS))
})).handler(updateRecord_createServerFn_handler, async ({ data: { recordId, values, dirty } }) => {
	const changed = new Set(dirty);
	return ds.update(updateMutation, {
		id: recordId,
		data: {
			...changed.has("nomDeLAction") ? { nomDeLAction: values.nomDeLAction === "" ? null : values.nomDeLAction } : {},
			...changed.has("domaine") ? { domaine: values.domaine[0] === void 0 ? null : { id: values.domaine[0].id } } : {},
			...changed.has("points") ? { points: values.points } : {},
			...changed.has("cible") ? { cible: values.cible === "" ? null : choiceIn(await ds.choices(updateMutation, "cible"), values.cible) } : {},
			...changed.has("ordreDAffichage") ? { ordreDAffichage: values.ordreDAffichage } : {},
			...changed.has("unite") ? { unite: values.unite === "" ? null : values.unite } : {},
			...changed.has("quantiteDemandee") ? { quantiteDemandee: values.quantiteDemandee } : {},
			...changed.has("detail") ? { detail: values.detail === "" ? null : values.detail } : {}
		}
	});
});
/** Exported for a list's row menu, whose Delete is this same write. */
var deleteRecord_createServerFn_handler = createServerRpc({
	id: "bd5bd88c79b24f77b83c5f4f5662c486d89dcef41cedd29ae86ce17386cf00b3",
	name: "deleteRecord",
	filename: "src/components/ActionsForm.tsx"
}, (opts) => deleteRecord.__executeServer(opts));
var deleteRecord = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string().min(1) })).handler(deleteRecord_createServerFn_handler, async ({ data }) => {
	await ds.delete(deleteMutation, { id: data.recordId });
});
var domaineOptions = defineQuery({
	id: "formOptionsActionsDomaine",
	datasourceId: "27f12a61-5d8e-4d71-a720-9b252710e64e",
	fields: { label: "XzmXB" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var domaineSearch_createServerFn_handler = createServerRpc({
	id: "891085ba1bfee16859b4bc3a4880b719cfe8652eaaec67bc027c519c19ce28dd",
	name: "domaineSearch",
	filename: "src/components/ActionsForm.tsx"
}, (opts) => domaineSearch.__executeServer(opts));
var domaineSearch = createServerFn().validator(z.object({
	query: z.string(),
	offset: z.number().int().min(0)
})).handler(domaineSearch_createServerFn_handler, ({ data }) => ds.options(domaineOptions, {
	label: "label",
	term: data.query,
	offset: data.offset,
	limit: 25
}));
/** Each select's choices as the field holds them now. */
var loadChoices_createServerFn_handler = createServerRpc({
	id: "d3df73e0db70ac0861ec78978cfac09e416915e808cd9ce405b21c56709e450a",
	name: "loadChoices",
	filename: "src/components/ActionsForm.tsx"
}, (opts) => loadChoices.__executeServer(opts));
var loadChoices = createServerFn().handler(loadChoices_createServerFn_handler, async () => ({ cible: await ds.choices(recordQuery, "cible") }));
export { createRecord_createServerFn_handler, deleteRecord_createServerFn_handler, domaineSearch_createServerFn_handler, loadChoices_createServerFn_handler, loadRecord_createServerFn_handler, updateRecord_createServerFn_handler };
