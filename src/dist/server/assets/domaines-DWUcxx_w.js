import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import "./dist-C4oo2NuT.js";
import "./server-C6W9B2zZ.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { t as ds } from "./datasource-F0CFBVTy.js";
import { z } from "zod";
// src/server/domaines.ts?tss-serverfn-split
var CIBLE_CLUB = "24f12e08-d643-4d59-a641-410080ea08b4";
var CIBLE_ORGANISATION = "a9d5ef07-dd3e-4785-9a0f-20691aee6ca3";
var CIBLE_LES_DEUX = "2e9b7a1c-6da8-44b5-a746-80a2dd482c08";
var STATUT_EN_ATTENTE = "92b71f6b-f9fe-41c0-8922-5cfeb1613aeb";
var KindSchema = z.enum(["club", "manifestation"]);
var CIBLES_PAR_TYPE = {
	club: [CIBLE_CLUB, CIBLE_LES_DEUX],
	manifestation: [CIBLE_ORGANISATION, CIBLE_LES_DEUX]
};
/** The address segment of a domain, from its name: "Développement Durable" reads developpement-durable. */
var domainesList = defineQuery({
	id: "domainesList",
	datasourceId: "27f12a61-5d8e-4d71-a720-9b252710e64e",
	fields: {
		nom: "XzmXB",
		ordre: "NkfQO"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var domainesActions = defineQuery({
	id: "domainesActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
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
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var domainesDepotCreate = defineMutation({
	id: "domainesDepotCreate",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	operation: "create",
	fields: {
		nomDuDeposant: "Z57s0",
		action: "OpwtR",
		club: "7rOts",
		manifestation: "VUDDr",
		statut: "p3Bok",
		fichiersJustificatifs: "6DJs7",
		photosJustificatives: "8nqw3",
		commentaire: "BlYR5",
		quantite: "dcp0F",
		date: "f6JRJ"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var listDomaines_createServerFn_handler = createServerRpc({
	id: "ac68632636208866b2a74e022ca728dc6f53d43ed7796277e197430f54b4cac1",
	name: "listDomaines",
	filename: "src/server/domaines.ts"
}, (opts) => listDomaines.__executeServer(opts));
var listDomaines = createServerFn().handler(listDomaines_createServerFn_handler, async () => {
	return (await ds.list(domainesList).orderBy((q) => q.ordre.asc).limit(100)).records;
});
var loadDomaineActions_createServerFn_handler = createServerRpc({
	id: "d897c066c93b11e6306693bbaf7c3cb4032f69ef64df4ca09030fbaa34986456",
	name: "loadDomaineActions",
	filename: "src/server/domaines.ts"
}, (opts) => loadDomaineActions.__executeServer(opts));
var loadDomaineActions = createServerFn().validator(z.object({
	domaineId: z.string(),
	kind: KindSchema
})).handler(loadDomaineActions_createServerFn_handler, async ({ data }) => {
	return (await ds.list(domainesActions).where((q) => q.domaine.isOneOf([data.domaineId])).orderBy((q) => q.ordreDAffichage.asc).limit(100)).records.filter((action) => CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? ""));
});
var AttachmentSchema = z.object({
	url: z.string(),
	filename: z.string().nullish(),
	id: z.string().nullish(),
	type: z.string().nullish()
});
var SubmitSchema = z.object({
	kind: KindSchema,
	identityId: z.string().min(1),
	actionId: z.string().min(1),
	nom: z.string(),
	quantite: z.number().int().nullable(),
	commentaire: z.string(),
	fichiers: z.array(AttachmentSchema),
	photos: z.array(AttachmentSchema)
});
/** Files one Dépôt for an action. The action and its Cible are checked here, and the status is set here. */
var submitDepot_createServerFn_handler = createServerRpc({
	id: "675ef73296c74f84f025fe804f98cdd5396a181cbc68656c1d091db40839354c",
	name: "submitDepot",
	filename: "src/server/domaines.ts"
}, (opts) => submitDepot.__executeServer(opts));
var submitDepot = createServerFn({ method: "POST" }).validator(SubmitSchema).handler(submitDepot_createServerFn_handler, async ({ data }) => {
	const nom = data.nom.trim();
	if (nom === "") throw new Error("Indiquez votre nom et votre email.");
	const action = await ds.get(domainesActions, { id: data.actionId });
	if (action === null) throw new Error("Cette action n'existe pas.");
	if (!CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? "")) throw new Error("Cette action ne concerne pas l'identité choisie.");
	const quantite = action.fields.quantiteDemandee === true ? data.quantite : null;
	if (action.fields.quantiteDemandee === true && (quantite === null || quantite < 1)) throw new Error("Indiquez la quantité demandée.");
	await ds.create(domainesDepotCreate, { data: {
		nomDuDeposant: nom,
		action: { id: data.actionId },
		...data.kind === "club" ? { club: { id: data.identityId } } : { manifestation: { id: data.identityId } },
		statut: { id: STATUT_EN_ATTENTE },
		fichiersJustificatifs: data.fichiers,
		photosJustificatives: data.photos,
		commentaire: data.commentaire,
		quantite,
		date: (/* @__PURE__ */ new Date()).toISOString()
	} });
	return { ok: true };
});
export { listDomaines_createServerFn_handler, loadDomaineActions_createServerFn_handler, submitDepot_createServerFn_handler };
