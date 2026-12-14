import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
import { z } from "zod";
// src/server/selection.ts?tss-serverfn-split
var clubsQuery = defineQuery({
	id: "selectionClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var manifestationsQuery = defineQuery({
	id: "selectionManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var searchSelection_createServerFn_handler = createServerRpc({
	id: "7e8561390e7ae3328298da9784bde8f8e1824562b09e66a0da2359b0d321b696",
	name: "searchSelection",
	filename: "src/server/selection.ts"
}, (opts) => searchSelection.__executeServer(opts));
var searchSelection = createServerFn().validator(z.object({
	kind: z.enum(["club", "manifestation"]),
	term: z.string(),
	offset: z.number().nullable()
})).handler(searchSelection_createServerFn_handler, ({ data }) => {
	if (data.kind === "club") return ds.options(clubsQuery, {
		label: "nomDuClub",
		term: data.term,
		offset: data.offset
	});
	return ds.options(manifestationsQuery, {
		label: "nomDeLaManifestation",
		term: data.term,
		offset: data.offset
	});
});
export { searchSelection_createServerFn_handler };
