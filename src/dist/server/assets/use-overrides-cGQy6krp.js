import { J as Button, Y as cn, b as Spinner } from "./auth-HUkcmkAF.js";
import { L as Badge } from "./router-CmC-uskV.js";
import { a as ComboboxContent, c as ComboboxItem, l as ComboboxList, o as ComboboxEmpty, s as ComboboxInput, t as Combobox$1 } from "./combobox-DpCrvLI0.js";
import * as React from "react";
import { useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon, XIcon } from "lucide-react";
import { cva } from "class-variance-authority";
import { AlertDialog as AlertDialog$1 } from "@base-ui/react/alert-dialog";
import { Dialog as Dialog$1 } from "@base-ui/react/dialog";
import { Combobox } from "@base-ui/react";
// src/components/ui/alert-dialog.tsx
function AlertDialog({ ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Root, {
		"data-slot": "alert-dialog",
		...props
	});
}
function AlertDialogTrigger({ ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Trigger, {
		"data-slot": "alert-dialog-trigger",
		...props
	});
}
function AlertDialogPortal({ ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Portal, {
		"data-slot": "alert-dialog-portal",
		...props
	});
}
function AlertDialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Backdrop, {
		"data-slot": "alert-dialog-overlay",
		className: cn("fixed inset-0 isolate z-50 bg-black/50 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0", className),
		...props
	});
}
function AlertDialogContent({ className, size = "default", ...props }) {
	return /* @__PURE__ */ jsxs(AlertDialogPortal, { children: [/* @__PURE__ */ jsx(AlertDialogOverlay, {}), /* @__PURE__ */ jsx(AlertDialog$1.Popup, {
		"data-slot": "alert-dialog-content",
		"data-size": size,
		className: cn("group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className),
		...props
	})] });
}
function AlertDialogHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-dialog-header",
		className: cn("grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-4 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]", className),
		...props
	});
}
function AlertDialogFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-dialog-footer",
		className: cn("-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end", className),
		...props
	});
}
function AlertDialogTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Title, {
		"data-slot": "alert-dialog-title",
		className: cn("font-heading text-base font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2", className),
		...props
	});
}
function AlertDialogDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Description, {
		"data-slot": "alert-dialog-description",
		className: cn("text-sm text-balance text-muted-foreground md:text-pretty *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground", className),
		...props
	});
}
function AlertDialogAction({ className, ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		"data-slot": "alert-dialog-action",
		className: cn(className),
		...props
	});
}
function AlertDialogCancel({ className, variant = "outline", size = "default", ...props }) {
	return /* @__PURE__ */ jsx(AlertDialog$1.Close, {
		"data-slot": "alert-dialog-cancel",
		className: cn(className),
		render: /* @__PURE__ */ jsx(Button, {
			variant,
			size
		}),
		...props
	});
}
// src/components/kit/confirm-dialog.tsx
/**
* A question before something that cannot be undone: a delete, discarding a form. The destructive
* choice is the action; while it runs, neither button works and the dialog stays open.
*/
function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = "Delete", cancelLabel = "Keep it", pending = false, finalFocus, onConfirm }) {
	return /* @__PURE__ */ jsx(AlertDialog, {
		open,
		onOpenChange: (next) => {
			if (!pending) onOpenChange(next);
		},
		children: /* @__PURE__ */ jsxs(AlertDialogContent, {
			"data-kit": "confirm-dialog",
			finalFocus,
			children: [/* @__PURE__ */ jsxs(AlertDialogHeader, { children: [/* @__PURE__ */ jsx(AlertDialogTitle, { children: title }), description === void 0 ? null : /* @__PURE__ */ jsx(AlertDialogDescription, { children: description })] }), /* @__PURE__ */ jsxs(AlertDialogFooter, { children: [/* @__PURE__ */ jsx(AlertDialogCancel, {
				disabled: pending,
				children: cancelLabel
			}), /* @__PURE__ */ jsx(AlertDialogAction, {
				variant: "destructive",
				disabled: pending,
				onClick: onConfirm,
				children: confirmLabel
			})] })]
		})
	});
}
// src/components/ui/dialog.tsx
function Dialog({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Root, {
		"data-slot": "dialog",
		...props
	});
}
function DialogPortal({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Portal, {
		"data-slot": "dialog-portal",
		...props
	});
}
function DialogOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Backdrop, {
		"data-slot": "dialog-overlay",
		className: cn("fixed inset-0 isolate z-50 bg-black/50 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0", className),
		...props
	});
}
function DialogContent({ className, children, showCloseButton = true, onSubmit, ...props }) {
	return /* @__PURE__ */ jsxs(DialogPortal, { children: [/* @__PURE__ */ jsx(DialogOverlay, {}), /* @__PURE__ */ jsxs(Dialog$1.Popup, {
		"data-slot": "dialog-content",
		className: cn("fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none *:min-w-0 sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className),
		...props,
		onSubmit: (event) => {
			event.stopPropagation();
			onSubmit?.(event);
		},
		children: [children, showCloseButton && /* @__PURE__ */ jsxs(Dialog$1.Close, {
			"data-slot": "dialog-close",
			render: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				className: "absolute top-2 right-2",
				size: "icon-sm"
			}),
			children: [/* @__PURE__ */ jsx(XIcon, {}), /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function DialogHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "dialog-header",
		className: cn("flex flex-col gap-2", className),
		...props
	});
}
function DialogFooter({ className, showCloseButton = false, children, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "dialog-footer",
		className: cn("-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end", className),
		...props,
		children: [children, showCloseButton && /* @__PURE__ */ jsx(Dialog$1.Close, {
			render: /* @__PURE__ */ jsx(Button, { variant: "outline" }),
			children: "Close"
		})]
	});
}
function DialogTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog$1.Title, {
		"data-slot": "dialog-title",
		className: cn("font-heading text-base leading-none font-medium", className),
		...props
	});
}
// src/components/kit/choice-dot.tsx
/** A choice's colour as a small dot. */
function ChoiceDot({ color, className }) {
	return /* @__PURE__ */ jsx("span", {
		"data-kit": "choice-dot",
		"aria-hidden": true,
		className: cn("size-2 shrink-0 rounded-full", className),
		style: { backgroundColor: color ?? "var(--muted-foreground)" }
	});
}
// src/components/kit/filter-bar.tsx
/**
* The row of filters over a list: the search box, a menu per filter, and Clear once any of them is set.
* The page owns each filter and the search param it writes; this holds the row they sit in.
*/
function FilterBar({ filtering, pending = false, onClear, className, children }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-kit": "filter-bar",
		className: cn("flex flex-wrap items-center gap-2 empty:hidden", className),
		children: [
			children,
			pending ? /* @__PURE__ */ jsx(Spinner, {}) : null,
			filtering ? /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				onClick: onClear,
				children: "Effacer"
			}) : null
		]
	});
}
// src/components/kit/choice-popup.tsx
/**
* The open list of a choice picker, inside a `Combobox` root that holds the choices.
*
* The search field is always there, also for a short list. The arrow keys move through the list only
* from the combobox's input, so without it the list has no keyboard navigation.
*/
function ChoicePopup({ children = (item) => /* @__PURE__ */ jsx("span", {
	className: "truncate",
	children: item.label
}) }) {
	return /* @__PURE__ */ jsxs(ComboboxContent, {
		"data-kit": "choice-popup",
		className: "w-max max-w-[min(--spacing(72),var(--available-width))]",
		children: [
			/* @__PURE__ */ jsx(ComboboxInput, {
				showTrigger: false,
				placeholder: "Search",
				onChange: (event) => {
					const popup = event.currentTarget.closest("[data-kit=choice-popup]");
					if (popup !== null) popup.style.width ||= getComputedStyle(popup).width;
				}
			}),
			/* @__PURE__ */ jsx(ComboboxEmpty, { children: "No matches" }),
			/* @__PURE__ */ jsx(ComboboxList, { children: (item) => /* @__PURE__ */ jsx(ComboboxItem, {
				value: item,
				title: item.label,
				children: children(item)
			}, item.id) })
		]
	});
}
// src/components/kit/filter-menu.tsx
/**
* One filter of a list's toolbar: a menu of choices, any number of them checked. The trigger reads as
* "Any <name>" with nothing checked, as the one label with one and as a count past that, and it is
* filled rather than outlined while it narrows the list.
*/
function FilterMenu({ name, options, selected, onChange, className }) {
	const picked = options.filter((option) => selected.includes(option.id));
	const first = picked[0];
	const text = first === void 0 ? `Any ${name.toLowerCase()}` : picked.length === 1 ? first.label : `${name} · ${picked.length}`;
	return /* @__PURE__ */ jsxs(Combobox$1, {
		multiple: true,
		items: [...options],
		value: picked,
		itemToStringLabel: (option) => option.label,
		isItemEqualToValue: (a, b) => a.id === b.id,
		onValueChange: (next) => onChange(next.map((option) => option.id)),
		children: [/* @__PURE__ */ jsxs(Combobox.Trigger, {
			render: /* @__PURE__ */ jsx(Button, {
				"data-kit": "filter-menu",
				variant: first === void 0 ? "outline" : "secondary",
				className: cn("max-w-56", className)
			}),
			children: [/* @__PURE__ */ jsx("span", {
				className: "grow truncate text-left",
				children: text
			}), /* @__PURE__ */ jsx(ChevronDown, { className: "text-muted-foreground" })]
		}), /* @__PURE__ */ jsx(ChoicePopup, {})]
	});
}
// src/components/kit/status-badge.tsx
/**
* A status as every view shows it: a dot in the choice's own colour when the field schema recorded one,
* over a low-alpha wash of the same colour, and a plain badge otherwise.
*
* The wash is the exact colour with a hex alpha appended rather than mixed through a colour space: mixing
* collapsed every choice toward the same washed-out tone in testing, this does not. The card shows through
* the wash, so the text takes the card's text colour, not the one made for the solid secondary.
*
* A long label shrinks to fit its row and ends in an ellipsis. The label has its own span because a flex
* box, such as the badge, does not truncate its own text.
*/
function StatusBadge({ label, color, className }) {
	return /* @__PURE__ */ jsxs(Badge, {
		"data-kit": "status-badge",
		variant: "secondary",
		className: cn("min-w-0 shrink", color && "text-foreground", className),
		style: color ? { backgroundColor: `${color}1a` } : void 0,
		children: [color && /* @__PURE__ */ jsx(ChoiceDot, { color }), /* @__PURE__ */ jsx("span", {
			className: "truncate",
			children: label
		})]
	});
}
cva("group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-accent data-[state=on]:bg-accent dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", {
	variants: {
		variant: {
			default: "bg-transparent",
			outline: "border border-input bg-transparent hover:bg-muted"
		},
		size: {
			default: "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
			lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
React.createContext({
	size: "default",
	variant: "default",
	spacing: 2,
	orientation: "horizontal"
});
// src/components/ui/pagination.tsx
function Pagination({ className, ...props }) {
	return /* @__PURE__ */ jsx("nav", {
		role: "navigation",
		"aria-label": "pagination",
		"data-slot": "pagination",
		className: cn("mx-auto flex w-full justify-center", className),
		...props
	});
}
function PaginationContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("ul", {
		"data-slot": "pagination-content",
		className: cn("flex items-center gap-0.5", className),
		...props
	});
}
function PaginationItem({ ...props }) {
	return /* @__PURE__ */ jsx("li", {
		"data-slot": "pagination-item",
		...props
	});
}
function PaginationLink({ className, isActive, size = "icon", ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		variant: isActive ? "outline" : "ghost",
		size,
		className: cn(className),
		nativeButton: false,
		render: /* @__PURE__ */ jsx("a", {
			"aria-current": isActive ? "page" : void 0,
			"data-slot": "pagination-link",
			"data-active": isActive,
			...props
		})
	});
}
function PaginationPrevious({ className, text = "Previous", ...props }) {
	return /* @__PURE__ */ jsxs(PaginationLink, {
		"aria-label": "Go to previous page",
		size: "default",
		className: cn("pl-1.5!", className),
		...props,
		children: [/* @__PURE__ */ jsx(ChevronLeftIcon, { "data-icon": "inline-start" }), /* @__PURE__ */ jsx("span", {
			className: "hidden sm:block",
			children: text
		})]
	});
}
function PaginationNext({ className, text = "Next", ...props }) {
	return /* @__PURE__ */ jsxs(PaginationLink, {
		"aria-label": "Go to next page",
		size: "default",
		className: cn("pr-1.5!", className),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: "hidden sm:block",
			children: text
		}), /* @__PURE__ */ jsx(ChevronRightIcon, { "data-icon": "inline-end" })]
	});
}
function PaginationEllipsis({ className, ...props }) {
	return /* @__PURE__ */ jsxs("span", {
		"aria-hidden": true,
		"data-slot": "pagination-ellipsis",
		className: cn("flex size-8 items-center justify-center [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: [/* @__PURE__ */ jsx(MoreHorizontalIcon, {}), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: "More pages"
		})]
	});
}
// src/lib/use-overrides.ts
/**
* The edits a page has saved that its loader has not re-run for, keyed by record id: what a drawer or an
* inline control wrote, merged over the loader's rows until a fresh read replaces them.
*
* `onSaved` is the shape a drawer's `onSaved` callback takes: it fires before the write, and again with
* the old value if the write fails, so the row moves at once and moves back on failure.
*/
function useOverrides() {
	const [pending, setPending] = useState({});
	return {
		/** What is pending for one record, or undefined when nobody has touched it. */
		of: (recordId) => pending[recordId],
		onSaved: (recordId, patch) => setPending((current) => ({
			...current,
			[recordId]: {
				...current[recordId],
				...patch
			}
		})),
		/** Drops what is pending for one record, once a fresh read of it has replaced the row. */
		clear: (recordId) => setPending((current) => ({
			...current,
			[recordId]: void 0
		}))
	};
}
export { AlertDialogDescription as C, AlertDialogTrigger as D, AlertDialogTitle as E, AlertDialogContent as S, AlertDialogHeader as T, DialogTitle as _, PaginationItem as a, AlertDialogAction as b, PaginationPrevious as c, FilterBar as d, ChoiceDot as f, DialogHeader as g, DialogFooter as h, PaginationEllipsis as i, StatusBadge as l, DialogContent as m, Pagination as n, PaginationLink as o, Dialog as p, PaginationContent as r, PaginationNext as s, useOverrides as t, FilterMenu as u, ConfirmDialog as v, AlertDialogFooter as w, AlertDialogCancel as x, AlertDialog as y };
