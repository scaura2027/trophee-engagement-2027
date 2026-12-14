import { Fragment, useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { Link, createLink, useRouter } from "@tanstack/react-router";
import { A as FieldError, D as Input, E as Textarea, H as Card, J as Button, M as FieldLabel, O as Field, S as InputGroupAddon, T as InputGroupText, Y as cn, Z as useServerFn, b as Spinner, j as FieldGroup, w as InputGroupInput, x as InputGroup } from "./auth-HUkcmkAF.js";
import { m as useFormatting, p as formatNumber, v as createSsrRpc } from "./dist-C4oo2NuT.js";
import { r as createServerFn } from "../server.js";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { toast } from "sonner";
import { C as AlertDialogDescription, D as AlertDialogTrigger, E as AlertDialogTitle, S as AlertDialogContent, T as AlertDialogHeader, _ as DialogTitle, a as PaginationItem, b as AlertDialogAction, c as PaginationPrevious, d as FilterBar, f as ChoiceDot, g as DialogHeader, i as PaginationEllipsis, l as StatusBadge, m as DialogContent, n as Pagination, o as PaginationLink, p as Dialog, r as PaginationContent, s as PaginationNext, t as useOverrides, u as FilterMenu, v as ConfirmDialog, w as AlertDialogFooter, x as AlertDialogCancel, y as AlertDialog } from "./use-overrides-cGQy6krp.js";
import { t as EmptyState } from "./empty-state-CFu6hZLV.js";
import { C as FIELDS, S as Route, T as toRow, j as Skeleton, w as loadRecord$1 } from "./router-CmC-uskV.js";
import { Checkbox as Checkbox$1 } from "@base-ui/react/checkbox";
import { CheckIcon, ChevronDown, ChevronUp, MoreHorizontal, Plus } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Combobox } from "@base-ui/react";
import { a as ComboboxContent, c as ComboboxItem, d as useComboboxAnchor, i as ComboboxChipsInput, l as ComboboxList, n as ComboboxChip, o as ComboboxEmpty, r as ComboboxChips, s as ComboboxInput, t as Combobox$1, u as ComboboxValue } from "./combobox-DpCrvLI0.js";
import { n as idsOf, o as paramOf, s as fieldText } from "./field-values-BCTGFxbL.js";
import { a as DropdownMenuTrigger, n as DropdownMenuContent, r as DropdownMenuItem, t as DropdownMenu } from "./dropdown-menu-9z3hmu22.js";
import { t as SearchBox } from "./search-box-B0YK6Por.js";
import { t as PageHeader } from "./page-header-C4vNY0vz.js";
import { r as usePageReload } from "./navigation-progress-zpFgp4am.js";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-BUfMQgDo.js";
// src/components/ui/checkbox.tsx
function Checkbox({ className, ...props }) {
	return /* @__PURE__ */ jsx(Checkbox$1.Root, {
		"data-slot": "checkbox",
		className: cn("peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary", className),
		...props,
		children: /* @__PURE__ */ jsx(Checkbox$1.Indicator, {
			"data-slot": "checkbox-indicator",
			className: "grid place-content-center text-current transition-none [&>svg]:size-3.5",
			children: /* @__PURE__ */ jsx(CheckIcon, {})
		})
	});
}
// src/components/fields/LinkedRecordPicker.tsx
var NONE = "__none";
/**
* Rows of another table, loaded a page at a time as the list scrolls. With `searchable`, typing asks the
* server to filter on the row's label. Without it the label cannot be searched (a number, a date), so
* the list only pages.
*
* The value is always an array. A single link is a 0- or 1-element array, which the form maps.
*
* A page shapes it without a copy of its own. An option can carry more than `id` and `label`, such as a
* city or a status: `load` returns those fields and `renderOption` draws a row from them. `header` and
* `footer` sit above and below the options, and `labels` change the fixed texts.
*
* The field is an input, which the theme styles. A page that needs another button, such as a pill with
* an avatar, passes `trigger`. The search then moves into the list.
*/
function LinkedRecordPicker({ id, multiple, value, onChange, onBlur, load, searchable, renderOption, renderValue, renderSelection, renderLoading, trigger, header, footer, noneLabel, placeholder = "Choose…", labels, disabled, onOpen, className, "aria-invalid": invalid }) {
	const texts = {
		search: labels?.search ?? "Search",
		empty: labels?.empty ?? "No matches",
		error: labels?.error ?? "Could not load options",
		loading: labels?.loading ?? "Loading…",
		untitled: labels?.untitled ?? "Untitled"
	};
	const anchor = useComboboxAnchor();
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState(null);
	const [options, setOptions] = useState([]);
	const [nextOffset, setNextOffset] = useState(0);
	const [loading, setLoading] = useState(false);
	const [loadError, setLoadError] = useState(false);
	const [answered, setAnswered] = useState(null);
	const latest = useRef("");
	const loadFirst = useEffectEvent((term) => load(term, 0));
	useEffect(() => {
		if (!open) return;
		const term = searchable ? (search ?? "").trim() : "";
		latest.current = term;
		const timer = setTimeout(() => {
			setLoading(true);
			setLoadError(false);
			loadFirst(term).then((page) => {
				if (latest.current !== term) return;
				setOptions(page.options);
				setNextOffset(page.nextOffset);
				setAnswered(term);
			}).catch(() => {
				if (latest.current !== term) return;
				setOptions([]);
				setNextOffset(null);
				setLoadError(true);
				setAnswered(term);
			}).finally(() => setLoading(false));
		}, 300);
		return () => clearTimeout(timer);
	}, [
		open,
		search,
		searchable
	]);
	function loadMore() {
		if (nextOffset === null || nextOffset === 0 || loading) return;
		const term = latest.current;
		setLoading(true);
		load(term, nextOffset).then((page) => {
			if (latest.current !== term) return;
			setOptions((current) => [...current, ...page.options.filter((option) => !current.some((c) => c.id === option.id))]);
			setNextOffset(page.nextOffset);
		}).catch(() => {
			if (latest.current !== term) return;
			setNextOffset(null);
			setLoadError(true);
		}).finally(() => setLoading(false));
	}
	const busy = loading || open && answered !== (searchable ? (search ?? "").trim() : "");
	const inputText = search ?? (multiple || trigger !== void 0 ? "" : value[0]?.label ?? "");
	const plain = (option) => option.label || texts.untitled;
	const name = (option) => option.label ? option.label : /* @__PURE__ */ jsx("span", {
		className: "text-muted-foreground",
		children: plain(option)
	});
	const shown = (option) => renderValue ? renderValue(option) : plain(option);
	const none = noneLabel !== void 0 && trigger !== void 0 && !multiple ? {
		id: NONE,
		label: noneLabel
	} : null;
	const items = none !== null && !search?.trim() ? [none, ...options] : options;
	const isRecord = (option) => option.id !== NONE;
	const shared = {
		items,
		open,
		onOpenChange: (next) => {
			setOpen(next);
			setSearch(null);
			if (!next) onBlur?.();
		},
		disabled,
		filter: null,
		itemToStringLabel: (option) => option.label,
		isItemEqualToValue: (a, b) => a.id === b.id,
		inputValue: searchable ? inputText : void 0,
		onInputValueChange: searchable ? (next, details) => {
			if (details.reason === "input-change" || details.reason === "input-paste") setSearch(next);
		} : void 0
	};
	const loadingRows = (count) => renderLoading ? /* @__PURE__ */ jsxs("div", {
		className: "flex w-full flex-col",
		children: [/* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: texts.loading
		}), Array.from({ length: count }, (_, row) => /* @__PURE__ */ jsx("div", {
			className: "py-1 pr-8 pl-1.5 text-left",
			children: renderLoading()
		}, row))]
	}) : /* @__PURE__ */ jsxs("span", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ jsx(Spinner, {}), texts.loading]
	});
	const list = /* @__PURE__ */ jsxs(ComboboxContent, {
		anchor: multiple && trigger === void 0 ? anchor : void 0,
		className: trigger === void 0 ? "flex flex-col" : "flex min-w-56 flex-col",
		children: [
			trigger !== void 0 && searchable ? /* @__PURE__ */ jsx(ComboboxInput, {
				showTrigger: false,
				placeholder: texts.search
			}) : null,
			header ? /* @__PURE__ */ jsx("div", {
				className: "shrink-0 px-1.5 pt-2 pb-1",
				children: header
			}) : null,
			/* @__PURE__ */ jsx(ComboboxEmpty, { children: busy ? loadingRows(3) : loadError ? texts.error : texts.empty }),
			/* @__PURE__ */ jsx(ComboboxList, {
				onScroll: (event) => {
					const el = event.currentTarget;
					if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) loadMore();
				},
				children: (option) => /* @__PURE__ */ jsx(ComboboxItem, {
					value: option,
					children: !isRecord(option) ? /* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: option.label
					}) : renderOption ? renderOption(option) : name(option)
				}, option.id)
			}),
			busy && items.length > 0 ? renderLoading ? /* @__PURE__ */ jsx("div", {
				className: "px-1",
				children: loadingRows(1)
			}) : /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2 px-2 py-1.5 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ jsx(Spinner, { className: "size-3.5" }), texts.loading]
			}) : null,
			loadError && items.length > 0 ? /* @__PURE__ */ jsx("p", {
				className: "px-2 py-1 text-xs text-destructive",
				children: texts.error
			}) : null,
			footer ? /* @__PURE__ */ jsx("div", {
				className: "shrink-0 border-t p-1.5",
				children: footer
			}) : null
		]
	});
	const chips = (chosen) => {
		if (chosen.length === 0) return null;
		if (renderSelection) return renderSelection(chosen);
		return chosen.map((option) => /* @__PURE__ */ jsx(ComboboxChip, {
			className: "max-w-full",
			children: onOpen ? /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": `Open ${plain(option)}`,
				className: "pointer-events-auto truncate underline-offset-4 hover:underline",
				onClick: () => onOpen(option.id),
				children: shown(option)
			}) : /* @__PURE__ */ jsx("span", {
				className: "truncate",
				children: shown(option)
			})
		}, option.id));
	};
	const first = value[0];
	const triggerContent = () => {
		if (first === void 0) return /* @__PURE__ */ jsx("span", {
			className: "truncate text-muted-foreground",
			children: none?.label ?? placeholder
		});
		if (!multiple) return renderValue ? renderValue(first) : /* @__PURE__ */ jsx("span", {
			className: "truncate",
			children: name(first)
		});
		if (renderSelection) return renderSelection(value);
		return /* @__PURE__ */ jsx("span", {
			className: "truncate",
			children: value.map((option, index) => /* @__PURE__ */ jsxs(Fragment, { children: [index > 0 ? ", " : null, shown(option)] }, option.id))
		});
	};
	const field = trigger !== void 0 ? /* @__PURE__ */ jsx("div", {
		"data-kit": "linked-record-picker",
		className,
		children: /* @__PURE__ */ jsxs(Combobox.Trigger, {
			id,
			"aria-invalid": invalid,
			render: trigger,
			children: [/* @__PURE__ */ jsx("span", {
				className: "flex min-w-0 grow",
				children: triggerContent()
			}), /* @__PURE__ */ jsx(ChevronDown, { className: "text-muted-foreground" })]
		})
	}) : multiple ? /* @__PURE__ */ jsx("div", {
		"data-kit": "linked-record-picker",
		className,
		children: /* @__PURE__ */ jsx(ComboboxChips, {
			ref: anchor,
			"aria-invalid": invalid,
			children: /* @__PURE__ */ jsx(ComboboxValue, { children: (chosen) => /* @__PURE__ */ jsxs(Fragment, { children: [chips(chosen), /* @__PURE__ */ jsx(ComboboxChipsInput, {
				id,
				disabled,
				readOnly: !searchable,
				placeholder: chosen.length === 0 ? placeholder : void 0
			})] }) })
		})
	}) : /* @__PURE__ */ jsx("div", {
		"data-kit": "linked-record-picker",
		className,
		children: /* @__PURE__ */ jsx(ComboboxInput, {
			id,
			disabled,
			"aria-invalid": invalid,
			readOnly: !searchable,
			placeholder,
			showClear: true
		})
	});
	if (multiple) return /* @__PURE__ */ jsxs(Combobox$1, {
		multiple: true,
		...shared,
		value,
		onValueChange: (next) => {
			if (next.length > value.length) setSearch(null);
			onChange(next);
		},
		children: [field, list]
	});
	return /* @__PURE__ */ jsxs(Combobox$1, {
		...shared,
		value: first ?? none,
		onValueChange: (next) => {
			setSearch(null);
			const picked = next === null || !isRecord(next) || trigger !== void 0 && next.id === first?.id ? [] : [next];
			if (picked[0]?.id !== first?.id) onChange(picked);
		},
		children: [field, list]
	});
}
// src/components/fields/NumberInput.tsx
/**
* A number with an optional symbol before or after it. `scale` is for display only: a PERCENT stores
* 0.25 and shows 25, so the input multiplies on the way in and divides on the way out.
*
* The text is held locally while typing, so "1." or "-" can be typed without snapping back.
* Only digits, one decimal point or comma, and a leading minus get in. Anything else is refused.
*/
function NumberInput({ id, value, onChange, onBlur, precision, prefix, suffix, scale = 1, min, max, disabled, placeholder, className, "aria-invalid": invalid }) {
	const shown = value === null ? "" : String(round(value * scale, precision));
	const [text, setText] = useState(shown);
	const [last, setLast] = useState(value);
	if (value !== last) {
		setLast(value);
		setText(shown);
	}
	return /* @__PURE__ */ jsxs(InputGroup, {
		"data-kit": "number-input",
		className,
		children: [
			prefix === void 0 ? null : /* @__PURE__ */ jsx(InputGroupAddon, { children: /* @__PURE__ */ jsx(InputGroupText, { children: prefix }) }),
			/* @__PURE__ */ jsx(InputGroupInput, {
				id,
				inputMode: "decimal",
				value: text,
				disabled,
				placeholder,
				"aria-invalid": invalid,
				min: min === void 0 ? void 0 : min * scale,
				max: max === void 0 ? void 0 : max * scale,
				onChange: (event) => {
					if (!NUMERIC.test(event.target.value)) return;
					setText(event.target.value);
					const parsed = Number(event.target.value.replace(",", "."));
					const next = event.target.value.trim() === "" || Number.isNaN(parsed) ? null : round(parsed / scale, precisionOf(precision, scale));
					setLast(next);
					onChange(next);
				},
				onBlur: () => {
					setText(shown);
					onBlur?.();
				}
			}),
			suffix === void 0 ? null : /* @__PURE__ */ jsx(InputGroupAddon, {
				align: "inline-end",
				children: /* @__PURE__ */ jsx(InputGroupText, { children: suffix })
			})
		]
	});
}
var NUMERIC = /^-?\d*[.,]?\d*$/;
/** Stored precision: a percent shown with 0 decimals is stored with 2. */
function precisionOf(precision, scale) {
	return precision === void 0 ? void 0 : precision + Math.round(Math.log10(scale));
}
function round(value, precision) {
	return precision === void 0 ? value : Number(value.toFixed(precision));
}
// src/components/fields/SelectInput.tsx
/**
* One of a fixed set of choices, picked from the same searchable menu a linked record uses. Typing
* filters the choices by label. The value is the chosen id, or '' when none is chosen. Each choice
* shows its colour, and the chosen one shows it at the start of the field.
*/
function SelectInput({ id, value, onChange, onBlur, options, clearable = true, placeholder = "Choose…", disabled, className, "aria-invalid": invalid }) {
	const chosen = options.find((option) => option.id === value) ?? null;
	const anchor = useComboboxAnchor();
	return /* @__PURE__ */ jsxs(Combobox$1, {
		items: [...options],
		value: chosen,
		disabled,
		itemToStringLabel: (option) => option.label,
		isItemEqualToValue: (a, b) => a.id === b.id,
		onValueChange: (next) => onChange(next?.id ?? ""),
		children: [/* @__PURE__ */ jsx("div", {
			"data-kit": "select-input",
			ref: anchor,
			className,
			children: /* @__PURE__ */ jsx(ComboboxInput, {
				id,
				disabled,
				"aria-invalid": invalid,
				placeholder,
				showClear: clearable && value !== "",
				onBlur,
				children: chosen === null ? null : /* @__PURE__ */ jsx(InputGroupAddon, {
					align: "inline-start",
					children: /* @__PURE__ */ jsx(ChoiceDot, { color: chosen.color })
				})
			})
		}), /* @__PURE__ */ jsxs(ComboboxContent, {
			anchor,
			children: [/* @__PURE__ */ jsx(ComboboxEmpty, { children: "No matches" }), /* @__PURE__ */ jsx(ComboboxList, { children: (option) => /* @__PURE__ */ jsxs(ComboboxItem, {
				value: option,
				children: [/* @__PURE__ */ jsx(ChoiceDot, { color: option.color }), option.label]
			}, option.id) })]
		})]
	});
}
// src/components/ActionsForm.tsx
/**
* Create or edit one action, every field the table has in one form.
*
* Edit loads the record each time it opens. A save writes only the fields that changed. Without
* `onSaved` it reloads the page's data; with it, the host decides, so a list can swap one row
* instead of dropping the pages it has loaded. Edit shows Delete only when the host passes
* `onDeleted`, since the host decides where to go once the record is gone.
*/
var LINK_VALUE = z.object({
	id: z.string().min(1),
	label: z.string()
});
/**
* A choice id as a SELECT write takes it, once it is one of `choices`, the field's own now. Softr adds a
* choice for an id it does not know, so a stale or forged id is refused rather than written.
*/
/** Each select's choices as the field holds them now, filled when a form opens: its controls and the text naming an answer read them here. */
var CHOICES = {};
var formSchema = z.object({
	nomDeLAction: z.string().trim().min(1, "Indiquez le nom de l’action"),
	domaine: z.array(LINK_VALUE).min(1, "Choisissez un domaine").max(1),
	points: z.number().nullable(),
	cible: z.string().min(1, "Choisissez la cible"),
	ordreDAffichage: z.number().nullable(),
	unite: z.string(),
	quantiteDemandee: z.boolean(),
	detail: z.string()
});
/** The keys an edit may write. A read-only field is never among them. */
var UPDATE_KEYS = [
	"nomDeLAction",
	"domaine",
	"points",
	"cible",
	"ordreDAffichage",
	"unite",
	"quantiteDemandee",
	"detail"
];
var EMPTY_VALUES = {
	nomDeLAction: "",
	domaine: [],
	points: null,
	cible: "",
	ordreDAffichage: null,
	unite: "",
	quantiteDemandee: false,
	detail: ""
};
/** Exported for a route that loads the record itself, so the form starts with it. */
var loadRecord = createServerFn().validator(z.object({ recordId: z.string().min(1) })).handler(createSsrRpc("1b01cc840587ebe13f4a47f7fed683942906ccab1c5742b15a40c4eda6867905"));
/** An empty field is left out, so the server applies its default. */
var createRecord = createServerFn({ method: "POST" }).validator(formSchema).handler(createSsrRpc("69a55431ba4cd5608ee5eb54a52cc1c13ccc477315708351298634b8d476b0aa"));
/** Only the fields that changed. A cleared one writes null. */
var updateRecord = createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string().min(1),
	values: formSchema,
	dirty: z.array(z.enum(UPDATE_KEYS))
})).handler(createSsrRpc("9e069769277c5f6de932c5dcd0f672e8f8361497bd0a9b07e8663918fcc3498e"));
/** Exported for a list's row menu, whose Delete is this same write. */
var deleteRecord = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string().min(1) })).handler(createSsrRpc("bd5bd88c79b24f77b83c5f4f5662c486d89dcef41cedd29ae86ce17386cf00b3"));
var domaineSearch = createServerFn().validator(z.object({
	query: z.string(),
	offset: z.number().int().min(0)
})).handler(createSsrRpc("891085ba1bfee16859b4bc3a4880b719cfe8652eaaec67bc027c519c19ce28dd"));
/** Each select's choices as the field holds them now. */
var loadChoices = createServerFn().handler(createSsrRpc("d3df73e0db70ac0861ec78978cfac09e416915e808cd9ce405b21c56709e450a"));
function toValues(record) {
	return {
		nomDeLAction: record.fields.nomDeLAction ?? "",
		domaine: record.fields.domaine === null ? [] : [{
			id: record.fields.domaine.id,
			label: fieldText(record.fields.domaine.label)
		}],
		points: record.fields.points ?? null,
		cible: record.fields.cible?.id ?? "",
		ordreDAffichage: record.fields.ordreDAffichage ?? null,
		unite: record.fields.unite ?? "",
		quantiteDemandee: record.fields.quantiteDemandee,
		detail: record.fields.detail ?? ""
	};
}
function ActionsForm(props) {
	const router = useRouter();
	const load = useServerFn(loadRecord);
	const [state, setState] = useState(props.mode === "create" ? {
		status: "ready",
		record: null
	} : props.loaded === void 0 ? { status: "loading" } : {
		status: "ready",
		record: props.loaded
	});
	const [attempt, setAttempt] = useState(0);
	useEffect(() => {
		if (props.mode !== "edit" || props.loaded !== void 0) return;
		if (props.recordId === void 0) throw new Error("ActionsForm: edit mode needs a recordId or a loaded record");
		let live = true;
		setState({ status: "loading" });
		load({ data: { recordId: props.recordId } }).then((record) => {
			if (live) setState(record === null ? { status: "missing" } : {
				status: "ready",
				record
			});
		}).catch(() => {
			if (live) setState({ status: "failed" });
		});
		return () => {
			live = false;
		};
	}, [
		props.mode,
		props.recordId,
		props.loaded,
		load,
		attempt
	]);
	if (state.status === "loading") return /* @__PURE__ */ jsx(FormSkeleton, {});
	if (state.status === "failed") return /* @__PURE__ */ jsx(EmptyState, {
		title: "Impossible de charger cette action",
		description: "Réessayez dans un instant.",
		children: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			onClick: () => setAttempt((count) => count + 1),
			children: "Réessayer"
		})
	});
	if (state.status === "missing") return /* @__PURE__ */ jsx(EmptyState, {
		title: "Cette action est introuvable",
		description: "Elle a peut-être été supprimée.",
		children: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			onClick: props.onCancel ?? (() => router.history.canGoBack() ? router.history.back() : void router.navigate({ to: "/" })),
			children: "Fermer"
		})
	});
	return /* @__PURE__ */ jsx(FormBody, {
		...props,
		record: state.record
	});
}
/** One row per field, while an edit loads its record. */
function FormSkeleton() {
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		"aria-busy": true,
		children: [
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-14 w-full" })
		]
	});
}
function FormBody({ mode, labels = {}, defaults, onSaved, onDeleted, onCancel, onDirtyChange, reloadWhenSaved, focusField, record }) {
	const router = useRouter();
	const create = useServerFn(createRecord);
	const update = useServerFn(updateRecord);
	const remove = useServerFn(deleteRecord);
	const [deleting, setDeleting] = useState(false);
	const domaineSearchFn = useServerFn(domaineSearch);
	const domaineLoad = useCallback((query, offset) => domaineSearchFn({ data: {
		query,
		offset
	} }), [domaineSearchFn]);
	const loadChoicesFn = useServerFn(loadChoices);
	const [ready, setReady] = useState(false);
	const [errorMsg, setErrorMsg] = useState("");
	const initial = record === null ? {
		...EMPTY_VALUES,
		...defaults
	} : {
		...toValues(record),
		...defaults
	};
	const form = useForm({
		defaultValues: initial,
		validators: {
			onSubmit: formSchema,
			onBlur: formSchema
		},
		onSubmit: async ({ value, formApi }) => {
			setErrorMsg("");
			if (record === null && value.nomDeLAction.trim() === "" && value.domaine[0] === void 0 && value.points === null && value.cible === "" && value.ordreDAffichage === null && value.unite.trim() === "" && !value.quantiteDemandee && value.detail.trim() === "") {
				setErrorMsg("Renseignez au moins un champ");
				return;
			}
			try {
				let saved;
				if (record === null) saved = await create({ data: value });
				else {
					const dirty = UPDATE_KEYS.filter((key) => formApi.getFieldMeta(key)?.isDirty === true || defaults !== void 0 && key in defaults);
					saved = dirty.length === 0 ? record : await update({ data: {
						recordId: record.id,
						values: value,
						dirty
					} });
				}
				toast(record === null ? "Action ajoutée" : "Modifications enregistrées");
				if (onSaved === void 0 || reloadWhenSaved === true) await router.invalidate();
				if (onSaved !== void 0) await onSaved(saved);
			} catch (err) {
				console.error(err);
				const message = err instanceof Error ? err.message : "";
				setErrorMsg(message === "" || message.startsWith("datasource ") ? `Impossible d’enregistrer cette action. Réessayez.` : message);
			}
		}
	});
	useEffect(() => {
		loadChoicesFn().then((next) => {
			Object.assign(CHOICES, next);
		}).catch(() => toast.error("Impossible de charger les choix")).finally(() => setReady(true));
	}, [loadChoicesFn]);
	if (!ready) return /* @__PURE__ */ jsx(FormSkeleton, {});
	async function confirmDelete(recordId) {
		if (onDeleted === void 0) throw new Error("confirmDelete needs onDeleted");
		setDeleting(true);
		try {
			await remove({ data: { recordId } });
		} catch {
			setDeleting(false);
			toast.error("Impossible de supprimer cette action");
			return;
		}
		try {
			await onDeleted();
			toast("Action supprimée");
		} catch {
			setDeleting(false);
			toast.error("Action supprimée, mais la page n’a pas pu se fermer");
		}
	}
	const pendingText = mode === "create" ? labels.pending ?? "Ajout…" : "Enregistrement…";
	const submitText = mode === "create" ? labels.submit ?? "Ajouter l’action" : "Enregistrer";
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: (event) => {
			event.preventDefault();
			form.handleSubmit();
		},
		children: [
			/* @__PURE__ */ jsx(form.Subscribe, {
				selector: (formState) => formState.isDirty,
				children: (dirty) => /* @__PURE__ */ jsx(DirtyReporter, {
					dirty,
					onDirtyChange
				})
			}),
			focusField === void 0 ? null : /* @__PURE__ */ jsx(FocusOnShow, { field: focusField }),
			/* @__PURE__ */ jsx(form.Subscribe, {
				selector: (formState) => formState.isSubmitting,
				children: (submitting) => /* @__PURE__ */ jsxs("fieldset", {
					disabled: submitting,
					className: "space-y-6",
					children: [
						/* @__PURE__ */ jsxs(FieldGroup, { children: [
							/* @__PURE__ */ jsx(form.Field, {
								name: "nomDeLAction",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [
											/* @__PURE__ */ jsxs(FieldLabel, {
												htmlFor: "form-nomDeLAction",
												children: [
													"Nom de l'action",
													" ",
													/* @__PURE__ */ jsx("span", {
														"aria-hidden": "true",
														className: "text-destructive",
														children: "*"
													}),
													/* @__PURE__ */ jsx("span", {
														className: "sr-only",
														children: "(obligatoire)"
													})
												]
											}),
											/* @__PURE__ */ jsx(Input, {
												type: "text",
												id: "form-nomDeLAction",
												value: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												onChange: (event) => field.handleChange(event.target.value)
											}),
											invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null
										]
									});
								}
							}),
							/* @__PURE__ */ jsx(form.Field, {
								name: "domaine",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [
											/* @__PURE__ */ jsxs(FieldLabel, {
												htmlFor: "form-domaine",
												children: [
													"Domaine",
													" ",
													/* @__PURE__ */ jsx("span", {
														"aria-hidden": "true",
														className: "text-destructive",
														children: "*"
													}),
													/* @__PURE__ */ jsx("span", {
														className: "sr-only",
														children: "(obligatoire)"
													})
												]
											}),
											/* @__PURE__ */ jsx(LinkedRecordPicker, {
												id: "form-domaine",
												value: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												multiple: false,
												searchable: true,
												load: domaineLoad,
												onChange: (next) => field.handleChange(next)
											}),
											invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null
										]
									});
								}
							}),
							/* @__PURE__ */ jsx(form.Field, {
								name: "points",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [
											/* @__PURE__ */ jsxs(FieldLabel, {
												htmlFor: "form-points",
												children: [
													"Points",
													" ",
													/* @__PURE__ */ jsx("span", {
														"aria-hidden": "true",
														className: "text-destructive",
														children: "*"
													}),
													/* @__PURE__ */ jsx("span", {
														className: "sr-only",
														children: "(obligatoire)"
													})
												]
											}),
											/* @__PURE__ */ jsx(NumberInput, {
												id: "form-points",
												value: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												precision: 0,
												onChange: (next) => field.handleChange(next)
											}),
											invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null
										]
									});
								}
							}),
							/* @__PURE__ */ jsx(form.Field, {
								name: "cible",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [
											/* @__PURE__ */ jsxs(FieldLabel, {
												htmlFor: "form-cible",
												children: [
													"Cible",
													" ",
													/* @__PURE__ */ jsx("span", {
														"aria-hidden": "true",
														className: "text-destructive",
														children: "*"
													}),
													/* @__PURE__ */ jsx("span", {
														className: "sr-only",
														children: "(obligatoire)"
													})
												]
											}),
											/* @__PURE__ */ jsx(SelectInput, {
												id: "form-cible",
												value: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												options: CHOICES.cible ?? [],
												clearable: true,
												onChange: (next) => field.handleChange(next)
											}),
											invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null
										]
									});
								}
							}),
							/* @__PURE__ */ jsx(form.Field, {
								name: "ordreDAffichage",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [
											/* @__PURE__ */ jsx(FieldLabel, {
												htmlFor: "form-ordreDAffichage",
												children: "Ordre d'affichage"
											}),
											/* @__PURE__ */ jsx(NumberInput, {
												id: "form-ordreDAffichage",
												value: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												precision: 0,
												onChange: (next) => field.handleChange(next)
											}),
											invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null
										]
									});
								}
							}),
							/* @__PURE__ */ jsx(form.Field, {
								name: "unite",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [
											/* @__PURE__ */ jsx(FieldLabel, {
												htmlFor: "form-unite",
												children: "Unité"
											}),
											/* @__PURE__ */ jsx(Input, {
												type: "text",
												id: "form-unite",
												value: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												onChange: (event) => field.handleChange(event.target.value)
											}),
											invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null
										]
									});
								}
							}),
							/* @__PURE__ */ jsx(form.Field, {
								name: "quantiteDemandee",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [/* @__PURE__ */ jsxs("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ jsx(Checkbox, {
												id: "form-quantiteDemandee",
												checked: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												onCheckedChange: (checked) => field.handleChange(checked === true)
											}), /* @__PURE__ */ jsx(FieldLabel, {
												htmlFor: "form-quantiteDemandee",
												children: "Quantité demandée"
											})]
										}), invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null]
									});
								}
							}),
							/* @__PURE__ */ jsx(form.Field, {
								name: "detail",
								children: (field) => {
									const invalid = field.state.meta.isTouched && !field.state.meta.isValid;
									return /* @__PURE__ */ jsxs(Field, {
										"data-invalid": invalid,
										children: [
											/* @__PURE__ */ jsx(FieldLabel, {
												htmlFor: "form-detail",
												children: "Détail"
											}),
											/* @__PURE__ */ jsx(Textarea, {
												id: "form-detail",
												value: field.state.value,
												onBlur: field.handleBlur,
												"aria-invalid": invalid,
												onChange: (event) => field.handleChange(event.target.value)
											}),
											invalid ? /* @__PURE__ */ jsx(FieldError, { errors: field.state.meta.errors }) : null
										]
									});
								}
							})
						] }),
						/* @__PURE__ */ jsx(FieldError, { children: errorMsg }),
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end",
							children: [
								record === null || onDeleted === void 0 ? null : /* @__PURE__ */ jsxs(AlertDialog, { children: [/* @__PURE__ */ jsx(AlertDialogTrigger, {
									render: /* @__PURE__ */ jsx(Button, {
										type: "button",
										variant: "ghost",
										className: "text-destructive sm:mr-auto",
										disabled: deleting
									}),
									children: deleting ? "Suppression…" : "Supprimer"
								}), /* @__PURE__ */ jsxs(AlertDialogContent, { children: [/* @__PURE__ */ jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ jsx(AlertDialogTitle, { children: "Supprimer cette action ?" }), /* @__PURE__ */ jsx(AlertDialogDescription, { children: "Cette action sera supprimée définitivement." })] }), /* @__PURE__ */ jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ jsx(AlertDialogCancel, { children: "Annuler" }), /* @__PURE__ */ jsx(AlertDialogAction, {
									variant: "destructive",
									onClick: () => void confirmDelete(record.id),
									children: "Supprimer"
								})] })] })] }),
								onCancel === void 0 ? null : /* @__PURE__ */ jsx(Button, {
									type: "button",
									variant: "outline",
									onClick: onCancel,
									children: "Annuler"
								}),
								/* @__PURE__ */ jsx(Button, {
									type: "submit",
									disabled: submitting,
									children: submitting ? pendingText : submitText
								})
							]
						})
					]
				})
			})
		]
	});
}
/**
* Scrolls to `field` and puts the cursor in it once the form's inputs are on the page. A control drawn as a
* group has an id on its label only, so its first input takes the focus.
*/
function FocusOnShow({ field }) {
	useEffect(() => {
		const target = document.getElementById(`form-${field}`) ?? document.getElementById(`form-${field}-label`)?.parentElement?.querySelector("input, textarea, button");
		target?.scrollIntoView({ block: "center" });
		target?.focus();
	}, [field]);
	return null;
}
function DirtyReporter({ dirty, onDirtyChange }) {
	useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);
	return null;
}
/** The form in a centred dialog. Closing with unsaved changes asks first. Delete closes it before the host's onDeleted. */
function ActionsFormDialog({ open, onOpenChange, onDeleted, ...props }) {
	const [dirty, setDirty] = useState(false);
	const [confirming, setConfirming] = useState(false);
	function requestClose() {
		if (dirty) setConfirming(true);
		else onOpenChange(false);
	}
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Dialog, {
		open,
		onOpenChange: (next) => next ? onOpenChange(true) : requestClose(),
		children: /* @__PURE__ */ jsxs(DialogContent, {
			className: "max-h-[85svh] overflow-y-auto sm:max-w-lg",
			children: [/* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsx(DialogTitle, { children: props.mode === "create" ? props.labels?.title ?? "Nouvelle action" : "Modifier l’action" }) }), open ? /* @__PURE__ */ jsx(ActionsForm, {
				...props,
				onDirtyChange: setDirty,
				onCancel: requestClose,
				reloadWhenSaved: props.onSaved === void 0,
				onSaved: async (record) => {
					setDirty(false);
					onOpenChange(false);
					await props.onSaved?.(record);
				},
				onDeleted: onDeleted && (async () => {
					setDirty(false);
					onOpenChange(false);
					await onDeleted();
				})
			}) : null]
		})
	}), /* @__PURE__ */ jsx(ConfirmDialog, {
		open: confirming,
		onOpenChange: setConfirming,
		title: "Abandonner les modifications ?",
		description: "Ce que vous avez saisi sera perdu.",
		confirmLabel: "Abandonner",
		cancelLabel: "Continuer à modifier",
		onConfirm: () => {
			setConfirming(false);
			setDirty(false);
			onOpenChange(false);
		}
	})] });
}
// src/routes/_app/administration/actions/index.tsx?tsr-split=component
function ItemsPage() {
	const loaded = Route.useLoaderData();
	const { records: initialRecords, total, page } = loaded;
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const router = useRouter();
	const overrides = useOverrides();
	const [formTarget, setFormTarget] = useState(null);
	const [fresh, setFresh] = useState({});
	const fetchRow = useServerFn(loadRecord$1);
	async function replaceRow(recordId) {
		const record = await fetchRow({ data: { recordId } });
		if (record === null) return void router.invalidate();
		setFresh((current) => ({
			...current,
			[recordId]: record
		}));
		overrides.clear(recordId);
	}
	const [deleting, setDeleting] = useState(null);
	const [removing, setRemoving] = useState(false);
	const removeFn = useServerFn(deleteRecord);
	async function confirmDelete(recordId) {
		setRemoving(true);
		try {
			await removeFn({ data: { recordId } });
		} catch {
			toast.error("Impossible de supprimer cette action");
			return;
		} finally {
			setRemoving(false);
		}
		setDeleting(null);
		await reloadPage();
	}
	async function reloadPage() {
		if (allRecords.length > 1 || page === 1) {
			await router.invalidate();
			return;
		}
		await navigate({
			search: (prev) => ({
				...prev,
				page: page === 2 ? void 0 : page - 1,
				record: void 0
			}),
			resetScroll: false
		});
	}
	const formatting = useFormatting();
	const [base, setBase] = useState(loaded);
	if (loaded !== base) {
		setBase(loaded);
		setFresh({});
	}
	const allRecords = initialRecords.map((record) => fresh[record.id] ?? record);
	/** One row in the single shape the view, the drawer and a board all read: what the drawer saved over what the loader read. */
	function rowOf(record) {
		return {
			...toRow(record),
			...overrides.of(record.id)
		};
	}
	/** A record's fields as its row shows them: a value the drawer saved in place of the one the loader read. */
	function shownFields(record) {
		const pending = overrides.of(record.id);
		return {
			...record.fields,
			...pending?.domaine === void 0 ? {} : { domaine: pending.domaine },
			...pending?.points === void 0 ? {} : { points: pending.points },
			...pending?.cible === void 0 ? {} : { cible: pending.cible },
			...pending?.ordreDAffichage === void 0 ? {} : { ordreDAffichage: pending.ordreDAffichage },
			...pending?.unite === void 0 ? {} : { unite: pending.unite },
			...pending?.quantiteDemandee === void 0 ? {} : { quantiteDemandee: pending.quantiteDemandee }
		};
	}
	/**
	* Opens a row's record on click. Skipped when the click landed on the row's own title link, which
	* already navigates itself, or when it ended a text selection — a plain click after dragging to
	* select text would otherwise still open the record, discarding the selection the drag just made.
	*/
	function openRecord(event, id) {
		if (window.getSelection()?.toString()) return;
		if (event.target.closest("a")) return;
		navigate({
			search: (prev) => ({
				...prev,
				record: id
			}),
			resetScroll: false
		});
	}
	/**
	* The status badge for a row: a dot in the choice's own color when the field schema recorded
	* one, a plain badge otherwise. `null` when there is no status to show, so the caller supplies
	* its own fallback for that.
	*/
	function statusBadge(record) {
		if (!FIELDS.status) return null;
		const status = rowOf(record).status;
		if (status === null) return null;
		const choice = loaded.options.status?.find((column) => column.id === status);
		const label = choice?.label ?? fieldText(record.fields[FIELDS.status.name]);
		return /* @__PURE__ */ jsx(StatusBadge, {
			label,
			color: choice?.color
		});
	}
	function sortBy(field) {
		navigate({ search: (prev) => ({
			...prev,
			sort: field,
			dir: prev.sort === field && prev.dir !== "desc" ? "desc" : "asc",
			page: void 0
		}) });
	}
	function sortIndicator(field) {
		if (search.sort !== field) return null;
		const Icon = search.dir === "desc" ? ChevronDown : ChevronUp;
		return /* @__PURE__ */ jsx(Icon, { className: "ml-1 inline-block h-3.5 w-3.5 opacity-60" });
	}
	function sortableHeader(field, align = "left") {
		return {
			className: align === "right" ? "cursor-pointer select-none text-right" : "cursor-pointer select-none",
			tabIndex: 0,
			onClick: () => sortBy(field),
			onKeyDown: (e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					sortBy(field);
				}
			}
		};
	}
	const isLoading = usePageReload();
	const filtering = [
		search.q,
		search.status,
		search.domaine,
		search.cible
	].some((value) => value !== void 0);
	function clearFilters() {
		navigate({ search: (prev) => ({
			...prev,
			q: void 0,
			status: void 0,
			page: void 0,
			domaine: void 0,
			cible: void 0
		}) });
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs(PageHeader, {
				title: "Actions",
				children: [false, !loaded.failed && /* @__PURE__ */ jsxs(Button, {
					onClick: () => setFormTarget({ mode: "create" }),
					children: [/* @__PURE__ */ jsx(Plus, {}), "Ajouter une action"]
				})]
			}),
			/* @__PURE__ */ jsxs(FilterBar, {
				filtering,
				pending: isLoading,
				onClear: clearFilters,
				children: [
					/* @__PURE__ */ jsx(SearchBox, {
						value: search.q,
						placeholder: "Rechercher une action",
						onApply: (q) => void navigate({ search: (prev) => ({
							...prev,
							q,
							page: void 0
						}) })
					}),
					FIELDS.status && /* @__PURE__ */ jsx(FilterMenu, {
						name: FIELDS.status.name,
						options: loaded.options.status ?? [],
						selected: idsOf(search.status),
						onChange: (ids) => void navigate({ search: (prev) => ({
							...prev,
							status: paramOf(ids),
							page: void 0
						}) })
					}),
					/* @__PURE__ */ jsx(FilterMenu, {
						name: "Domaine",
						options: loaded.options.domaine ?? [],
						selected: idsOf(search.domaine),
						onChange: (ids) => void navigate({ search: (prev) => ({
							...prev,
							domaine: paramOf(ids),
							page: void 0
						}) })
					}),
					/* @__PURE__ */ jsx(FilterMenu, {
						name: "Cible",
						options: loaded.options.cible ?? [],
						selected: idsOf(search.cible),
						onChange: (ids) => void navigate({ search: (prev) => ({
							...prev,
							cible: paramOf(ids),
							page: void 0
						}) })
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				"aria-busy": isLoading,
				className: cn("space-y-4 transition-opacity", isLoading && "pointer-events-none opacity-50"),
				children: [loaded.failed ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Impossible de charger les actions",
					description: "Vérifiez votre connexion et réessayez.",
					children: /* @__PURE__ */ jsx(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => void router.invalidate(),
						children: "Réessayer"
					})
				}) : allRecords.length === 0 ? filtering ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Aucune action ne correspond à ces filtres",
					description: "Essayez une autre recherche ou effacez les filtres.",
					children: /* @__PURE__ */ jsx(Button, {
						variant: "outline",
						size: "sm",
						onClick: clearFilters,
						children: "Effacer les filtres"
					})
				}) : /* @__PURE__ */ jsx(EmptyState, {
					title: "Aucune action pour le moment",
					description: "Les actions ajoutées apparaîtront ici."
				}) : search.view === "board" ? /* @__PURE__ */ jsx(Fragment$1, {}) : /* @__PURE__ */ jsx(Card, {
					className: "gap-0 py-0",
					children: /* @__PURE__ */ jsxs(Table, { children: [/* @__PURE__ */ jsx(TableHeader, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
						/* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader(FIELDS.title.name),
							children: [FIELDS.title.name, sortIndicator(FIELDS.title.name)]
						}),
						FIELDS.status && /* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader(FIELDS.status.name),
							children: [FIELDS.status.name, sortIndicator(FIELDS.status.name)]
						}),
						/* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader("domaine"),
							children: ["Domaine", sortIndicator("domaine")]
						}),
						/* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader("points", "right"),
							children: ["Points", sortIndicator("points")]
						}),
						/* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader("cible"),
							children: ["Cible", sortIndicator("cible")]
						}),
						/* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader("ordreDAffichage", "right"),
							children: ["Ordre d'affichage", sortIndicator("ordreDAffichage")]
						}),
						/* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader("unite"),
							children: ["Unité", sortIndicator("unite")]
						}),
						/* @__PURE__ */ jsxs(TableHead, {
							...sortableHeader("quantiteDemandee"),
							children: ["Quantité demandée", sortIndicator("quantiteDemandee")]
						}),
						/* @__PURE__ */ jsx(TableHead, {
							className: "w-10",
							children: /* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: "Actions"
							})
						})
					] }) }), /* @__PURE__ */ jsx(TableBody, { children: allRecords.map((r) => ({
						r,
						shown: shownFields(r)
					})).map(({ r, shown }) => /* @__PURE__ */ jsxs(TableRow, {
						onClick: (event) => openRecord(event, r.id),
						children: [
							/* @__PURE__ */ jsx(TableCell, { children: /* @__PURE__ */ jsx(Link, {
								to: ".",
								search: (prev) => ({
									...prev,
									record: r.id
								}),
								resetScroll: false,
								className: "font-medium",
								children: rowOf(r).title || "Sans nom"
							}) }),
							FIELDS.status && /* @__PURE__ */ jsx(TableCell, { children: statusBadge(r) ?? "—" }),
							/* @__PURE__ */ jsx(TableCell, { children: fieldText(shown["domaine"]) || "—" }),
							/* @__PURE__ */ jsx(TableCell, {
								className: "text-right tabular-nums text-muted-foreground",
								children: shown["points"] === null ? "—" : formatNumber(shown["points"], formatting, {
									minimumFractionDigits: 0,
									maximumFractionDigits: 0
								})
							}),
							/* @__PURE__ */ jsx(TableCell, { children: fieldText(shown["cible"]) === "" ? "—" : /* @__PURE__ */ jsx(StatusBadge, {
								label: fieldText(shown["cible"]),
								color: loaded.options["cible"]?.find((choice) => choice.id === shown["cible"]?.id)?.color
							}) }),
							/* @__PURE__ */ jsx(TableCell, {
								className: "text-right tabular-nums text-muted-foreground",
								children: shown["ordreDAffichage"] === null ? "—" : formatNumber(shown["ordreDAffichage"], formatting, {
									minimumFractionDigits: 0,
									maximumFractionDigits: 0
								})
							}),
							/* @__PURE__ */ jsx(TableCell, {
								className: "text-muted-foreground",
								children: fieldText(shown["unite"]) || "—"
							}),
							/* @__PURE__ */ jsx(TableCell, {
								className: "text-muted-foreground",
								children: shown["quantiteDemandee"] === true ? "Oui" : "Non"
							}),
							/* @__PURE__ */ jsx(TableCell, {
								className: "w-10",
								onClick: (event) => event.stopPropagation(),
								children: /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
									render: /* @__PURE__ */ jsx(Button, {
										variant: "ghost",
										size: "icon-sm",
										"aria-label": "Actions sur la ligne"
									}),
									children: /* @__PURE__ */ jsx(MoreHorizontal, {})
								}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
									align: "end",
									children: [/* @__PURE__ */ jsx(DropdownMenuItem, {
										onClick: () => setFormTarget({
											mode: "edit",
											recordId: r.id
										}),
										children: "Modifier"
									}), /* @__PURE__ */ jsx(DropdownMenuItem, {
										variant: "destructive",
										onClick: () => setDeleting(r.id),
										children: "Supprimer"
									})]
								})] })
							})
						]
					}, r.id)) })] })
				}), /* @__PURE__ */ jsx(Pager, {
					page,
					count: Math.ceil(total / 50)
				})]
			}),
			/* @__PURE__ */ jsx(ActionsFormDialog, {
				open: formTarget !== null,
				onOpenChange: (isOpen) => {
					if (!isOpen) setFormTarget(null);
				},
				mode: formTarget?.mode ?? "create",
				recordId: formTarget?.mode === "edit" ? formTarget.recordId : void 0,
				defaults: formTarget?.mode === "create" ? formTarget.defaults : void 0,
				onSaved: formTarget?.mode === "edit" ? (record) => replaceRow(record.id) : void 0,
				onDeleted: () => reloadPage()
			}),
			/* @__PURE__ */ jsx(ConfirmDialog, {
				open: deleting !== null,
				onOpenChange: (isOpen) => {
					if (!isOpen) setDeleting(null);
				},
				title: "Supprimer cette action ?",
				description: "Cette action sera supprimée définitivement.",
				confirmLabel: "Supprimer",
				cancelLabel: "Annuler",
				pending: removing,
				onConfirm: () => {
					if (deleting !== null) confirmDelete(deleting);
				}
			})
		]
	});
}
var PageLink = createLink(PaginationLink);
var PreviousLink = createLink(PaginationPrevious);
var NextLink = createLink(PaginationNext);
/**
* Previous, the page numbers and Next, each a link to its `?page=` on the current route, so a page can
* be shared and back works. A phone shows the current page alone between Previous and Next. One page
* needs no pager.
*/
function Pager({ page, count }) {
	if (count <= 1) return null;
	const at = (n) => (prev) => ({
		...prev,
		page: n === 1 ? void 0 : n
	});
	return /* @__PURE__ */ jsx(Pagination, {
		"data-kit": "pager",
		children: /* @__PURE__ */ jsxs(PaginationContent, { children: [
			/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PreviousLink, {
				text: "Précédent",
				to: ".",
				search: at(Math.max(page - 1, 1)),
				"aria-disabled": page === 1,
				className: "aria-disabled:pointer-events-none aria-disabled:opacity-50",
				tabIndex: page === 1 ? -1 : void 0
			}) }),
			pageNumbers(page, count).map((n, i) => n === null ? /* @__PURE__ */ jsx(PaginationItem, {
				className: "hidden sm:block",
				children: /* @__PURE__ */ jsx(PaginationEllipsis, {})
			}, `gap-${i}`) : /* @__PURE__ */ jsx(PaginationItem, {
				className: n === page ? void 0 : "hidden sm:block",
				children: /* @__PURE__ */ jsx(PageLink, {
					to: ".",
					search: at(n),
					isActive: n === page,
					children: n
				})
			}, n)),
			/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(NextLink, {
				text: "Suivant",
				to: ".",
				search: at(Math.min(page + 1, count)),
				"aria-disabled": page === count,
				className: "aria-disabled:pointer-events-none aria-disabled:opacity-50",
				tabIndex: page === count ? -1 : void 0
			}) })
		] })
	});
}
/** The pages the pager names: the first, the last and the ones beside the current, a gap as null. */
function pageNumbers(page, count) {
	const shown = [.../* @__PURE__ */ new Set([
		1,
		page - 1,
		page,
		page + 1,
		count
	])].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
	return shown.flatMap((n, i) => n - (shown[i - 1] ?? n - 1) > 1 ? [null, n] : [n]);
}
export { ItemsPage as component };
