import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { t as SelectionPicker } from "./SelectionPicker-C7Fmbd-6.js";
import { F as Separator, J as Button } from "./auth-HUkcmkAF.js";
import { j as Skeleton } from "./router-CmC-uskV.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/_public/_section/selection/index.tsx?tsr-split=component
var IDENTITY_KEY = "trophee-identite";
function parseIdentity(raw) {
	if (raw === null) return null;
	try {
		const value = JSON.parse(raw);
		if (typeof value !== "object" || value === null) return null;
		if (!("type" in value && "id" in value && "name" in value)) return null;
		const { type, id, name } = value;
		if (type !== "club" && type !== "manifestation") return null;
		if (typeof id !== "string" || typeof name !== "string") return null;
		return {
			type,
			id,
			name
		};
	} catch {
		return null;
	}
}
function SelectionPage() {
	const navigate = useNavigate();
	const [ready, setReady] = useState(false);
	const [stored, setStored] = useState(null);
	const [club, setClub] = useState(null);
	const [manifestation, setManifestation] = useState(null);
	const [error, setError] = useState(null);
	useEffect(() => {
		setStored(parseIdentity(window.localStorage.getItem(IDENTITY_KEY)));
		setReady(true);
	}, []);
	function pickClub(option) {
		setClub(option);
		if (option !== null) setManifestation(null);
		setError(null);
	}
	function pickManifestation(option) {
		setManifestation(option);
		if (option !== null) setClub(null);
		setError(null);
	}
	function submit() {
		const identity = club ? {
			type: "club",
			id: club.value,
			name: club.label
		} : manifestation ? {
			type: "manifestation",
			id: manifestation.value,
			name: manifestation.label
		} : null;
		if (identity === null) {
			setError("Choisissez votre club ou votre manifestation avant de valider.");
			return;
		}
		window.localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
		navigate({ to: "/domaines" });
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-8 py-8",
		children: [/* @__PURE__ */ jsxs("header", {
			className: "flex flex-col gap-2",
			children: [/* @__PURE__ */ jsx("h1", {
				className: "text-3xl font-bold text-primary sm:text-4xl",
				children: "Trophée Engagement"
			}), /* @__PURE__ */ jsx("p", {
				className: "max-w-2xl text-muted-foreground",
				children: "Choisissez votre club ou votre manifestation pour déposer vos actions."
			})]
		}), !ready ? /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col gap-4",
			children: [/* @__PURE__ */ jsx(Skeleton, { className: "h-12 w-full" }), /* @__PURE__ */ jsx(Skeleton, { className: "h-12 w-full" })]
		}) : stored !== null ? /* @__PURE__ */ jsxs("section", {
			className: "flex flex-col gap-4 rounded-xl border bg-card p-6 text-card-foreground",
			children: [/* @__PURE__ */ jsxs("p", {
				className: "text-lg",
				children: [
					"Vous déposez pour :",
					" ",
					/* @__PURE__ */ jsx("strong", {
						className: "text-primary",
						children: stored.name
					})
				]
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-3 sm:flex-row",
				children: [/* @__PURE__ */ jsx(Button, {
					size: "lg",
					render: /* @__PURE__ */ jsx(Link, { to: "/domaines" }),
					nativeButton: false,
					children: "Continuer"
				}), /* @__PURE__ */ jsx(Button, {
					size: "lg",
					variant: "outline",
					onClick: () => setStored(null),
					children: "Changer"
				})]
			})]
		}) : /* @__PURE__ */ jsxs("section", {
			className: "flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground",
			children: [
				/* @__PURE__ */ jsx(SelectionPicker, {
					id: "selection-club",
					label: "Sélectionnez votre club",
					kind: "club",
					selected: club,
					onSelect: pickClub
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3 text-sm text-muted-foreground",
					children: [
						/* @__PURE__ */ jsx(Separator, { className: "flex-1" }),
						/* @__PURE__ */ jsx("span", { children: "ou" }),
						/* @__PURE__ */ jsx(Separator, { className: "flex-1" })
					]
				}),
				/* @__PURE__ */ jsx(SelectionPicker, {
					id: "selection-manifestation",
					label: "Ou sélectionnez votre manifestation",
					kind: "manifestation",
					selected: manifestation,
					onSelect: pickManifestation
				}),
				error !== null ? /* @__PURE__ */ jsx("p", {
					role: "alert",
					className: "text-sm text-destructive",
					children: error
				}) : null,
				/* @__PURE__ */ jsx(Button, {
					size: "lg",
					className: "w-full",
					onClick: submit,
					children: "Valider"
				})
			]
		})]
	});
}
export { SelectionPage as component };
