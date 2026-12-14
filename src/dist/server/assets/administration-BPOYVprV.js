import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
import { z } from "zod";
// src/server/administration.ts?tss-serverfn-split
/**
* Everything the administration pages read and write for deposits: the list to validate, the two
* buttons that change a status, and the entry form the Ligue fills in for a club. Every read and write
* here is declared for signed-in visitors only, and the app has a single account, the Ligue's
* administrator, with sign-up closed.
*/
var STATUTS = {
	attente: "92b71f6b-f9fe-41c0-8922-5cfeb1613aeb",
	validee: "4beedeb6-18fb-4143-bf5e-d8b42b76b7b1",
	refusee: "11800e22-5f3a-4a05-ab6f-1fff62ea555e"
};
var CIBLE_CLUB = "24f12e08-d643-4d59-a641-410080ea08b4";
var CIBLE_ORGANISATION = "a9d5ef07-dd3e-4785-9a0f-20691aee6ca3";
var CIBLE_LES_DEUX = "2e9b7a1c-6da8-44b5-a746-80a2dd482c08";
var KindSchema = z.enum(["club", "manifestation"]);
var CIBLES_PAR_TYPE = {
	club: [CIBLE_CLUB, CIBLE_LES_DEUX],
	manifestation: [CIBLE_ORGANISATION, CIBLE_LES_DEUX]
};
var PAGE_SIZE_DEPOTS = 20;
var adminDepots = defineQuery({
	id: "adminDepots",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	fields: {
		nomDuDeposant: "Z57s0",
		action: "OpwtR",
		club: "7rOts",
		manifestation: "VUDDr",
		statut: "p3Bok",
		fichiers: "6DJs7",
		photos: "8nqw3",
		commentaire: "BlYR5",
		quantite: "dcp0F",
		date: "f6JRJ",
		created: "uPtJu",
		pointsAction: "Z8NLC",
		domaine: "sYw6Y"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var adminDepotStatut = defineMutation({
	id: "adminDepotStatut",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	operation: "update",
	fields: { statut: "p3Bok" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var adminDepotCreate = defineMutation({
	id: "adminDepotCreate",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	operation: "create",
	fields: {
		nomDuDeposant: "Z57s0",
		action: "OpwtR",
		club: "7rOts",
		manifestation: "VUDDr",
		statut: "p3Bok",
		fichiers: "6DJs7",
		photos: "8nqw3",
		commentaire: "BlYR5",
		quantite: "dcp0F",
		date: "f6JRJ"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var adminActions = defineQuery({
	id: "adminActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	fields: {
		nom: "p38La",
		domaine: "b7nPo",
		points: "MkihX",
		cible: "Qhw5i",
		ordre: "L4c28",
		unite: "f4ec2",
		quantiteDemandee: "MMzmB",
		detail: "akTge"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var adminDomaines = defineQuery({
	id: "adminDomaines",
	datasourceId: "27f12a61-5d8e-4d71-a720-9b252710e64e",
	fields: {
		nom: "XzmXB",
		ordre: "NkfQO"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var adminClubs = defineQuery({
	id: "adminClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nom: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var adminManifestations = defineQuery({
	id: "adminManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nom: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var ListSchema = z.object({
	statut: z.enum([
		"attente",
		"validee",
		"refusee",
		"tous"
	]),
	page: z.number().int().min(1)
});
function statutOf(id) {
	if (id === STATUTS.validee) return "validee";
	if (id === STATUTS.refusee) return "refusee";
	return "attente";
}
/** One page of deposits, newest first, with the number of deposits in each status for the tabs. */
var adminListDepots_createServerFn_handler = createServerRpc({
	id: "c6bd6af23dccb1bc5075b358b69adb900146889edd5fe92373cc1a3155b84296",
	name: "adminListDepots",
	filename: "src/server/administration.ts"
}, (opts) => adminListDepots.__executeServer(opts));
var adminListDepots = createServerFn().validator(ListSchema).handler(adminListDepots_createServerFn_handler, async ({ data }) => {
	let list = ds.list(adminDepots).orderBy((q) => q.created.desc).limit(PAGE_SIZE_DEPOTS).offset((data.page - 1) * PAGE_SIZE_DEPOTS);
	if (data.statut !== "tous") {
		const wanted = STATUTS[data.statut];
		list = list.where((q) => q.statut.is(wanted));
	}
	const [page, attente, validee, refusee] = await Promise.all([
		list,
		ds.list(adminDepots).where((q) => q.statut.is(STATUTS.attente)).limit(1),
		ds.list(adminDepots).where((q) => q.statut.is(STATUTS.validee)).limit(1),
		ds.list(adminDepots).where((q) => q.statut.is(STATUTS.refusee)).limit(1)
	]);
	const toFiles = (files) => (files ?? []).map((file) => ({
		id: file.id ?? file.url,
		filename: file.filename ?? "fichier",
		type: file.type ?? "",
		url: file.url
	}));
	return {
		total: page.total,
		counts: {
			attente: attente.total,
			validee: validee.total,
			refusee: refusee.total
		},
		depots: page.records.map((record) => {
			const quantite = record.fields.quantite;
			return {
				id: record.id,
				deposant: record.fields.nomDuDeposant ?? "",
				action: record.fields.action?.label ?? "",
				domaine: record.fields.domaine?.label ?? "",
				kind: record.fields.club === null ? "manifestation" : "club",
				identite: record.fields.club?.label ?? record.fields.manifestation?.label ?? "",
				statut: statutOf(record.fields.statut?.id),
				quantite,
				points: (record.fields.pointsAction ?? 0) * (quantite ?? 1),
				commentaire: record.fields.commentaire ?? "",
				date: record.fields.date ?? record.fields.created,
				fichiers: toFiles(record.fields.fichiers),
				photos: toFiles(record.fields.photos)
			};
		})
	};
});
var adminSetDepotStatut_createServerFn_handler = createServerRpc({
	id: "e7e2af3a2aba15aee5d4fce0ed630a81a6e2f36c940a07881813021ec72d0826",
	name: "adminSetDepotStatut",
	filename: "src/server/administration.ts"
}, (opts) => adminSetDepotStatut.__executeServer(opts));
var adminSetDepotStatut = createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string().min(1),
	statut: z.enum(["validee", "refusee"])
})).handler(adminSetDepotStatut_createServerFn_handler, async ({ data }) => {
	if (await ds.get(adminDepots, { id: data.recordId }) === null) throw new Error("Ce dépôt n'existe plus.");
	await ds.update(adminDepotStatut, {
		id: data.recordId,
		data: { statut: { id: STATUTS[data.statut] } }
	});
	return { ok: true };
});
var adminLoadActions_createServerFn_handler = createServerRpc({
	id: "a84c03f74757aabc3d88628dce0ca6f064810a7eb3d5c3d5bdf7a16028b47042",
	name: "adminLoadActions",
	filename: "src/server/administration.ts"
}, (opts) => adminLoadActions.__executeServer(opts));
var adminLoadActions = createServerFn().validator(z.object({ kind: KindSchema })).handler(adminLoadActions_createServerFn_handler, async ({ data }) => {
	const [actions, domaines] = await Promise.all([ds.export(adminActions), ds.export(adminDomaines)]);
	const ordreDomaine = new Map(domaines.records.map((record) => [record.id, record.fields.ordre ?? 0]));
	return actions.records.filter((action) => CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? "")).map((action) => ({
		id: action.id,
		nom: action.fields.nom ?? "",
		domaine: action.fields.domaine?.label ?? "",
		domaineOrdre: ordreDomaine.get(action.fields.domaine?.id ?? "") ?? 0,
		ordre: action.fields.ordre ?? 0,
		points: action.fields.points ?? 0,
		unite: action.fields.unite ?? "",
		quantiteDemandee: action.fields.quantiteDemandee === true,
		detail: action.fields.detail ?? ""
	})).sort((a, b) => a.domaineOrdre - b.domaineOrdre || a.ordre - b.ordre);
});
var AttachmentSchema = z.object({
	url: z.string(),
	filename: z.string().nullish(),
	id: z.string().nullish(),
	type: z.string().nullish()
});
var SaisieSchema = z.object({
	kind: KindSchema,
	identityId: z.string().min(1),
	actionId: z.string().min(1),
	quantite: z.number().int().nullable(),
	commentaire: z.string(),
	fichiers: z.array(AttachmentSchema),
	photos: z.array(AttachmentSchema)
});
/**
* Files a deposit on behalf of a club or an event. The status is set here to "Validée": the points count
* at once, and nothing is left for the club to do.
*/
var adminSaisieDepot_createServerFn_handler = createServerRpc({
	id: "195e82b3038836e6b1812450854c398096d33ca77c60cafef6e64b3ad6fcf714",
	name: "adminSaisieDepot",
	filename: "src/server/administration.ts"
}, (opts) => adminSaisieDepot.__executeServer(opts));
var adminSaisieDepot = createServerFn({ method: "POST" }).validator(SaisieSchema).handler(adminSaisieDepot_createServerFn_handler, async ({ data }) => {
	const identity = data.kind === "club" ? await ds.get(adminClubs, { id: data.identityId }) : await ds.get(adminManifestations, { id: data.identityId });
	if (identity === null) throw new Error("Ce club ou cette manifestation n'existe pas.");
	const action = await ds.get(adminActions, { id: data.actionId });
	if (action === null) throw new Error("Cette action n'existe pas.");
	if (!CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? "")) throw new Error("Cette action ne concerne pas ce type de participant.");
	const quantite = action.fields.quantiteDemandee === true ? data.quantite : null;
	if (action.fields.quantiteDemandee === true && (quantite === null || quantite < 1)) throw new Error("Indiquez la quantité demandée.");
	await ds.create(adminDepotCreate, { data: {
		nomDuDeposant: "Saisie par la Ligue",
		action: { id: data.actionId },
		...data.kind === "club" ? { club: { id: data.identityId } } : { manifestation: { id: data.identityId } },
		statut: { id: STATUTS.validee },
		fichiers: data.fichiers,
		photos: data.photos,
		commentaire: data.commentaire,
		quantite,
		date: (/* @__PURE__ */ new Date()).toISOString()
	} });
	return {
		name: identity.fields.nom ?? "",
		points: (action.fields.points ?? 0) * (quantite ?? 1)
	};
});
export { adminListDepots_createServerFn_handler, adminLoadActions_createServerFn_handler, adminSaisieDepot_createServerFn_handler, adminSetDepotStatut_createServerFn_handler };
