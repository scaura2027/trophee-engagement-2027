import { useEffect, useState } from "react";
import { a as ComboboxContent, c as ComboboxItem, l as ComboboxList, o as ComboboxEmpty, s as ComboboxInput, t as Combobox } from "./combobox-DpCrvLI0.js";
import { P as Label } from "./auth-HUkcmkAF.js";
import { j as Skeleton } from "./router-CmC-uskV.js";
import { v as createSsrRpc } from "./dist-C4oo2NuT.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import { jsx, jsxs } from "react/jsx-runtime";
// src/server/selection.ts
var searchSelection = createServerFn().validator(z.object({
	kind: z.enum(["club", "manifestation"]),
	term: z.string(),
	offset: z.number().nullable()
})).handler(createSsrRpc("7e8561390e7ae3328298da9784bde8f8e1824562b09e66a0da2359b0d321b696"));
// src/components/SelectionPicker.tsx
function SelectionPicker({ id, label, kind, selected, onSelect }) {
	const [term, setTerm] = useState("");
	const [options, setOptions] = useState([]);
	const [status, setStatus] = useState("loading");
	useEffect(() => {
		let cancelled = false;
		const timer = setTimeout(() => {
			setStatus("loading");
			searchSelection({ data: {
				kind,
				term,
				offset: null
			} }).then((result) => {
				if (cancelled) return;
				setOptions(result.options.map((option) => ({
					value: option.id,
					label: option.label
				})));
				setStatus("ready");
			}).catch(() => {
				if (!cancelled) setStatus("error");
			});
		}, 250);
		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [kind, term]);
	const items = selected !== null && !options.some((option) => option.value === selected.value) ? [selected, ...options] : options;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-2",
		children: [
			/* @__PURE__ */ jsx(Label, {
				htmlFor: id,
				children: label
			}),
			/* @__PURE__ */ jsxs(Combobox, {
				items,
				value: selected,
				onValueChange: (option) => onSelect(option),
				inputValue: term,
				onInputValueChange: (value) => {
					if (selected === null || value !== selected.label) setTerm(value);
				},
				itemToStringLabel: (option) => option.label,
				isItemEqualToValue: (a, b) => a.value === b.value,
				filter: null,
				children: [/* @__PURE__ */ jsx(ComboboxInput, {
					id,
					placeholder: "Tapez pour rechercher",
					className: "w-full",
					showClear: true
				}), /* @__PURE__ */ jsxs(ComboboxContent, { children: [/* @__PURE__ */ jsx(ComboboxEmpty, { children: "Aucun résultat" }), /* @__PURE__ */ jsx(ComboboxList, { children: (option) => /* @__PURE__ */ jsx(ComboboxItem, {
					value: option,
					children: option.label
				}, option.value) })] })]
			}),
			status === "loading" && options.length === 0 ? /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-3/4" }), /* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-1/2" })]
			}) : null,
			status === "error" ? /* @__PURE__ */ jsx("p", {
				className: "text-sm text-destructive",
				children: "La recherche n'a pas abouti. Réessayez dans un instant."
			}) : null
		]
	});
}
export { SelectionPicker as t };
