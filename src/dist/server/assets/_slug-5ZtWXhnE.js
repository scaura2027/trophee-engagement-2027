import { L as Badge, a as Route, c as domaineSlug, d as submitDepot, j as Skeleton, l as domainesDepotCreate, o as DetailSkeleton, u as loadDomaineActions } from "./router-CmC-uskV.js";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { D as Input, E as Textarea, J as Button, P as Label, Y as cn, b as Spinner } from "./auth-HUkcmkAF.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from "react";
import { _ as useFileUpload } from "./dist-C4oo2NuT.js";
import { t as AttachmentInput } from "./AttachmentInput-DZBiSfz1.js";
import { n as useTropheeIdentity, t as IdentityBar } from "./domaines-identity-BAq80xqu.js";
import { t as domaineStyle } from "./domaine-style-DIy_-75_.js";
// src/components/kit/back-link.tsx
/**
* The way back from a page to the list it came from: an arrow and the list's name, at the page's top
* edge. One place for it, so a page written by hand goes back the way a pattern's page does.
*/
function BackLink({ to, className, children }) {
	return /* @__PURE__ */ jsxs(Button, {
		"data-kit": "back-link",
		variant: "ghost",
		size: "sm",
		className: cn("-ml-2", className),
		nativeButton: false,
		render: /* @__PURE__ */ jsx(Link, { to }),
		children: [/* @__PURE__ */ jsx(ArrowLeft, {}), children]
	});
}
// src/components/domaines-actions.tsx
var CONFIRMATION = "Votre justificatif a bien été transmis, il sera validé par la Ligue Auvergne Rhône Alpes de triathlon.";
/** The actions of one domain for the visitor's identity, each with its own form to file a Dépôt. */
function DomaineActions({ domaineId, kind, identityId }) {
	const [state, setState] = useState({ status: "loading" });
	useEffect(() => {
		let active = true;
		setState({ status: "loading" });
		loadDomaineActions({ data: {
			domaineId,
			kind
		} }).then((actions) => {
			if (active) setState({
				status: "ready",
				actions
			});
		}).catch(() => {
			if (active) setState({ status: "error" });
		});
		return () => {
			active = false;
		};
	}, [domaineId, kind]);
	if (state.status === "loading") return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-4",
		"aria-busy": "true",
		children: [/* @__PURE__ */ jsx(Skeleton, { className: "h-64 w-full" }), /* @__PURE__ */ jsx(Skeleton, { className: "h-64 w-full" })]
	});
	if (state.status === "error") return /* @__PURE__ */ jsx("p", {
		role: "alert",
		className: "text-sm text-destructive",
		children: "Impossible de charger les actions. Réessayez dans un instant."
	});
	if (state.actions.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "text-sm text-muted-foreground",
		children: "Aucune action pour ce domaine et votre type d'identité pour le moment."
	});
	return /* @__PURE__ */ jsx("div", {
		className: "grid gap-4",
		children: state.actions.map((action) => /* @__PURE__ */ jsx(ActionCard, {
			action,
			kind,
			identityId
		}, action.id))
	});
}
function ActionCard({ action, kind, identityId }) {
	const uid = useId();
	const [nom, setNom] = useState("");
	const [quantite, setQuantite] = useState("");
	const [commentaire, setCommentaire] = useState("");
	const [sending, setSending] = useState(false);
	const [sent, setSent] = useState(false);
	const [error, setError] = useState(null);
	const fichiers = useFileUpload(domainesDepotCreate);
	const photos = useFileUpload(domainesDepotCreate);
	const points = action.fields.points ?? 0;
	const unite = action.fields.unite ?? "";
	const detail = action.fields.detail ?? "";
	const quantiteDemandee = action.fields.quantiteDemandee === true;
	const busy = sending || fichiers.isUploading || photos.isUploading;
	async function onSubmit(event) {
		event.preventDefault();
		if (busy) return;
		setSending(true);
		setError(null);
		const parsed = Number.parseInt(quantite, 10);
		try {
			await submitDepot({ data: {
				kind,
				identityId,
				actionId: action.id,
				nom,
				quantite: quantiteDemandee && !Number.isNaN(parsed) ? parsed : null,
				commentaire,
				fichiers: fichiers.files.filter((file) => file.status === "done"),
				photos: photos.files.filter((file) => file.status === "done")
			} });
			setSent(true);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Le dépôt n’a pas pu être envoyé.");
		} finally {
			setSending(false);
		}
	}
	return /* @__PURE__ */ jsxs("section", {
		className: "grid gap-4 rounded-xl border p-4 sm:p-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "grid gap-2",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap items-center gap-2",
					children: /* @__PURE__ */ jsxs(Badge, {
						className: "text-base",
						children: [
							points,
							" ",
							unite
						]
					})
				}),
				/* @__PURE__ */ jsx("h2", {
					className: "text-xl font-semibold",
					children: action.fields.nomDeLAction ?? ""
				}),
				detail === "" ? null : /* @__PURE__ */ jsx("p", {
					className: "text-sm text-muted-foreground",
					children: detail
				})
			]
		}), sent ? /* @__PURE__ */ jsx("p", {
			role: "status",
			className: "text-base font-medium",
			children: CONFIRMATION
		}) : /* @__PURE__ */ jsxs("form", {
			className: "grid gap-4",
			onSubmit,
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [/* @__PURE__ */ jsx(Label, {
						htmlFor: `${uid}-nom`,
						children: "Nom et email du déposant"
					}), /* @__PURE__ */ jsx(Input, {
						id: `${uid}-nom`,
						value: nom,
						required: true,
						disabled: sending,
						onChange: (event) => setNom(event.target.value)
					})]
				}),
				quantiteDemandee ? /* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [/* @__PURE__ */ jsx(Label, {
						htmlFor: `${uid}-quantite`,
						children: "Quantité"
					}), /* @__PURE__ */ jsx(Input, {
						id: `${uid}-quantite`,
						type: "number",
						min: 1,
						inputMode: "numeric",
						value: quantite,
						required: true,
						disabled: sending,
						onChange: (event) => setQuantite(event.target.value)
					})]
				}) : null,
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [/* @__PURE__ */ jsx(Label, {
						htmlFor: `${uid}-fichiers`,
						children: "Fichiers justificatifs"
					}), /* @__PURE__ */ jsx(AttachmentInput, {
						id: `${uid}-fichiers`,
						multiple: true,
						upload: fichiers,
						disabled: sending
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [/* @__PURE__ */ jsx(Label, {
						htmlFor: `${uid}-photos`,
						children: "Photos justificatives"
					}), /* @__PURE__ */ jsx(AttachmentInput, {
						id: `${uid}-photos`,
						multiple: true,
						upload: photos,
						accept: "image/*",
						disabled: sending
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [/* @__PURE__ */ jsx(Label, {
						htmlFor: `${uid}-commentaire`,
						children: "Commentaire (facultatif)"
					}), /* @__PURE__ */ jsx(Textarea, {
						id: `${uid}-commentaire`,
						value: commentaire,
						disabled: sending,
						onChange: (event) => setCommentaire(event.target.value)
					})]
				}),
				error === null ? null : /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "text-sm text-destructive",
					children: error
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					size: "lg",
					className: "w-full",
					disabled: busy,
					children: [sending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Envoyer"]
				})
			]
		})]
	});
}
// src/routes/_public/_section/domaines/$slug.tsx?tsr-split=component
function DomaineDetailPage() {
	const { slug } = Route.useParams();
	const domaines = Route.useLoaderData();
	const identity = useTropheeIdentity();
	if (identity === void 0 || identity === null) return /* @__PURE__ */ jsx(DetailSkeleton, {});
	const domaine = domaines.find((item) => domaineSlug(item.fields.nom ?? "") === slug);
	if (domaine === void 0) return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ jsx(IdentityBar, { identity }),
			/* @__PURE__ */ jsx(BackLink, {
				to: "/domaines",
				children: "Domaines"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-muted-foreground",
				children: "Ce domaine n'existe pas."
			})
		]
	});
	const style = domaineStyle(slug);
	const autres = domaines.filter((item) => item.id !== domaine.id);
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ jsx(IdentityBar, { identity }),
			/* @__PURE__ */ jsx(BackLink, {
				to: "/domaines",
				children: "Domaines"
			}),
			/* @__PURE__ */ jsxs("header", {
				className: `grid gap-2 rounded-xl p-5 ${style.fill}`,
				children: [/* @__PURE__ */ jsx("h1", {
					className: "text-3xl font-bold tracking-tight",
					children: domaine.fields.nom ?? ""
				}), /* @__PURE__ */ jsx("p", {
					className: "max-w-2xl opacity-90",
					children: "Déposez un justificatif pour chaque action réalisée. Il sera validé avant d'être comptabilisé."
				})]
			}),
			/* @__PURE__ */ jsx(DomaineActions, {
				domaineId: domaine.id,
				kind: identity.type,
				identityId: identity.id
			}),
			autres.length === 0 ? null : /* @__PURE__ */ jsxs("nav", {
				"aria-label": "Autres domaines",
				className: "grid gap-3 border-t pt-6",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-lg font-semibold",
					children: "Autres domaines"
				}), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-2",
					children: autres.map((item) => {
						const autreSlug = domaineSlug(item.fields.nom ?? "");
						return /* @__PURE__ */ jsx(Button, {
							variant: "outline",
							size: "lg",
							nativeButton: false,
							render: /* @__PURE__ */ jsx(Link, {
								to: "/domaines/$slug",
								params: { slug: autreSlug }
							}),
							children: item.fields.nom ?? ""
						}, item.id);
					})
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex flex-wrap gap-2",
				children: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					nativeButton: false,
					render: /* @__PURE__ */ jsx(Link, { to: "/espace" }),
					children: "Mon espace"
				})
			})
		]
	});
}
export { DomaineDetailPage as component };
