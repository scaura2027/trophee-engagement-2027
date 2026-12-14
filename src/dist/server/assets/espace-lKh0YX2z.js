import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
import { z } from "zod";
// src/server/espace.ts?tss-serverfn-split
var STATUT_VALIDEE = "4beedeb6-18fb-4143-bf5e-d8b42b76b7b1";
var espaceScoreDepots = defineQuery({
	id: "espaceScoreDepots",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	fields: {
		statut: "p3Bok",
		club: "7rOts",
		manifestation: "VUDDr",
		domaine: "sYw6Y",
		pointsAction: "Z8NLC",
		quantite: "dcp0F"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var espaceMesDepots = defineQuery({
	id: "espaceMesDepots",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	fields: {
		action: "OpwtR",
		quantite: "dcp0F",
		date: "f6JRJ",
		statut: "p3Bok",
		commentaire: "BlYR5",
		club: "7rOts",
		manifestation: "VUDDr"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var espaceClubs = defineQuery({
	id: "espaceClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var espaceManifestations = defineQuery({
	id: "espaceManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var espaceDomaines = defineQuery({
	id: "espaceDomaines",
	datasourceId: "27f12a61-5d8e-4d71-a720-9b252710e64e",
	fields: {
		nom: "XzmXB",
		ordre: "NkfQO"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var readValidatedDepots = async () => {
	const { records } = await ds.export(espaceScoreDepots).where((q) => q.statut.is(STATUT_VALIDEE));
	return records.map((record) => ({
		club: record.fields.club?.id ?? null,
		manifestation: record.fields.manifestation?.id ?? null,
		domaine: record.fields.domaine?.id ?? null,
		points: (record.fields.pointsAction ?? 0) * (record.fields.quantite ?? 1)
	}));
};
function totalsBy(rows, key) {
	const totals = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const id = row[key];
		if (id !== null) totals.set(id, (totals.get(id) ?? 0) + row.points);
	}
	return totals;
}
function classer(lignes) {
	return lignes.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}
var espaceClassement_createServerFn_handler = createServerRpc({
	id: "3b2205578250c52c6c18deb3e9ed6ac75fcd96f22ebad650d7a256b82c301afc",
	name: "espaceClassement",
	filename: "src/server/espace.ts"
}, (opts) => espaceClassement.__executeServer(opts));
var espaceClassement = createServerFn().handler(espaceClassement_createServerFn_handler, async () => {
	const depots = await readValidatedDepots();
	const clubs = await ds.export(espaceClubs);
	const manifestations = await ds.export(espaceManifestations);
	const clubTotals = totalsBy(depots, "club");
	const manifestationTotals = totalsBy(depots, "manifestation");
	return {
		clubs: classer(clubs.records.map((r) => ({
			id: r.id,
			name: r.fields.nomDuClub ?? "",
			total: clubTotals.get(r.id) ?? 0
		}))),
		manifestations: classer(manifestations.records.map((r) => ({
			id: r.id,
			name: r.fields.nomDeLaManifestation ?? "",
			total: manifestationTotals.get(r.id) ?? 0
		})))
	};
});
var espaceMonEspace_createServerFn_handler = createServerRpc({
	id: "aba63127f28298436aea77d3670cb04ebba608f67099f37128e199e681d04648",
	name: "espaceMonEspace",
	filename: "src/server/espace.ts"
}, (opts) => espaceMonEspace.__executeServer(opts));
var espaceMonEspace = createServerFn().validator(z.object({
	type: z.enum(["club", "manifestation"]),
	id: z.string()
})).handler(espaceMonEspace_createServerFn_handler, async ({ data }) => {
	const depots = await readValidatedDepots();
	const key = data.type === "club" ? "club" : "manifestation";
	const mine = depots.filter((d) => d[key] === data.id);
	const domaines = await ds.export(espaceDomaines).orderBy((q) => q.ordre.asc);
	const domaineTotals = totalsBy(mine, "domaine");
	const { records } = await ds.export(espaceMesDepots).where((q) => data.type === "club" ? q.club.isOneOf([data.id]) : q.manifestation.isOneOf([data.id])).orderBy((q) => q.date.desc);
	return {
		total: mine.reduce((sum, d) => sum + d.points, 0),
		domaines: domaines.records.map((r) => ({
			id: r.id,
			nom: r.fields.nom ?? "",
			total: domaineTotals.get(r.id) ?? 0
		})),
		depots: records.map((r) => ({
			id: r.id,
			action: r.fields.action?.label ?? "",
			quantite: r.fields.quantite,
			date: r.fields.date,
			statut: r.fields.statut?.label ?? "",
			commentaire: r.fields.commentaire ?? ""
		}))
	};
});
export { espaceClassement_createServerFn_handler, espaceMonEspace_createServerFn_handler };
