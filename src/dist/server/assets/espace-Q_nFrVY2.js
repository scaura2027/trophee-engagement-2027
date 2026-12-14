import { L as Badge, i as EspaceSkeleton, n as Route, r as espaceMonEspace } from "./router-CmC-uskV.js";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { f as FormattedDate } from "./dist-C4oo2NuT.js";
import { H as Card, J as Button, K as CardHeader, U as CardContent, W as CardDescription, q as CardTitle } from "./auth-HUkcmkAF.js";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-BUfMQgDo.js";
import { i as TabsTrigger, n as TabsContent, r as TabsList, t as Tabs } from "./tabs-DRxqm98c.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/_public/_section/espace/index.tsx?tsr-split=component
var IDENTITE_CLE = "trophee-identite";
function lireIdentite() {
	const brut = window.localStorage.getItem(IDENTITE_CLE);
	if (brut === null) return null;
	try {
		const valeur = JSON.parse(brut);
		if ((valeur.type === "club" || valeur.type === "manifestation") && typeof valeur.id === "string" && typeof valeur.name === "string") return {
			type: valeur.type,
			id: valeur.id,
			name: valeur.name
		};
		return null;
	} catch {
		return null;
	}
}
function varianteStatut(statut) {
	if (statut === "Validée") return "default";
	if (statut === "Refusée") return "destructive";
	return "secondary";
}
function EspacePage() {
	const classement = Route.useLoaderData();
	const [identite, setIdentite] = useState(void 0);
	useEffect(() => {
		setIdentite(lireIdentite());
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-10 py-8",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "text-3xl font-extrabold tracking-tight text-primary sm:text-4xl",
					children: "Mon espace"
				}), /* @__PURE__ */ jsx("p", {
					className: "max-w-2xl text-muted-foreground",
					children: "Suivez les points de votre club ou de votre manifestation et le classement en direct."
				})]
			}),
			identite === void 0 ? /* @__PURE__ */ jsx(EspaceSkeleton, {}) : null,
			identite === null ? /* @__PURE__ */ jsx(AucunChoix, {}) : null,
			identite ? /* @__PURE__ */ jsx(MonBilan, { identite }) : null,
			/* @__PURE__ */ jsx(Classement, {
				lignesClubs: classement.clubs,
				lignesManifestations: classement.manifestations,
				identite: identite ?? null
			})
		]
	});
}
function AucunChoix() {
	return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, {
		className: "flex flex-col items-start gap-4 p-6",
		children: [/* @__PURE__ */ jsx("p", {
			className: "text-xl font-bold",
			children: "Choisissez votre club ou votre manifestation pour suivre vos points."
		}), /* @__PURE__ */ jsx(Button, {
			size: "lg",
			nativeButton: false,
			render: /* @__PURE__ */ jsx(Link, { to: "/selection" }),
			children: "Choisir mon club ou ma manifestation"
		})]
	}) });
}
function MonBilan({ identite }) {
	const [etat, setEtat] = useState({ statut: "chargement" });
	useEffect(() => {
		let annule = false;
		setEtat({ statut: "chargement" });
		espaceMonEspace({ data: {
			type: identite.type,
			id: identite.id
		} }).then((bilan) => {
			if (!annule) setEtat({
				statut: "pret",
				bilan
			});
		}).catch(() => {
			if (!annule) setEtat({ statut: "erreur" });
		});
		return () => {
			annule = true;
		};
	}, [identite.type, identite.id]);
	if (etat.statut === "chargement") return /* @__PURE__ */ jsx(EspaceSkeleton, {});
	if (etat.statut === "erreur") return /* @__PURE__ */ jsx("p", {
		className: "text-muted-foreground",
		children: "Vos points n'ont pas pu être chargés. Rechargez la page."
	});
	const { bilan } = etat;
	return /* @__PURE__ */ jsxs("section", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, {
				className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(CardDescription, { children: identite.type === "club" ? "Votre club" : "Votre manifestation" }), /* @__PURE__ */ jsx(CardTitle, {
					className: "text-2xl",
					children: identite.name
				})] }), /* @__PURE__ */ jsx(Button, {
					variant: "outline",
					size: "sm",
					nativeButton: false,
					render: /* @__PURE__ */ jsx(Link, { to: "/selection" }),
					children: "Changer"
				})]
			}), /* @__PURE__ */ jsxs(CardContent, {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(CardDescription, { children: "Total de vos points" }), /* @__PURE__ */ jsx("p", {
					className: "text-6xl font-extrabold text-primary",
					children: bilan.total
				})]
			})] }),
			/* @__PURE__ */ jsx("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: bilan.domaines.map((domaine) => /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, {
					className: "flex flex-col gap-1 p-5",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-sm font-semibold text-muted-foreground",
							children: domaine.nom
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-4xl font-extrabold text-primary",
							children: domaine.total
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-muted-foreground",
							children: "points"
						})
					]
				}) }, domaine.id))
			}),
			/* @__PURE__ */ jsxs(Card, { children: [/* @__PURE__ */ jsxs(CardHeader, {
				className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ jsx(CardTitle, {
					className: "text-xl",
					children: "Vos dépôts"
				}), /* @__PURE__ */ jsx(Button, {
					size: "sm",
					nativeButton: false,
					render: /* @__PURE__ */ jsx(Link, { to: "/domaines" }),
					children: "Déposer une action"
				})]
			}), /* @__PURE__ */ jsx(CardContent, { children: bilan.depots.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-muted-foreground",
				children: "Aucun dépôt pour l'instant. Déposez votre première action pour marquer des points."
			}) : /* @__PURE__ */ jsx("ul", {
				className: "flex flex-col divide-y",
				children: bilan.depots.map((depot) => /* @__PURE__ */ jsxs("li", {
					className: "flex flex-wrap items-start justify-between gap-3 py-3",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex min-w-0 flex-col gap-1",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "font-semibold",
								children: depot.action
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm text-muted-foreground",
								children: [depot.quantite !== null ? `Quantité : ${depot.quantite} · ` : null, /* @__PURE__ */ jsx(FormattedDate, {
									value: depot.date,
									dateStyle: "medium"
								})]
							}),
							depot.commentaire !== "" ? /* @__PURE__ */ jsx("p", {
								className: "text-sm",
								children: depot.commentaire
							}) : null
						]
					}), /* @__PURE__ */ jsx(Badge, {
						variant: varianteStatut(depot.statut),
						children: depot.statut
					})]
				}, depot.id))
			}) })] })
		]
	});
}
function Classement({ lignesClubs, lignesManifestations, identite }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "text-2xl font-bold",
			children: "Classement en direct"
		}), /* @__PURE__ */ jsxs(Tabs, {
			defaultValue: "clubs",
			children: [
				/* @__PURE__ */ jsxs(TabsList, { children: [/* @__PURE__ */ jsx(TabsTrigger, {
					value: "clubs",
					children: "Clubs"
				}), /* @__PURE__ */ jsx(TabsTrigger, {
					value: "manifestations",
					children: "Manifestations"
				})] }),
				/* @__PURE__ */ jsx(TabsContent, {
					value: "clubs",
					children: /* @__PURE__ */ jsx(TableauClassement, {
						lignes: lignesClubs,
						type: "club",
						identite
					})
				}),
				/* @__PURE__ */ jsx(TabsContent, {
					value: "manifestations",
					children: /* @__PURE__ */ jsx(TableauClassement, {
						lignes: lignesManifestations,
						type: "manifestation",
						identite
					})
				})
			]
		})]
	});
}
function TableauClassement({ lignes, type, identite }) {
	if (lignes.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "py-6 text-muted-foreground",
		children: "Aucun classement pour le moment."
	});
	const estMoi = (id) => identite !== null && identite.type === type && identite.id === id;
	const position = lignes.findIndex((ligne) => estMoi(ligne.id)) + 1;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-3",
		children: [position > 0 ? /* @__PURE__ */ jsxs("p", {
			className: "font-semibold",
			children: [
				"Vous êtes n° ",
				position,
				" sur ",
				lignes.length,
				"."
			]
		}) : null, /* @__PURE__ */ jsxs(Table, { children: [/* @__PURE__ */ jsx(TableHeader, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
			/* @__PURE__ */ jsx(TableHead, {
				className: "w-16",
				children: "Rang"
			}),
			/* @__PURE__ */ jsx(TableHead, { children: "Nom" }),
			/* @__PURE__ */ jsx(TableHead, {
				className: "text-right",
				children: "Points"
			})
		] }) }), /* @__PURE__ */ jsx(TableBody, { children: lignes.map((ligne, index) => /* @__PURE__ */ jsxs(TableRow, {
			"data-state": estMoi(ligne.id) ? "selected" : void 0,
			children: [
				/* @__PURE__ */ jsx(TableCell, {
					className: "font-bold",
					children: index + 1
				}),
				/* @__PURE__ */ jsxs(TableCell, { children: [ligne.name, estMoi(ligne.id) ? /* @__PURE__ */ jsx(Badge, {
					className: "ml-2",
					children: "Vous"
				}) : null] }),
				/* @__PURE__ */ jsx(TableCell, {
					className: "text-right text-lg font-extrabold text-primary",
					children: ligne.total
				})
			]
		}, ligne.id)) })] })]
	});
}
export { EspacePage as component };
