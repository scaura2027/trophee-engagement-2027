import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
// src/server/clubs.ts?tss-serverfn-split
/**
* The clubs table as the app reads and writes it: its fields, its query and its mutations, the
* server functions every view calls, and the one row shape they all hold a club in. A view
* imports what it shows from here and declares no query or write of its own, so a field added to
* clubs is added here first — FIELDS or the extras, the query, the mutations, the validators —
* and then shown where it belongs.
*
* The query also reads the roles a board's card shows: the owner, the due date, the priority, the
* records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
* status and the extras.
*/
var FIELDS = {
	title: {
		name: "nomDuClub",
		id: "HkMRN"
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
	id: "readClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var createMutation = defineMutation({
	id: "addClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "create",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var updateMutation = defineMutation({
	id: "updateClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "update",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var deleteMutation = defineMutation({
	id: "deleteClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var loadOptions_createServerFn_handler = createServerRpc({
	id: "36e40f95167dea964514e065e8806af6f39e6365e36e50cf8bce22523e4bcbd5",
	name: "loadOptions",
	filename: "src/server/clubs.ts"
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
	id: "2299114a61f45aff26af41a446b54a195cfce7e23bcd2f644044cc628dc3df97",
	name: "listItems",
	filename: "src/server/clubs.ts"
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
	id: "576a7e61defff183b2f91c1cf4046ea195444caf8cc8d269cea5a404ec6baad0",
	name: "loadRecord",
	filename: "src/server/clubs.ts"
}, (opts) => loadRecord.__executeServer(opts));
var loadRecord = createServerFn().validator(ListFilters.extend({ recordId: z.string() })).handler(loadRecord_createServerFn_handler, async (call) => {
	const { data } = call;
	let list = ds.get(itemsQuery, { id: data.recordId });
	const search = data.q;
	if (search !== void 0 && search !== "") list = list.where((q) => q[FIELDS.title.name].contains(search));
	return await list;
});
var createItem_createServerFn_handler = createServerRpc({
	id: "f2c4b26f0e085ed96151dcd1efd1be2c85049f1df85221847baa68c23a11b1b5",
	name: "createItem",
	filename: "src/server/clubs.ts"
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
	id: "134cf02b956d356d0af30316152cb908dbb4e31aaf99dfdcf618faa695b46a26",
	name: "updateItem",
	filename: "src/server/clubs.ts"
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
	id: "400dd7d21956bc613fe890286152b0cda5dfd4ecf687a2cb02b4f22ffbd72153",
	name: "removeItem",
	filename: "src/server/clubs.ts"
}, (opts) => removeItem.__executeServer(opts));
var removeItem = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string() })).handler(removeItem_createServerFn_handler, async (call) => {
	const { data } = call;
	await ds.delete(deleteMutation, { id: data.recordId });
});
export { createItem_createServerFn_handler, listItems_createServerFn_handler, loadOptions_createServerFn_handler, loadRecord_createServerFn_handler, removeItem_createServerFn_handler, updateItem_createServerFn_handler };
