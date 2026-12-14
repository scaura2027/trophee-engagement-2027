import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { m as useFormatting, p as formatNumber } from "./dist-C4oo2NuT.js";
import { z } from "zod";
import { J as Button, Y as cn } from "./auth-HUkcmkAF.js";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-BUfMQgDo.js";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-DRxqm98c.js";
import { t as EmptyState } from "./empty-state-CFu6hZLV.js";
import { t as PageHeader } from "./page-header-C4vNY0vz.js";
import { t as SearchBox } from "./search-box-B0YK6Por.js";
import { t as domaineStyle } from "./domaine-style-DIy_-75_.js";
import { c as domaineSlug, p as Route } from "./router-CmC-uskV.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/_public/_section/classement/index.tsx?tsr-split=component
var identitySchema = z.object({
	type: z.enum(["club", "manifestation"]),
	id: z.string(),
	name: z.string()
});
function readIdentity() {
	try {
		const raw = window.localStorage.getItem("trophee-identite");
		if (raw === null) return null;
		const parsed = identitySchema.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : null;
	} catch {
		return null;
	}
}
function ClassementPage() {
	const data = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = useNavigate({ from: Route.fullPath });
	const formatting = useFormatting();
	const [identity, setIdentity] = useState(null);
	const opened = useRef(false);
	useEffect(() => {
		setIdentity(readIdentity());
	}, []);
	useEffect(() => {
		if (identity === null || opened.current) return;
		opened.current = true;
		const tab = identity.type === "club" ? "clubs" : "manifestations";
		if (tab !== search.onglet) navigate({
			search: (prev) => ({
				...prev,
				onglet: tab
			}),
			replace: true
		});
	}, [
		identity,
		navigate,
		search.onglet
	]);
	function selectTab(value) {
		if (value === "clubs" || value === "manifestations") navigate({ search: (prev) => ({
			...prev,
			onglet: value
		}) });
	}
	const rows = search.onglet === "clubs" ? data.clubs : data.manifestations;
	const podium = search.q === void 0 ? rows.filter((row) => row.position <= 3) : [];
	const kindLabel = search.onglet === "clubs" ? "club" : "manifestation";
	const isMine = (row) => identity !== null && identity.id === row.id && identity.type === (search.onglet === "clubs" ? "club" : "manifestation");
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6 py-6",
		children: [
			/* @__PURE__ */ jsxs(PageHeader, {
				title: "Classement",
				description: "Les points de chaque club et de chaque manifestation, à partir des justificatifs validés.",
				children: [/* @__PURE__ */ jsx(Button, {
					nativeButton: false,
					render: /* @__PURE__ */ jsx(Link, { to: "/selection" }),
					children: "Déposer mes justificatifs"
				}), /* @__PURE__ */ jsx(Button, {
					variant: "outline",
					nativeButton: false,
					render: /* @__PURE__ */ jsx(Link, { to: "/espace" }),
					children: "Mon espace"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ jsx(Tabs, {
					value: search.onglet,
					onValueChange: selectTab,
					children: /* @__PURE__ */ jsxs(TabsList, { children: [/* @__PURE__ */ jsx(TabsTrigger, {
						value: "clubs",
						children: "Clubs"
					}), /* @__PURE__ */ jsx(TabsTrigger, {
						value: "manifestations",
						children: "Manifestations"
					})] })
				}), /* @__PURE__ */ jsx(SearchBox, {
					value: search.q,
					placeholder: `Rechercher un ${kindLabel}`,
					onApply: (q) => void navigate({
						search: (prev) => ({
							...prev,
							q
						}),
						replace: true
					}),
					className: "sm:ml-auto"
				})]
			}),
			podium.length > 0 ? /* @__PURE__ */ jsx("ol", {
				className: "grid grid-cols-3 items-end gap-2 sm:gap-4",
				children: [
					2,
					1,
					3
				].flatMap((position) => podium.filter((row) => row.position === position).map((row) => /* @__PURE__ */ jsxs("li", {
					className: cn("rounded-lg border bg-card p-3 text-center text-card-foreground", position === 1 && "border-primary bg-primary text-primary-foreground", position === 1 ? "py-6" : "py-4"),
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-xs font-medium opacity-80",
							children: position
						}),
						/* @__PURE__ */ jsx("p", {
							className: "truncate font-semibold",
							children: row.name
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-2xl font-bold tabular-nums",
							children: formatNumber(row.total, formatting)
						})
					]
				}, row.id)))
			}) : null,
			rows.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: search.q === void 0 ? `Pas encore de ${kindLabel} classé` : "Aucun résultat",
				description: search.q === void 0 ? "Le classement apparaîtra dès qu'un justificatif sera validé." : `Aucun ${kindLabel} ne correspond à « ${search.q} ».`
			}) : /* @__PURE__ */ jsx("div", {
				className: "overflow-x-auto rounded-lg border",
				children: /* @__PURE__ */ jsxs(Table, { children: [/* @__PURE__ */ jsx(TableHeader, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
					/* @__PURE__ */ jsx(TableHead, {
						className: "w-14",
						children: "Rang"
					}),
					/* @__PURE__ */ jsx(TableHead, {
						className: "min-w-40",
						children: "Nom"
					}),
					/* @__PURE__ */ jsx(TableHead, {
						className: "text-right",
						children: "Total"
					}),
					data.domaines.map((domaine) => /* @__PURE__ */ jsxs(TableHead, {
						className: "text-right",
						children: [/* @__PURE__ */ jsx("span", {
							"aria-hidden": true,
							className: cn("mr-1.5 inline-block size-2.5 rounded-full", domaineStyle(domaineSlug(domaine.name)).dot)
						}), domaine.name]
					}, domaine.id))
				] }) }), /* @__PURE__ */ jsx(TableBody, { children: rows.map((row) => /* @__PURE__ */ jsxs(TableRow, {
					className: cn(isMine(row) && "bg-primary/10 font-semibold"),
					children: [
						/* @__PURE__ */ jsx(TableCell, {
							className: "tabular-nums",
							children: row.position
						}),
						/* @__PURE__ */ jsx(TableCell, {
							className: "whitespace-normal",
							children: row.name
						}),
						/* @__PURE__ */ jsx(TableCell, {
							className: "text-right font-semibold tabular-nums",
							children: formatNumber(row.total, formatting)
						}),
						data.domaines.map((domaine, index) => /* @__PURE__ */ jsx(TableCell, {
							className: "text-right tabular-nums",
							children: formatNumber(row.points[index] ?? 0, formatting)
						}, domaine.id))
					]
				}, row.id)) })] })
			})
		]
	});
}
export { ClassementPage as component };
