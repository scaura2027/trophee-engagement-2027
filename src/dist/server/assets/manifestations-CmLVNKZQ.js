import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
// src/server/manifestations.ts?tss-serverfn-split
/**
* The manifestations table as the app reads and writes it: its fields, its query and its mutations, the
* server functions every view calls, and the one row shape they all hold a manifestation in. A view
* imports what it shows from here and declares no query or write of its own, so a field added to
* manifestations is added here first — FIELDS or the extras, the query, the mutations, the validators —
* and then shown where it belongs.
*
* The query also reads the roles a board's card shows: the owner, the due date, the priority, the
* records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
* status and the extras.
*/
var FIELDS = {
	title: {
		name: "nomDeLaManifestation",
		id: "7YelN"
	},
	recordKey: null,
	recordCreated: null,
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
	id: "readManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var createMutation = defineMutation({
	id: "addManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "create",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var updateMutation = defineMutation({
	id: "updateManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "update",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var deleteMutation = defineMutation({
	id: "deleteManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var loadOptions_createServerFn_handler = createServerRpc({
	id: "e69ead5e5ba1fc0489f210a1257b2cf63fd55a6b91482270c24336b5ce4e6673",
	name: "loadOptions",
	filename: "src/server/manifestations.ts"
}, (opts) => loadOptions.__executeServer(opts));
var loadOptions = createServerFn().handler(loadOptions_createServerFn_handler, async () => {
	const lists = {
		...FIELDS.status ? { status: ds.choices(itemsQuery, FIELDS.status.name) } : {},
		...FIELDS.priority ? { [FIELDS.priority.name]: ds.choices(itemsQuery, FIELDS.priority.name) } : {}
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
	offset: z.union([z.coerce.number().int().min(0), z.string()]).optional(),
	/** A board column's choice id: only the rows with that status, a column's page at a time. */
	column: z.string().optional()
});
var listItems_createServerFn_handler = createServerRpc({
	id: "48df70c1bc446cccc1e429f9a471d8b838bc9132ded344aed32b69cc56c63454",
	name: "listItems",
	filename: "src/server/manifestations.ts"
}, (opts) => listItems.__executeServer(opts));
var listItems = createServerFn().validator(ListFilters).handler(listItems_createServerFn_handler, async (call) => {
	const { data } = call;
	let list = ds.list(itemsQuery).limit(data.column === void 0 ? PAGE_SIZE : COLUMN_PAGE_SIZE).offset(data.offset ?? null);
	const search = data.q;
	if (search !== void 0 && search !== "") list = list.where((q) => q[FIELDS.title.name].contains(search));
	if (data.sort !== void 0) {
		const { sort, dir } = data;
		list = list.orderBy((q) => {
			const field = q[sort];
			if (!field) return dir === "desc" ? q[FIELDS.title.name].desc : q[FIELDS.title.name].asc;
			return dir === "desc" ? field.desc : field.asc;
		});
	}
	list = list.orderBy((q) => q[FIELDS.title.name].asc);
	const { records, total, nextOffset } = await list;
	return {
		records,
		total,
		nextOffset
	};
});
var loadRecord_createServerFn_handler = createServerRpc({
	id: "a398f752230ff889fefb1f03b704ad07b85b1c2f876681daea7807dcac43b169",
	name: "loadRecord",
	filename: "src/server/manifestations.ts"
}, (opts) => loadRecord.__executeServer(opts));
var loadRecord = createServerFn().validator(ListFilters.extend({ recordId: z.string() })).handler(loadRecord_createServerFn_handler, async (call) => {
	const { data } = call;
	let list = ds.get(itemsQuery, { id: data.recordId });
	const search = data.q;
	if (search !== void 0 && search !== "") list = list.where((q) => q[FIELDS.title.name].contains(search));
	return await list;
});
var createItem_createServerFn_handler = createServerRpc({
	id: "8e36502cfb4bbb0bcb850861a1585b6caebd52d9d2b1f18e059916295878d7f9",
	name: "createItem",
	filename: "src/server/manifestations.ts"
}, (opts) => createItem.__executeServer(opts));
var createItem = createServerFn({ method: "POST" }).validator(z.object({
	title: z.string().trim().min(1, "A name is required"),
	status: z.string().nullable()
})).handler(createItem_createServerFn_handler, async (call) => {
	const { data } = call;
	const status = FIELDS.status;
	return await ds.create(createMutation, { data: {
		[FIELDS.title.name]: data.title,
		...status && data.status !== null ? { [status.name]: choiceIn(await ds.choices(createMutation, status.name), data.status) } : {}
	} });
});
var updateItem_createServerFn_handler = createServerRpc({
	id: "73333879fc665b7482420acb1948139a38b5d0838160d915b33f1d0780001fbe",
	name: "updateItem",
	filename: "src/server/manifestations.ts"
}, (opts) => updateItem.__executeServer(opts));
var updateItem = createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string(),
	title: z.string().trim().min(1, "A name is required").optional(),
	status: z.string().nullable().optional()
})).handler(updateItem_createServerFn_handler, async (call) => {
	const { data } = call;
	const status = FIELDS.status;
	return await ds.update(updateMutation, {
		id: data.recordId,
		data: {
			...data.title === void 0 ? {} : { [FIELDS.title.name]: data.title },
			...status && data.status !== void 0 ? { [status.name]: data.status === null ? null : choiceIn(await ds.choices(updateMutation, status.name), data.status) } : {}
		}
	});
});
var removeItem_createServerFn_handler = createServerRpc({
	id: "cd07c6356f24369773ae50e4f1509779bb99ce4ca5d0d5b4ae4c91366d3c45d3",
	name: "removeItem",
	filename: "src/server/manifestations.ts"
}, (opts) => removeItem.__executeServer(opts));
var removeItem = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string() })).handler(removeItem_createServerFn_handler, async (call) => {
	const { data } = call;
	await ds.delete(deleteMutation, { id: data.recordId });
});
export { createItem_createServerFn_handler, listItems_createServerFn_handler, loadOptions_createServerFn_handler, loadRecord_createServerFn_handler, removeItem_createServerFn_handler, updateItem_createServerFn_handler };
