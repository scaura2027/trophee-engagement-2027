import { useEffect, useId, useMemo, useState } from "react";
import { _ as useFileUpload } from "./dist-C4oo2NuT.js";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, CircleCheck } from "lucide-react";
import { toast } from "sonner";
import { t as AttachmentInput } from "./AttachmentInput-DZBiSfz1.js";
import { t as PageHeader } from "./page-header-C4vNY0vz.js";
import { t as SelectionPicker } from "./SelectionPicker-C7Fmbd-6.js";
import { B as AlertDescription, D as Input, E as Textarea, H as Card, J as Button, P as Label, U as CardContent, V as AlertTitle, Y as cn, b as Spinner, z as Alert } from "./auth-HUkcmkAF.js";
import { D as adminDepotCreate, L as Badge, O as adminLoadActions, j as Skeleton, k as adminSaisieDepot } from "./router-CmC-uskV.js";
import { Select as Select$1 } from "@base-ui/react/select";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-DRxqm98c.js";
// src/components/ui/select.tsx
var Select = Select$1.Root;
function SelectGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.Group, {
		"data-slot": "select-group",
		className: cn("scroll-my-1.5 p-1.5", className),
		...props
	});
}
function SelectValue({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.Value, {
		"data-slot": "select-value",
		className: cn("flex flex-1 text-left", className),
		...props
	});
}
function SelectTrigger({ className, size = "default", children, ...props }) {
	return /* @__PURE__ */ jsxs(Select$1.Trigger, {
		"data-slot": "select-trigger",
		"data-size": size,
		className: cn("flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(Select$1.Icon, { render: /* @__PURE__ */ jsx(ChevronDownIcon, { className: "pointer-events-none size-4 text-muted-foreground" }) })]
	});
}
function SelectContent({ className, children, side = "bottom", sideOffset = 4, align = "center", alignOffset = 0, alignItemWithTrigger = true, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.Portal, { children: /* @__PURE__ */ jsx(Select$1.Positioner, {
		side,
		sideOffset,
		align,
		alignOffset,
		alignItemWithTrigger,
		className: "isolate z-50",
		children: /* @__PURE__ */ jsxs(Select$1.Popup, {
			"data-slot": "select-content",
			"data-align-trigger": alignItemWithTrigger,
			className: cn("relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className),
			...props,
			children: [
				/* @__PURE__ */ jsx(SelectScrollUpButton, {}),
				/* @__PURE__ */ jsx(Select$1.List, { children }),
				/* @__PURE__ */ jsx(SelectScrollDownButton, {})
			]
		})
	}) });
}
function SelectLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.GroupLabel, {
		"data-slot": "select-label",
		className: cn("px-1.5 py-1 text-xs text-muted-foreground", className),
		...props
	});
}
function SelectItem({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(Select$1.Item, {
		"data-slot": "select-item",
		className: cn("relative flex w-full items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2", className),
		...props,
		children: [/* @__PURE__ */ jsx(Select$1.ItemText, {
			className: "flex flex-1 shrink-0 items-center gap-2 whitespace-nowrap",
			children
		}), /* @__PURE__ */ jsx(Select$1.ItemIndicator, {
			render: /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute right-2 flex size-4 items-center justify-center" }),
			children: /* @__PURE__ */ jsx(CheckIcon, { className: "pointer-events-none" })
		})]
	});
}
function SelectScrollUpButton({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.ScrollUpArrow, {
		"data-slot": "select-scroll-up-button",
		className: cn("top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: /* @__PURE__ */ jsx(ChevronUpIcon, {})
	});
}
function SelectScrollDownButton({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.ScrollDownArrow, {
		"data-slot": "select-scroll-down-button",
		className: cn("bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: /* @__PURE__ */ jsx(ChevronDownIcon, {})
	});
}
// src/routes/_app/administration/saisie.tsx?tsr-split=component
function SaisiePage() {
	const [kind, setKind] = useState("club");
	const [identity, setIdentity] = useState(null);
	const [round, setRound] = useState(0);
	const [done, setDone] = useState(null);
	return /* @__PURE__ */ jsxs("div", {
		className: "mx-auto grid w-full max-w-2xl gap-4",
		children: [
			/* @__PURE__ */ jsx(PageHeader, {
				title: "Saisie pour un club",
				description: "Remplissez un dépôt à la place d’un club ou d’une manifestation. Il est enregistré directement comme validé : les points sont comptés tout de suite."
			}),
			/* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, {
				className: "grid gap-5",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [/* @__PURE__ */ jsx(Label, { children: "Je saisis pour" }), /* @__PURE__ */ jsx(Tabs, {
						value: kind,
						onValueChange: (value) => {
							if (value === "club" || value === "manifestation") {
								setKind(value);
								setIdentity(null);
								setDone(null);
							}
						},
						children: /* @__PURE__ */ jsxs(TabsList, { children: [/* @__PURE__ */ jsx(TabsTrigger, {
							value: "club",
							children: "Un club"
						}), /* @__PURE__ */ jsx(TabsTrigger, {
							value: "manifestation",
							children: "Une manifestation"
						})] })
					})]
				}), /* @__PURE__ */ jsx(SelectionPicker, {
					id: "saisie-identite",
					label: kind === "club" ? "Club" : "Manifestation",
					kind,
					selected: identity,
					onSelect: (option) => {
						setIdentity(option);
						setDone(null);
					}
				}, kind)]
			}) }),
			done === null ? null : /* @__PURE__ */ jsxs(Alert, { children: [
				/* @__PURE__ */ jsx(CircleCheck, {}),
				/* @__PURE__ */ jsx(AlertTitle, { children: "Dépôt enregistré et validé" }),
				/* @__PURE__ */ jsxs(AlertDescription, { children: [
					done.points,
					" point",
					done.points > 1 ? "s" : "",
					" comptabilisé",
					done.points > 1 ? "s" : "",
					" pour ",
					done.name,
					"."
				] })
			] }),
			identity === null ? null : /* @__PURE__ */ jsx(SaisieForm, {
				kind,
				identity,
				onSaved: (result) => {
					setDone(result);
					setRound((current) => current + 1);
				}
			}, `${kind}-${identity.value}-${round}`)
		]
	});
}
function SaisieForm({ kind, identity, onSaved }) {
	const uid = useId();
	const [actions, setActions] = useState(null);
	const [loadError, setLoadError] = useState(false);
	const [actionId, setActionId] = useState(null);
	const [quantite, setQuantite] = useState("");
	const [commentaire, setCommentaire] = useState("");
	const [sending, setSending] = useState(false);
	const [error, setError] = useState(null);
	const fichiers = useFileUpload(adminDepotCreate);
	const photos = useFileUpload(adminDepotCreate);
	useEffect(() => {
		let active = true;
		adminLoadActions({ data: { kind } }).then((result) => {
			if (active) setActions(result);
		}).catch(() => {
			if (active) setLoadError(true);
		});
		return () => {
			active = false;
		};
	}, [kind]);
	const groups = useMemo(() => {
		const byDomaine = /* @__PURE__ */ new Map();
		for (const action of actions ?? []) byDomaine.set(action.domaine, [...byDomaine.get(action.domaine) ?? [], action]);
		return [...byDomaine.entries()];
	}, [actions]);
	const items = (actions ?? []).map((action) => ({
		value: action.id,
		label: `${action.nom} (${action.points} pt${action.points > 1 ? "s" : ""}${action.unite === "" ? "" : ` ${action.unite}`})`
	}));
	const action = (actions ?? []).find((item) => item.id === actionId) ?? null;
	const parsed = Number.parseInt(quantite, 10);
	const quantiteValide = !Number.isNaN(parsed) && parsed >= 1;
	const total = action === null ? 0 : action.points * (action.quantiteDemandee && quantiteValide ? parsed : 1);
	const busy = sending || fichiers.isUploading || photos.isUploading;
	async function onSubmit(event) {
		event.preventDefault();
		if (busy || action === null) return;
		if (action.quantiteDemandee && !quantiteValide) {
			setError("Indiquez la quantité (un nombre entier à partir de 1).");
			return;
		}
		setSending(true);
		setError(null);
		try {
			const result = await adminSaisieDepot({ data: {
				kind,
				identityId: identity.value,
				actionId: action.id,
				quantite: action.quantiteDemandee ? parsed : null,
				commentaire,
				fichiers: fichiers.files.filter((file) => file.status === "done"),
				photos: photos.files.filter((file) => file.status === "done")
			} });
			toast("Dépôt enregistré et validé");
			onSaved(result);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "Le dépôt n’a pas pu être enregistré. Réessayez.");
			setSending(false);
		}
	}
	if (loadError) return /* @__PURE__ */ jsx("p", {
		role: "alert",
		className: "text-sm text-destructive",
		children: "Impossible de charger les actions. Rechargez la page dans un instant."
	});
	if (actions === null) return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-3",
		"aria-busy": "true",
		children: [/* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-full" }), /* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-full" })]
	});
	return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("form", {
		className: "grid gap-5",
		onSubmit,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-2",
				children: [
					/* @__PURE__ */ jsx(Label, {
						htmlFor: `${uid}-action`,
						children: /* @__PURE__ */ jsxs("span", { children: [
							"Action du challenge",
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
					/* @__PURE__ */ jsxs(Select, {
						items,
						value: actionId,
						onValueChange: (value) => {
							setActionId(value);
							setError(null);
						},
						children: [/* @__PURE__ */ jsx(SelectTrigger, {
							id: `${uid}-action`,
							className: "w-full",
							children: /* @__PURE__ */ jsx(SelectValue, { placeholder: "Choisissez une action" })
						}), /* @__PURE__ */ jsx(SelectContent, { children: groups.map(([domaine, list]) => /* @__PURE__ */ jsxs(SelectGroup, { children: [/* @__PURE__ */ jsx(SelectLabel, { children: domaine }), list.map((item) => /* @__PURE__ */ jsxs(SelectItem, {
							value: item.id,
							children: [
								item.nom,
								" (",
								item.points,
								" pt",
								item.points > 1 ? "s" : "",
								item.unite === "" ? "" : ` ${item.unite}`,
								")"
							]
						}, item.id))] }, domaine)) })]
					}),
					action === null || action.detail === "" ? null : /* @__PURE__ */ jsx("p", {
						className: "text-sm text-muted-foreground",
						children: action.detail
					})
				]
			}),
			action === null ? null : /* @__PURE__ */ jsxs(Fragment$1, { children: [
				action.quantiteDemandee ? /* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [
						/* @__PURE__ */ jsx(Label, {
							htmlFor: `${uid}-quantite`,
							children: /* @__PURE__ */ jsxs("span", { children: [
								"Quantité ou valeur à saisir",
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
							id: `${uid}-quantite`,
							type: "number",
							min: 1,
							inputMode: "numeric",
							value: quantite,
							disabled: sending,
							onChange: (event) => setQuantite(event.target.value)
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-muted-foreground",
							children: action.unite === "" ? "Les points sont multipliés par cette quantité." : `Unité : ${action.unite}. Les points sont multipliés par cette quantité.`
						})
					]
				}) : null,
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 rounded-lg bg-muted p-3 text-sm",
					children: [/* @__PURE__ */ jsxs(Badge, { children: [
						total,
						" point",
						total > 1 ? "s" : ""
					] }), /* @__PURE__ */ jsxs("span", {
						className: "text-muted-foreground",
						children: ["seront comptés pour ", identity.label]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid gap-2",
					children: [/* @__PURE__ */ jsx(Label, {
						htmlFor: `${uid}-fichiers`,
						children: "Fichiers justificatifs (facultatif)"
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
						children: "Photos justificatives (facultatif)"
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
				})
			] }),
			error === null ? null : /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: error
			}),
			/* @__PURE__ */ jsxs(Button, {
				type: "submit",
				size: "lg",
				className: "w-full",
				disabled: busy || action === null,
				children: [sending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Enregistrer et valider"]
			})
		]
	}) }) });
}
export { SaisiePage as component };
