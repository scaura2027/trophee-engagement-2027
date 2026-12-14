import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
import { n as idsOf } from "./field-values-BCTGFxbL.js";
// src/server/actions.ts?tss-serverfn-split
/**
* The actions table as the app reads and writes it: its fields, its query and its mutations, the
* server functions every view calls, and the one row shape they all hold a action in. A view
* imports what it shows from here and declares no query or write of its own, so a field added to
* actions is added here first — FIELDS or the extras, the query, the mutations, the validators —
* and then shown where it belongs.
*
* The query also reads the roles a board's card shows: the owner, the due date, the priority, the
* records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
* status and the extras.
*/
var FIELDS = {
	title: {
		name: "Nom de l'action",
		id: "p38La"
	},
	recordKey: null,
	recordCreated: {
		name: "Created",
		id: "i0NNb"
	},
	status: null,
	start: null,
	owner: null,
	end: null,
	priority: null,
	belongsTo: null,
	ownerPicture: null
};
var PAGE_SIZE = 50;
var COLUMN_PAGE_SIZE = 25;
var itemsQuery = defineQuery({
	id: "readActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	fields: {
		"Nom de l'action": "p38La",
		Created: "i0NNb",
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
	id: "addActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "create",
	fields: {
		"Nom de l'action": "p38La",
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
	id: "updateActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "update",
	fields: {
		"Nom de l'action": "p38La",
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
	id: "deleteActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
/** The rows Domaine can point at, for the control that sets it. */
var domaineOptionsQuery = defineQuery({
	id: "readActionsDomaineOptions",
	datasourceId: "27f12a61-5d8e-4d71-a720-9b252710e64e",
	fields: { Label: "XzmXB" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
/**
* Every list a control picks from, for a loader to hand its page, its drawer and its Add dialog. Choices
* are read live, so one added in Studio shows without a new build. Each list is a request of its own, so
* all of them are read at once.
*/
var loadOptions_createServerFn_handler = createServerRpc({
	id: "fb3a8e7a75907d1e4964aecf116870de298d7054319f43c064c99a8aa37bcdd0",
	name: "loadOptions",
	filename: "src/server/actions.ts"
}, (opts) => loadOptions.__executeServer(opts));
var loadOptions = createServerFn().handler(loadOptions_createServerFn_handler, async () => {
	const lists = {
		...FIELDS.status ? { status: ds.choices(itemsQuery, FIELDS.status.name) } : {},
		...FIELDS.priority ? { [FIELDS.priority.name]: ds.choices(itemsQuery, FIELDS.priority.name) } : {},
		domaine: ds.options(domaineOptionsQuery, {
			label: "Label",
			limit: 200
		}).then((page) => page.options),
		cible: ds.choices(itemsQuery, "cible")
	};
	return Object.fromEntries(await Promise.all(Object.entries(lists).map(async ([key, list]) => [key, await list])));
});
function choiceIn(choices, id) {
	if (!choices.some((choice) => choice.id === id)) throw new Error(`No choice with id "${id}"`);
	return { id };
}
var ListFilters = z.object({
	q: z.string().optional(),
	status: z.string().optional(),
	sort: z.string().optional(),
	dir: z.enum(["asc", "desc"]).optional(),
	domaine: z.string().optional(),
	cible: z.string().optional(),
	offset: z.union([z.coerce.number().int().min(0), z.string()]).optional(),
	/** A board column's choice id: only the rows with that status, a column's page at a time. */
	column: z.string().optional()
});
var listItems_createServerFn_handler = createServerRpc({
	id: "a6e185cf1c175d0cb9cb29bd3b25a7d60a6527339364655c7f5bf1ccb7a88ff3",
	name: "listItems",
	filename: "src/server/actions.ts"
}, (opts) => listItems.__executeServer(opts));
var listItems = createServerFn().validator(ListFilters).handler(listItems_createServerFn_handler, async (call) => {
	const { data } = call;
	let list = ds.list(itemsQuery).limit(data.column === void 0 ? PAGE_SIZE : COLUMN_PAGE_SIZE).offset(data.offset ?? null);
	const search = data.q;
	if (search !== void 0 && search !== "") list = list.where((q) => q[FIELDS.title.name].contains(search));
	const domaineIds = idsOf(data.domaine);
	if (domaineIds.length > 0) list = list.where((q) => q["domaine"].isOneOf(domaineIds));
	const cibleIds = idsOf(data.cible);
	if (cibleIds.length > 0) list = list.where((q) => q["cible"].isOneOf(cibleIds));
	if (data.sort !== void 0) {
		const { sort, dir } = data;
		list = list.orderBy((q) => {
			const field = q[sort];
			if (!field) return dir === "desc" ? q[FIELDS.title.name].desc : q[FIELDS.title.name].asc;
			return dir === "desc" ? field.desc : field.asc;
		});
	}
	list = list.orderBy((q) => q["ordreDAffichage"].asc);
	const { records, total, nextOffset } = await list;
	return {
		records,
		total,
		nextOffset
	};
});
var loadRecord_createServerFn_handler = createServerRpc({
	id: "eea92e2cbc0c05f396349cb0394b04683ddfd5eb001e9ba81aeda8456636f7c8",
	name: "loadRecord",
	filename: "src/server/actions.ts"
}, (opts) => loadRecord.__executeServer(opts));
var loadRecord = createServerFn().validator(ListFilters.extend({ recordId: z.string() })).handler(loadRecord_createServerFn_handler, async (call) => {
	const { data } = call;
	let list = ds.get(itemsQuery, { id: data.recordId });
	const search = data.q;
	if (search !== void 0 && search !== "") list = list.where((q) => q[FIELDS.title.name].contains(search));
	const domaineIds = idsOf(data.domaine);
	if (domaineIds.length > 0) list = list.where((q) => q["domaine"].isOneOf(domaineIds));
	const cibleIds = idsOf(data.cible);
	if (cibleIds.length > 0) list = list.where((q) => q["cible"].isOneOf(cibleIds));
	return await list;
});
var createItem_createServerFn_handler = createServerRpc({
	id: "8201aedadad0f92929edea44516cb57e4c120a02dacb6fe5a5ad5ad103aeccbb",
	name: "createItem",
	filename: "src/server/actions.ts"
}, (opts) => createItem.__executeServer(opts));
var createItem = createServerFn({ method: "POST" }).validator(z.object({
	title: z.string().trim().min(1, "Indiquez le nom de l’action"),
	status: z.string().nullable(),
	domaine: z.string().nullable().optional(),
	points: z.number().nullable().optional(),
	cible: z.string().nullable().optional(),
	ordreDAffichage: z.number().nullable().optional(),
	unite: z.string().optional(),
	quantiteDemandee: z.boolean().optional(),
	detail: z.string().optional()
})).handler(createItem_createServerFn_handler, async (call) => {
	const { data } = call;
	const status = FIELDS.status;
	return await ds.create(createMutation, { data: {
		[FIELDS.title.name]: data.title,
		...status && data.status !== null ? { [status.name]: choiceIn(await ds.choices(createMutation, status.name), data.status) } : {},
		...data.domaine === void 0 ? {} : { domaine: data.domaine === null ? null : { id: data.domaine } },
		...data.points === void 0 ? {} : { points: data.points },
		...data.cible === void 0 ? {} : { cible: data.cible === null ? null : choiceIn(await ds.choices(createMutation, "cible"), data.cible) },
		...data.ordreDAffichage === void 0 ? {} : { ordreDAffichage: data.ordreDAffichage },
		...data.unite === void 0 ? {} : { unite: data.unite },
		...data.quantiteDemandee === void 0 ? {} : { quantiteDemandee: data.quantiteDemandee },
		...data.detail === void 0 ? {} : { detail: data.detail }
	} });
});
var updateItem_createServerFn_handler = createServerRpc({
	id: "174b9073b2663d9bb3a9dcf04516563d504634222b78546ebb5fb7d1d16ba6d9",
	name: "updateItem",
	filename: "src/server/actions.ts"
}, (opts) => updateItem.__executeServer(opts));
var updateItem = createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string(),
	title: z.string().trim().min(1, "Indiquez le nom de l’action").optional(),
	status: z.string().nullable().optional(),
	domaine: z.string().nullable().optional(),
	points: z.number().nullable().optional(),
	cible: z.string().nullable().optional(),
	ordreDAffichage: z.number().nullable().optional(),
	unite: z.string().optional(),
	quantiteDemandee: z.boolean().optional(),
	detail: z.string().optional()
})).handler(updateItem_createServerFn_handler, async (call) => {
	const { data } = call;
	const status = FIELDS.status;
	return await ds.update(updateMutation, {
		id: data.recordId,
		data: {
			...data.title === void 0 ? {} : { [FIELDS.title.name]: data.title },
			...status && data.status !== void 0 ? { [status.name]: data.status === null ? null : choiceIn(await ds.choices(updateMutation, status.name), data.status) } : {},
			...data.domaine === void 0 ? {} : { domaine: data.domaine === null ? null : { id: data.domaine } },
			...data.points === void 0 ? {} : { points: data.points },
			...data.cible === void 0 ? {} : { cible: data.cible === null ? null : choiceIn(await ds.choices(updateMutation, "cible"), data.cible) },
			...data.ordreDAffichage === void 0 ? {} : { ordreDAffichage: data.ordreDAffichage },
			...data.unite === void 0 ? {} : { unite: data.unite },
			...data.quantiteDemandee === void 0 ? {} : { quantiteDemandee: data.quantiteDemandee },
			...data.detail === void 0 ? {} : { detail: data.detail }
		}
	});
});
var removeItem_createServerFn_handler = createServerRpc({
	id: "991e7d2c582e4bf46507fa26e80fde97db177de0acf465e402a58e46ddb8ce3a",
	name: "removeItem",
	filename: "src/server/actions.ts"
}, (opts) => removeItem.__executeServer(opts));
var removeItem = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string() })).handler(removeItem_createServerFn_handler, async (call) => {
	const { data } = call;
	await ds.delete(deleteMutation, { id: data.recordId });
});
export { createItem_createServerFn_handler, listItems_createServerFn_handler, loadOptions_createServerFn_handler, loadRecord_createServerFn_handler, removeItem_createServerFn_handler, updateItem_createServerFn_handler };
