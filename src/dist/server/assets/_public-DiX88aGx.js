import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, XIcon } from "lucide-react";
import { n as PageOutlet, t as NavigationProgress } from "./navigation-progress-zpFgp4am.js";
import { t as SkipLink } from "./skip-link-BgzW3Y4V.js";
import { J as Button, X as APP_NAME, Y as cn } from "./auth-HUkcmkAF.js";
import { Dialog } from "@base-ui/react/dialog";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as AppLogo } from "./AppLogo-CTBqM2GW.js";
// src/components/ui/sheet.tsx
function Sheet({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Root, {
		"data-slot": "sheet",
		...props
	});
}
function SheetTrigger({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Trigger, {
		"data-slot": "sheet-trigger",
		...props
	});
}
function SheetPortal({ ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Portal, {
		"data-slot": "sheet-portal",
		...props
	});
}
function SheetOverlay({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Backdrop, {
		"data-slot": "sheet-overlay",
		className: cn("fixed inset-0 z-50 bg-black/50 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0", className),
		...props
	});
}
function SheetContent({ className, children, side = "right", showCloseButton = true, ...props }) {
	return /* @__PURE__ */ jsxs(SheetPortal, { children: [/* @__PURE__ */ jsx(SheetOverlay, {}), /* @__PURE__ */ jsxs(Dialog.Popup, {
		"data-slot": "sheet-content",
		"data-side": side,
		className: cn("fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm", className),
		...props,
		children: [children, showCloseButton && /* @__PURE__ */ jsxs(Dialog.Close, {
			"data-slot": "sheet-close",
			render: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				className: "absolute top-3 right-3",
				size: "icon-sm"
			}),
			children: [/* @__PURE__ */ jsx(XIcon, {}), /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function SheetHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "sheet-header",
		className: cn("flex flex-col gap-0.5 p-4", className),
		...props
	});
}
function SheetTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Dialog.Title, {
		"data-slot": "sheet-title",
		className: cn("font-heading text-base font-medium text-foreground", className),
		...props
	});
}
// src/routes/_public.tsx?tsr-split=component
/**
* The layout of a website nobody signs in to. Pages go under src/routes/_public/, and the landing page at
* src/routes/_public/index.tsx takes '/'.
*
* The header stays at the top while the page scrolls, and shows its border only after the page moves.
* It holds the site's logo and name, the links in NAVIGATION, and the button of HEADER_ACTION when it is set.
* A long name is cut to one line. A hover shows the full name.
*
* On a phone or a tablet the links move into a menu behind a button, and the action button stays in the
* header. With no links there is no menu.
*
* The footer holds the details in FOOTER_DETAILS, then the logo and name, the tagline and a copyright line.
*/
var APP_TAGLINE = "Justificatifs et classement";
var FOOTER_LINE = "Trophée Engagement 2027 – Ligue Auvergne Rhône Alpes de triathlon";
/**
* The pages and landing-page sections the header links to, in order. A page is { label, to }.
* A section is { label, to: '/', hash }, and its element has that id.
*/
var NAVIGATION = [
	{
		label: "Accueil",
		to: "/"
	},
	{
		label: "Mon espace",
		to: "/espace"
	},
	{
		label: "Classement",
		to: "/classement"
	}
];
/**
* The one thing the site most wants a visitor to do, as a button at the end of the header, such as
* { label: 'Book a table', to: '/', hash: 'contact' }. Null when the site has no such action.
*/
var HEADER_ACTION = {
	label: "Déposer",
	to: "/selection"
};
/**
* The facts a visitor looks for at the bottom of a page, in order, such as the address, the email and the
* opening hours. With none, the footer is one row.
*/
var FOOTER_DETAILS = [];
function PublicSite() {
	const scrolled = useScrolled();
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-h-svh flex-col",
		children: [
			/* @__PURE__ */ jsx(NavigationProgress, {}),
			/* @__PURE__ */ jsx(SkipLink, { labels: { link: "Aller au contenu" } }),
			/* @__PURE__ */ jsx("header", {
				"data-scrolled": scrolled || void 0,
				className: "sticky top-0 z-40 border-b border-transparent bg-background/85 backdrop-blur-md transition-[border-color,box-shadow] data-scrolled:border-border data-scrolled:shadow-xs",
				children: /* @__PURE__ */ jsxs("div", {
					className: "mx-auto flex h-20 w-full max-w-6xl items-center gap-3 px-4 lg:gap-8",
					children: [/* @__PURE__ */ jsx(Brand, {}), /* @__PURE__ */ jsxs("div", {
						className: "ml-auto flex shrink-0 items-center gap-3 lg:gap-8",
						children: [NAVIGATION.length > 0 ? /* @__PURE__ */ jsx("nav", {
							"aria-label": "Navigation principale",
							className: "hidden items-center gap-7 text-base whitespace-nowrap lg:flex",
							children: NAVIGATION.map((item) => /* @__PURE__ */ jsx(NavLink, {
								item,
								className: "font-semibold text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
							}, `${item.to}#${item.hash ?? ""}`))
						}) : null, /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-2 empty:hidden",
							children: [HEADER_ACTION !== null ? /* @__PURE__ */ jsxs(Button, {
								size: "lg",
								nativeButton: false,
								render: /* @__PURE__ */ jsx(Link, {
									to: HEADER_ACTION.to,
									hash: HEADER_ACTION.hash,
									hashScrollIntoView: {
										behavior: "smooth",
										block: "start"
									}
								}),
								children: [HEADER_ACTION.label, /* @__PURE__ */ jsx(ArrowRight, {
									"data-icon": "inline-end",
									className: "max-sm:hidden motion-safe:transition-transform motion-safe:group-hover/button:translate-x-0.5"
								})]
							}) : null, NAVIGATION.length > 0 ? /* @__PURE__ */ jsx(MobileMenu, {}) : null]
						})]
					})]
				})
			}),
			/* @__PURE__ */ jsx("main", {
				id: "main-content",
				tabIndex: -1,
				className: "flex-1 outline-none [&_[id]]:scroll-mt-20",
				children: /* @__PURE__ */ jsx(PageOutlet, {})
			}),
			/* @__PURE__ */ jsxs("footer", {
				className: "border-t bg-muted",
				children: [FOOTER_DETAILS.length > 0 ? /* @__PURE__ */ jsx("dl", {
					className: "mx-auto flex w-full max-w-6xl flex-wrap gap-x-12 gap-y-4 px-4 pt-8 text-sm",
					children: FOOTER_DETAILS.map((detail) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
						className: "font-medium",
						children: detail.label
					}), /* @__PURE__ */ jsx("dd", {
						className: "mt-1 whitespace-pre-line text-muted-foreground",
						children: detail.href !== void 0 ? /* @__PURE__ */ jsx("a", {
							href: detail.href,
							className: "transition-colors hover:text-foreground",
							children: detail.value
						}) : detail.value
					})] }, detail.label))
				}) : null, /* @__PURE__ */ jsxs("div", {
					className: "mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4",
						children: [/* @__PURE__ */ jsx(Brand, {}), /* @__PURE__ */ jsx("p", {
							className: "text-sm text-muted-foreground empty:hidden sm:border-l sm:pl-4",
							children: APP_TAGLINE
						})]
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-muted-foreground",
						children: FOOTER_LINE
					})]
				})]
			})
		]
	});
}
function Brand() {
	return /* @__PURE__ */ jsx(Link, {
		to: "/",
		title: APP_NAME,
		className: "min-w-0 font-heading text-base font-bold tracking-wide uppercase sm:text-2xl",
		children: /* @__PURE__ */ jsx(AppLogo, {
			withName: true,
			size: "lg",
			className: "[&_img]:h-16 [&_img]:w-auto"
		})
	});
}
/**
* A link to a page, or to a section on it. A section link is current only while the address names it.
* It passes any other prop to the link, so a Button can render it.
*/
function NavLink({ item, ...props }) {
	return /* @__PURE__ */ jsx(Link, {
		to: item.to,
		hash: item.hash,
		hashScrollIntoView: {
			behavior: "smooth",
			block: "start"
		},
		activeOptions: {
			exact: item.to === "/",
			includeHash: item.hash !== void 0
		},
		...props,
		children: item.label
	});
}
function MobileMenu() {
	const [open, setOpen] = useState(false);
	return /* @__PURE__ */ jsxs(Sheet, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(SheetTrigger, {
			render: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-lg",
				"aria-label": "Ouvrir le menu",
				className: "lg:hidden"
			}),
			children: /* @__PURE__ */ jsx(Menu, {})
		}), /* @__PURE__ */ jsxs(SheetContent, {
			side: "right",
			children: [/* @__PURE__ */ jsx(SheetHeader, { children: /* @__PURE__ */ jsx(SheetTitle, { children: APP_NAME }) }), /* @__PURE__ */ jsx("nav", {
				"aria-label": "Navigation principale",
				className: "flex flex-col gap-1 px-2",
				children: NAVIGATION.map((item) => /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "lg",
					className: "justify-start text-base data-[status=active]:bg-accent data-[status=active]:text-accent-foreground",
					nativeButton: false,
					render: /* @__PURE__ */ jsx(NavLink, { item }),
					onClick: () => setOpen(false)
				}, `${item.to}#${item.hash ?? ""}`))
			})]
		})]
	});
}
/** Whether the page has scrolled away from its top. False on the server, and on the first render. */
function useScrolled() {
	const [scrolled, setScrolled] = useState(false);
	useEffect(() => {
		const update = () => setScrolled(window.scrollY > 0);
		update();
		window.addEventListener("scroll", update, { passive: true });
		return () => window.removeEventListener("scroll", update);
	}, []);
	return scrolled;
}
export { PublicSite as component };
