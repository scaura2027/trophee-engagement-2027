import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
import { z } from "zod";
// src/server/classement.ts?tss-serverfn-split
var VALIDEE = "4beedeb6-18fb-4143-bf5e-d8b42b76b7b1";
var classementClubs = defineQuery({
	id: "classementClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var classementManifestations = defineQuery({
	id: "classementManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var classementDomaines = defineQuery({
	id: "classementDomaines",
	datasourceId: "27f12a61-5d8e-4d71-a720-9b252710e64e",
	fields: {
		nom: "XzmXB",
		ordre: "NkfQO"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var classementDepots = defineQuery({
	id: "classementDepots",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	fields: {
		club: "7rOts",
		manifestation: "VUDDr",
		statut: "p3Bok",
		quantit: "dcp0F",
		pointsDeLAction: "Z8NLC",
		domaine: "sYw6Y"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
function rank(entities, credits, domaineIds, q) {
	const totals = /* @__PURE__ */ new Map();
	for (const entity of entities) totals.set(entity.id, {
		total: 0,
		points: domaineIds.map(() => 0)
	});
	for (const credit of credits) {
		const entry = totals.get(credit.entityId);
		if (entry === void 0) continue;
		entry.total += credit.points;
		const index = domaineIds.indexOf(credit.domaineId);
		if (index !== -1) entry.points[index] = (entry.points[index] ?? 0) + credit.points;
	}
	const all = entities.map((entity) => {
		const entry = totals.get(entity.id);
		return {
			id: entity.id,
			name: entity.name,
			total: entry?.total ?? 0,
			points: entry?.points ?? domaineIds.map(() => 0)
		};
	}).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "fr"));
	const ranked = all.map((row) => ({
		...row,
		position: 1 + all.filter((other) => other.total > row.total).length
	}));
	const needle = q.trim().toLocaleLowerCase("fr");
	if (needle === "") return ranked;
	return ranked.filter((row) => row.name.toLocaleLowerCase("fr").includes(needle));
}
var loadClassement_createServerFn_handler = createServerRpc({
	id: "156ef94c18148ba5a9c0ea5e580176efa3cb5ad4a3842d0bd9b4ca92c32330ed",
	name: "loadClassement",
	filename: "src/server/classement.ts"
}, (opts) => loadClassement.__executeServer(opts));
var loadClassement = createServerFn().validator(z.object({ q: z.string().optional() })).handler(loadClassement_createServerFn_handler, async ({ data }) => {
	const [domaines, clubs, manifestations, depots] = await Promise.all([
		ds.export(classementDomaines),
		ds.export(classementClubs),
		ds.export(classementManifestations),
		ds.export(classementDepots).where((q) => q.statut.is(VALIDEE))
	]);
	const sortedDomaines = [...domaines.records].sort((a, b) => (a.fields.ordre ?? 0) - (b.fields.ordre ?? 0)).map((domaine) => ({
		id: domaine.id,
		name: domaine.fields.nom ?? ""
	}));
	const domaineIds = sortedDomaines.map((domaine) => domaine.id);
	const clubCredits = [];
	const manifestationCredits = [];
	for (const depot of depots.records) {
		const points = (depot.fields.pointsDeLAction ?? 0) * (depot.fields.quantit ?? 1);
		const domaineId = depot.fields.domaine?.id ?? "";
		if (depot.fields.club !== null) clubCredits.push({
			entityId: depot.fields.club.id,
			domaineId,
			points
		});
		if (depot.fields.manifestation !== null) manifestationCredits.push({
			entityId: depot.fields.manifestation.id,
			domaineId,
			points
		});
	}
	const q = data.q ?? "";
	return {
		domaines: sortedDomaines,
		clubs: rank(clubs.records.map((club) => ({
			id: club.id,
			name: club.fields.nomDuClub ?? ""
		})), clubCredits, domaineIds, q),
		manifestations: rank(manifestations.records.map((manifestation) => ({
			id: manifestation.id,
			name: manifestation.fields.nomDeLaManifestation ?? ""
		})), manifestationCredits, domaineIds, q)
	};
});
export { loadClassement_createServerFn_handler };
