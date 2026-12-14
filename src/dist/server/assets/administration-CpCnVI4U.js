import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { H as Card, J as Button, U as CardContent, Y as cn, Z as useServerFn } from "./auth-HUkcmkAF.js";
import { f as FormattedDate } from "./dist-C4oo2NuT.js";
import { CircleCheck, CircleX, Clock, ExternalLink, FileText } from "lucide-react";
import { toast } from "sonner";
import { t as EmptyState } from "./empty-state-CFu6hZLV.js";
import { t as PageHeader } from "./page-header-C4vNY0vz.js";
import { A as adminSetDepotStatut, E as Route, L as Badge, c as domaineSlug } from "./router-CmC-uskV.js";
import { t as domaineStyle } from "./domaine-style-DIy_-75_.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/routes/_app/administration/index.tsx?tsr-split=component
var STATUT_TABS = [
	{
		value: "attente",
		label: "En attente"
	},
	{
		value: "validee",
		label: "Validés"
	},
	{
		value: "refusee",
		label: "Refusés"
	},
	{
		value: "tous",
		label: "Tous"
	}
];
function ValidationPage() {
	const loaded = Route.useLoaderData();
	const { statut, page } = Route.useSearch();
	const setStatut = useServerFn(adminSetDepotStatut);
	const [base, setBase] = useState(loaded);
	const [changes, setChanges] = useState({});
	const [busy, setBusy] = useState(null);
	if (loaded !== base) {
		setBase(loaded);
		setChanges({});
	}
	const counts = { ...loaded.counts };
	for (const depot of loaded.depots) {
		const now = changes[depot.id];
		if (now !== void 0 && now !== depot.statut) {
			counts[depot.statut] -= 1;
			counts[now] += 1;
		}
	}
	const visible = loaded.depots.filter((depot) => {
		const now = changes[depot.id] ?? depot.statut;
		return statut === "tous" || now === statut;
	});
	async function decide(id, identite, next) {
		const previous = changes[id];
		setChanges((current) => ({
			...current,
			[id]: next
		}));
		setBusy(id);
		try {
			await setStatut({ data: {
				recordId: id,
				statut: next
			} });
			toast(next === "validee" ? `Dépôt validé : les points sont comptés pour ${identite}.` : "Dépôt refusé : aucun point n’est compté.");
		} catch (error) {
			console.error(error);
			setChanges((current) => {
				const copy = { ...current };
				if (previous === void 0) delete copy[id];
				else copy[id] = previous;
				return copy;
			});
			toast.error("Le statut n’a pas pu être modifié. Réessayez.");
		} finally {
			setBusy(null);
		}
	}
	const pageCount = Math.max(1, Math.ceil(loaded.total / 20));
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Administration",
				description: "Validez ou refusez les dépôts envoyés par les clubs et les organisateurs. Seuls les dépôts validés comptent dans les points et le classement."
			}),
			/* @__PURE__ */ jsx("nav", {
				"aria-label": "Statut des dépôts",
				className: "flex flex-wrap gap-2",
				children: STATUT_TABS.map((tab) => {
					const count = tab.value === "tous" ? null : counts[tab.value];
					return /* @__PURE__ */ jsxs(Button, {
						size: "lg",
						variant: statut === tab.value ? "default" : "outline",
						nativeButton: false,
						render: /* @__PURE__ */ jsx(Link, {
							to: "/administration",
							search: {
								statut: tab.value,
								page: 1
							}
						}),
						children: [tab.label, count === null ? null : /* @__PURE__ */ jsx(Badge, {
							variant: statut === tab.value ? "secondary" : "outline",
							children: count
						})]
					}, tab.value);
				})
			}),
			visible.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: statut === "attente" ? "Aucun dépôt en attente" : "Aucun dépôt dans cette liste",
				description: statut === "attente" ? "Les dépôts envoyés par les clubs apparaîtront ici, à valider ou à refuser." : "Changez de statut pour voir les autres dépôts."
			}) : /* @__PURE__ */ jsx("ul", {
				className: "grid gap-4",
				children: visible.map((depot) => {
					const now = changes[depot.id] ?? depot.statut;
					const style = domaineStyle(domaineSlug(depot.domaine));
					return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, {
						className: "grid gap-4",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "grid gap-1",
									children: [/* @__PURE__ */ jsx("p", {
										className: "text-lg leading-tight font-semibold",
										children: depot.identite
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-sm text-muted-foreground",
										children: [
											depot.kind === "club" ? "Club" : "Manifestation",
											" · envoyé par ",
											depot.deposant || "—",
											depot.date === null ? null : /* @__PURE__ */ jsxs(Fragment$1, { children: [
												" ",
												"le",
												" ",
												/* @__PURE__ */ jsx(FormattedDate, {
													value: depot.date,
													dateStyle: "medium"
												})
											] })
										]
									})]
								}), /* @__PURE__ */ jsx(StatutBadge, { statut: now })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "grid gap-1 rounded-lg bg-muted p-3",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "flex items-center gap-2 font-medium",
									children: [/* @__PURE__ */ jsx("span", {
										"aria-hidden": true,
										className: cn("inline-block size-2.5 shrink-0 rounded-full", style.dot)
									}), depot.action]
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-sm text-muted-foreground",
									children: [
										depot.domaine,
										depot.quantite === null ? "" : ` · quantité : ${depot.quantite}`,
										" ",
										"·",
										" ",
										/* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-foreground tabular-nums",
											children: [
												depot.points,
												" point",
												depot.points > 1 ? "s" : ""
											]
										})
									]
								})]
							}),
							depot.commentaire === "" ? null : /* @__PURE__ */ jsx("p", {
								className: "text-sm whitespace-pre-line",
								children: depot.commentaire
							}),
							/* @__PURE__ */ jsx(Justificatifs, {
								fichiers: depot.fichiers,
								photos: depot.photos
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap gap-2",
								children: [now === "validee" ? null : /* @__PURE__ */ jsxs(Button, {
									size: "lg",
									disabled: busy === depot.id,
									onClick: () => void decide(depot.id, depot.identite, "validee"),
									children: [/* @__PURE__ */ jsx(CircleCheck, {}), "Valider"]
								}), now === "refusee" ? null : /* @__PURE__ */ jsxs(Button, {
									size: "lg",
									variant: "outline",
									className: "text-destructive",
									disabled: busy === depot.id,
									onClick: () => void decide(depot.id, depot.identite, "refusee"),
									children: [/* @__PURE__ */ jsx(CircleX, {}), "Refuser"]
								})]
							})
						]
					}) }) }, depot.id);
				})
			}),
			pageCount > 1 ? /* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ jsx(Button, {
						variant: "outline",
						disabled: page <= 1,
						nativeButton: false,
						render: /* @__PURE__ */ jsx(Link, {
							to: "/administration",
							search: {
								statut,
								page: Math.max(1, page - 1)
							}
						}),
						children: "Précédent"
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"Page ",
							page,
							" sur ",
							pageCount
						]
					}),
					/* @__PURE__ */ jsx(Button, {
						variant: "outline",
						disabled: page >= pageCount,
						nativeButton: false,
						render: /* @__PURE__ */ jsx(Link, {
							to: "/administration",
							search: {
								statut,
								page: Math.min(pageCount, page + 1)
							}
						}),
						children: "Suivant"
					})
				]
			}) : null
		]
	});
}
function StatutBadge({ statut }) {
	if (statut === "validee") return /* @__PURE__ */ jsxs(Badge, { children: [/* @__PURE__ */ jsx(CircleCheck, {}), "Validée"] });
	if (statut === "refusee") return /* @__PURE__ */ jsxs(Badge, {
		variant: "destructive",
		children: [/* @__PURE__ */ jsx(CircleX, {}), "Refusée"]
	});
	return /* @__PURE__ */ jsxs(Badge, {
		variant: "secondary",
		children: [/* @__PURE__ */ jsx(Clock, {}), "En attente"]
	});
}
function Justificatifs({ fichiers, photos }) {
	if (fichiers.length === 0 && photos.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "text-sm text-muted-foreground",
		children: "Aucun justificatif joint."
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-3",
		children: [fichiers.length === 0 ? null : /* @__PURE__ */ jsxs("div", {
			className: "grid gap-2",
			children: [/* @__PURE__ */ jsx("p", {
				className: "text-sm font-medium",
				children: "Fichiers justificatifs"
			}), /* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-2",
				children: fichiers.map((file) => /* @__PURE__ */ jsxs(Button, {
					variant: "outline",
					nativeButton: false,
					render: /* @__PURE__ */ jsx("a", {
						href: file.url,
						target: "_blank",
						rel: "noreferrer"
					}),
					children: [
						/* @__PURE__ */ jsx(FileText, {}),
						/* @__PURE__ */ jsx("span", {
							className: "max-w-48 truncate",
							children: file.filename
						}),
						/* @__PURE__ */ jsx(ExternalLink, {})
					]
				}, file.id))
			})]
		}), photos.length === 0 ? null : /* @__PURE__ */ jsxs("div", {
			className: "grid gap-2",
			children: [/* @__PURE__ */ jsx("p", {
				className: "text-sm font-medium",
				children: "Photos justificatives"
			}), /* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-2",
				children: photos.map((file) => /* @__PURE__ */ jsx("a", {
					href: file.url,
					target: "_blank",
					rel: "noreferrer",
					"aria-label": `Ouvrir ${file.filename}`,
					className: "block overflow-hidden rounded-lg border",
					children: /* @__PURE__ */ jsx("img", {
						src: file.url,
						alt: file.filename,
						loading: "lazy",
						className: "size-28 object-cover sm:size-36"
					})
				}, file.id))
			})]
		})]
	});
}
export { ValidationPage as component };
