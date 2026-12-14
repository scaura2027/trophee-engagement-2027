import { useEffect, useState } from "react";
import { Link, createLink, useRouter } from "@tanstack/react-router";
import { A as FieldError, D as Input, H as Card, J as Button, M as FieldLabel, O as Field, Y as cn, Z as useServerFn, j as FieldGroup } from "./auth-HUkcmkAF.js";
import { v as createSsrRpc } from "./dist-C4oo2NuT.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import { toast } from "sonner";
import { _ as DialogTitle, a as PaginationItem, c as PaginationPrevious, d as FilterBar, g as DialogHeader, h as DialogFooter, i as PaginationEllipsis, l as StatusBadge, m as DialogContent, n as Pagination, o as PaginationLink, p as Dialog, r as PaginationContent, s as PaginationNext, t as useOverrides, u as FilterMenu, v as ConfirmDialog } from "./use-overrides-cGQy6krp.js";
import { _ as toRow, g as loadRecord, h as FIELDS, j as Skeleton, m as Route } from "./router-CmC-uskV.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { a as DropdownMenuTrigger, n as DropdownMenuContent, r as DropdownMenuItem, t as DropdownMenu } from "./dropdown-menu-9z3hmu22.js";
import { ChevronDown, ChevronUp, MoreHorizontal, Plus } from "lucide-react";
import { t as EmptyState } from "./empty-state-CFu6hZLV.js";
import { t as SearchBox } from "./search-box-B0YK6Por.js";
import { t as PageHeader } from "./page-header-C4vNY0vz.js";
import { r as usePageReload } from "./navigation-progress-zpFgp4am.js";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-BUfMQgDo.js";
import { n as idsOf, o as paramOf, s as fieldText } from "./field-values-BCTGFxbL.js";
// src/components/ManifestationsForm.tsx
/**
* Create or rename one manifestation: its name is the only field the table has to fill in. Delete is the
* list's own row menu, through `deleteRecord`.
*/
var NameSchema = z.object({ name: z.string().trim().min(1, "Indiquez le nom de la manifestation") });
var loadName = createServerFn().validator(z.object({ recordId: z.string().min(1) })).handler(createSsrRpc("f4dde3d10dcdaed4e11a51155ac9e4fbfec243b4163b7d3d146474ecc4872bda"));
var createRecord = createServerFn({ method: "POST" }).validator(NameSchema).handler(createSsrRpc("1988b345dc077409294734a92a6b411e2164159fafff27bfb9fff0bb9cbbed9a"));
var updateRecord = createServerFn({ method: "POST" }).validator(NameSchema.extend({ recordId: z.string().min(1) })).handler(createSsrRpc("8dc36137dffd3f7de2b3faf68756bcf814a6b0bfe2511389319b7e13c751f7ea"));
/** Exported for the list's row menu, whose Delete is this same write. */
var deleteRecord = createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string().min(1) })).handler(createSsrRpc("4b05ef54f20410beed4701ef986de076df4e11e918b010322d2944e24cb3c49c"));
function ManifestationsFormDialog(props) {
	return /* @__PURE__ */ jsx(Dialog, {
		open: props.open,
		onOpenChange: props.onOpenChange,
		children: /* @__PURE__ */ jsxs(DialogContent, {
			className: "sm:max-w-md",
			children: [/* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsx(DialogTitle, { children: props.mode === "create" ? "Nouvelle manifestation" : "Modifier la manifestation" }) }), props.open ? /* @__PURE__ */ jsx(NameForm, {
				mode: props.mode,
				recordId: props.recordId,
				initialName: props.defaults?.nomDeLaManifestation ?? "",
				onClose: () => props.onOpenChange(false),
				onSaved: props.onSaved
			}, `${props.mode}-${props.recordId ?? "new"}`) : null]
		})
	});
}
function NameForm({ mode, recordId, initialName, onClose, onSaved }) {
	const router = useRouter();
	const load = useServerFn(loadName);
	const create = useServerFn(createRecord);
	const update = useServerFn(updateRecord);
	const [name, setName] = useState(initialName);
	const [loading, setLoading] = useState(mode === "edit");
	const [touched, setTouched] = useState(false);
	const [saving, setSaving] = useState(false);
	const [failure, setFailure] = useState("");
	useEffect(() => {
		if (mode !== "edit" || recordId === void 0) return;
		let live = true;
		load({ data: { recordId } }).then((current) => {
			if (!live) return;
			setName(current ?? "");
			setLoading(false);
		}).catch(() => {
			if (!live) return;
			setFailure("Impossible de charger cette manifestation.");
			setLoading(false);
		});
		return () => {
			live = false;
		};
	}, [
		mode,
		recordId,
		load
	]);
	const missing = name.trim() === "";
	async function submit() {
		setTouched(true);
		if (missing) return;
		setSaving(true);
		setFailure("");
		try {
			if (mode === "edit" && recordId !== void 0) {
				const saved = await update({ data: {
					recordId,
					name
				} });
				toast("Modifications enregistrées");
				onClose();
				if (onSaved === void 0) await router.invalidate();
				else await onSaved(saved);
			} else {
				await create({ data: { name } });
				toast("Manifestation ajoutée");
				onClose();
				await router.invalidate();
			}
		} catch (error) {
			console.error(error);
			setFailure("Impossible d’enregistrer cette manifestation. Réessayez.");
		} finally {
			setSaving(false);
		}
	}
	if (loading) return /* @__PURE__ */ jsx(Skeleton, { className: "h-24 w-full" });
	return /* @__PURE__ */ jsx("form", {
		onSubmit: (event) => {
			event.preventDefault();
			submit();
		},
		children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
			/* @__PURE__ */ jsxs(Field, {
				"data-invalid": touched && missing ? true : void 0,
				children: [
					/* @__PURE__ */ jsx(FieldLabel, {
						htmlFor: "form-nomDeLaManifestation",
						children: /* @__PURE__ */ jsxs("span", { children: [
							"Nom de la manifestation",
							/* @__PURE__ */ jsxs("span", {
								"aria-hidden": "true",
								className: "text-destructive",
								children: [" ", "*"]
							}),
							/* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: " (obligatoire)"
							})
						] })
					}),
					/* @__PURE__ */ jsx(Input, {
						id: "form-nomDeLaManifestation",
						value: name,
						autoFocus: true,
						"aria-invalid": touched && missing ? true : void 0,
						onBlur: () => setTouched(true),
						onChange: (event) => setName(event.target.value)
					}),
					touched && missing ? /* @__PURE__ */ jsx(FieldError, { children: "Indiquez le nom de la manifestation" }) : null
				]
			}),
			failure === "" ? null : /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: failure
			}),
			/* @__PURE__ */ jsxs(DialogFooter, { children: [/* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "outline",
				onClick: onClose,
				children: "Annuler"
			}), /* @__PURE__ */ jsx(Button, {
				type: "submit",
				disabled: saving,
				children: saving ? "Enregistrement…" : mode === "create" ? "Ajouter la manifestation" : "Enregistrer"
			})] })
		] })
	});
}
// src/routes/_app/administration/manifestations/index.tsx?tsr-split=component
function ItemsPage() {
	const loaded = Route.useLoaderData();
	const { records: initialRecords, total, page } = loaded;
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const router = useRouter();
	const overrides = useOverrides();
	const [formTarget, setFormTarget] = useState(null);
	const [fresh, setFresh] = useState({});
	const fetchRow = useServerFn(loadRecord);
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
			toast.error("Impossible de supprimer cette manifestation");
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
	const filtering = [search.q, search.status].some((value) => value !== void 0);
	function clearFilters() {
		navigate({ search: (prev) => ({
			...prev,
			q: void 0,
			status: void 0,
			page: void 0
		}) });
	}
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs(PageHeader, {
				title: "Manifestations",
				children: [false, !loaded.failed && /* @__PURE__ */ jsxs(Button, {
					onClick: () => setFormTarget({ mode: "create" }),
					children: [/* @__PURE__ */ jsx(Plus, {}), "Ajouter une manifestation"]
				})]
			}),
			/* @__PURE__ */ jsxs(FilterBar, {
				filtering,
				pending: isLoading,
				onClear: clearFilters,
				children: [/* @__PURE__ */ jsx(SearchBox, {
					value: search.q,
					placeholder: "Rechercher une manifestation",
					onApply: (q) => void navigate({ search: (prev) => ({
						...prev,
						q,
						page: void 0
					}) })
				}), FIELDS.status && /* @__PURE__ */ jsx(FilterMenu, {
					name: FIELDS.status.name,
					options: loaded.options.status ?? [],
					selected: idsOf(search.status),
					onChange: (ids) => void navigate({ search: (prev) => ({
						...prev,
						status: paramOf(ids),
						page: void 0
					}) })
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				"aria-busy": isLoading,
				className: cn("space-y-4 transition-opacity", isLoading && "pointer-events-none opacity-50"),
				children: [loaded.failed ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Impossible de charger les manifestations",
					description: "Vérifiez votre connexion et réessayez.",
					children: /* @__PURE__ */ jsx(Button, {
						variant: "outline",
						size: "sm",
						onClick: () => void router.invalidate(),
						children: "Réessayer"
					})
				}) : allRecords.length === 0 ? filtering ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Aucune manifestation ne correspond à ces filtres",
					description: "Essayez une autre recherche ou effacez les filtres.",
					children: /* @__PURE__ */ jsx(Button, {
						variant: "outline",
						size: "sm",
						onClick: clearFilters,
						children: "Effacer les filtres"
					})
				}) : /* @__PURE__ */ jsx(EmptyState, {
					title: "Aucune manifestation pour le moment",
					description: "Les manifestations ajoutées apparaîtront ici."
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
						/* @__PURE__ */ jsx(TableHead, {
							className: "w-10",
							children: /* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: "Actions"
							})
						})
					] }) }), /* @__PURE__ */ jsx(TableBody, { children: allRecords.map((r) => /* @__PURE__ */ jsxs(TableRow, {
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
			/* @__PURE__ */ jsx(ManifestationsFormDialog, {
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
				title: "Supprimer cette manifestation ?",
				description: "Cette manifestation sera supprimée définitivement.",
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
