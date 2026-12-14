import { c as domaineSlug, f as DomainesSkeleton, s as Route } from "./router-CmC-uskV.js";
import { Link } from "@tanstack/react-router";
import { n as useTropheeIdentity, t as IdentityBar } from "./domaines-identity-BAq80xqu.js";
import { t as domaineStyle } from "./domaine-style-DIy_-75_.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/_public/_section/domaines/index.tsx?tsr-split=component
function DomainesPage() {
	const domaines = Route.useLoaderData();
	const identity = useTropheeIdentity();
	if (identity === void 0) return /* @__PURE__ */ jsx(DomainesSkeleton, {});
	if (identity === null) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ jsx(IdentityBar, { identity }),
			/* @__PURE__ */ jsxs("header", {
				className: "grid gap-2",
				children: [/* @__PURE__ */ jsx("h1", {
					className: "text-3xl font-bold tracking-tight",
					children: "Choisissez un domaine"
				}), /* @__PURE__ */ jsx("p", {
					className: "max-w-2xl text-muted-foreground",
					children: "Chaque domaine regroupe des actions qui rapportent des points à votre club ou à votre manifestation."
				})]
			}),
			domaines.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "text-sm text-muted-foreground",
				children: "Aucun domaine pour le moment."
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: domaines.map((domaine) => /* @__PURE__ */ jsx(DomaineTile, { nom: domaine.fields.nom ?? "" }, domaine.id))
			})
		]
	});
}
function DomaineTile({ nom }) {
	const slug = domaineSlug(nom);
	const tile = domaineStyle(slug);
	const Icon = tile.icon;
	return /* @__PURE__ */ jsxs(Link, {
		to: "/domaines/$slug",
		params: { slug },
		className: `flex min-h-40 flex-col justify-between gap-6 rounded-xl p-6 ${tile.fill}`,
		children: [/* @__PURE__ */ jsx(Icon, {
			className: "size-12",
			"aria-hidden": true
		}), /* @__PURE__ */ jsx("span", {
			className: "text-2xl font-bold",
			children: nom
		})]
	});
}
export { DomainesPage as component };
