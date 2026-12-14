import { d as useCurrentUser, v as createSsrRpc } from "./dist-C4oo2NuT.js";
import { Fragment, useEffect, useRef } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { r as createServerFn } from "../server.js";
import { F as Separator, I as Avatar, J as Button, L as AvatarFallback, R as AvatarImage, X as APP_NAME, Y as cn, Z as useServerFn } from "./auth-HUkcmkAF.js";
import { a as defineVisibility, o as isAuthorized } from "./datasource-F0CFBVTy.js";
import { CalendarDays, ClipboardCheck, Globe, ListChecks, LogOut, Monitor, Moon, Palette, PenLine, Sun, Users } from "lucide-react";
import { n as PageOutlet, t as NavigationProgress } from "./navigation-progress-zpFgp4am.js";
import { t as SkipLink } from "./skip-link-BgzW3Y4V.js";
import { I as useTheme, L as Badge } from "./router-CmC-uskV.js";
import { i as TabsTrigger, r as TabsList, t as Tabs } from "./tabs-DRxqm98c.js";
import { Tooltip as Tooltip$1 } from "@base-ui/react/tooltip";
import { jsx, jsxs } from "react/jsx-runtime";
import { a as DropdownMenuTrigger, i as DropdownMenuSeparator, n as DropdownMenuContent, r as DropdownMenuItem, t as DropdownMenu } from "./dropdown-menu-9z3hmu22.js";
import { t as AppLogo } from "./AppLogo-CTBqM2GW.js";
// src/components/kit/nav-items.ts
/**
* What a signed-in shell shows of its navigation.
* An item the visitor is not admitted to is left out. The rest keep their order, in one list per
* group, named by it, the groups in the order of their first items. Items with no group form a group
* of their own, with no name.
*
* `current` is the item the page belongs to: a page under an item is that item's, as a record under
* its list. When two items match, as a list and its board at `<list>/board`, the longer one is current.
*/
function navGroups(navigation, user, pathname) {
	const items = navigation.filter((item) => item.visibility === void 0 || isAuthorized(defineVisibility(item.visibility), { user }));
	const groups = /* @__PURE__ */ new Map();
	for (const item of items) groups.set(item.group, [...groups.get(item.group) ?? [], item]);
	const matches = (to) => to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
	const current = items.filter((item) => matches(item.to)).sort((a, b) => b.to.length - a.to.length)[0]?.to;
	return {
		groups: [...groups].map(([name, entries]) => ({
			name,
			items: entries
		})),
		current
	};
}
// src/components/ui/tooltip.tsx
function Tooltip({ ...props }) {
	return /* @__PURE__ */ jsx(Tooltip$1.Root, {
		"data-slot": "tooltip",
		...props
	});
}
function TooltipTrigger({ ...props }) {
	return /* @__PURE__ */ jsx(Tooltip$1.Trigger, {
		"data-slot": "tooltip-trigger",
		...props
	});
}
function TooltipContent({ className, side = "top", sideOffset = 4, align = "center", alignOffset = 0, children, ...props }) {
	return /* @__PURE__ */ jsx(Tooltip$1.Portal, { children: /* @__PURE__ */ jsx(Tooltip$1.Positioner, {
		align,
		alignOffset,
		side,
		sideOffset,
		className: "isolate z-50",
		children: /* @__PURE__ */ jsxs(Tooltip$1.Popup, {
			"data-slot": "tooltip-content",
			className: cn("z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className),
			...props,
			children: [children, /* @__PURE__ */ jsx(Tooltip$1.Arrow, { className: "z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" })]
		})
	}) });
}
// src/components/kit/theme-switch.tsx
var THEMES = [
	{
		value: "system",
		icon: Monitor
	},
	{
		value: "light",
		icon: Sun
	},
	{
		value: "dark",
		icon: Moon
	}
];
/**
* A Theme row for the visitor's account menu: light, dark, or the device's setting. It is not a menu
* item, so a click changes the theme and keeps the menu open. Give it the inset of the items around it.
*/
function ThemeSwitch({ className, labels }) {
	const { theme, setTheme } = useTheme();
	const text = {
		title: "Theme",
		system: "Match your device",
		light: "Light",
		dark: "Dark",
		...labels
	};
	return /* @__PURE__ */ jsxs("div", {
		"data-kit": "theme-switch",
		className: cn("flex items-center gap-2 text-sm", className),
		children: [
			/* @__PURE__ */ jsx(Palette, { className: "size-4" }),
			text.title,
			/* @__PURE__ */ jsx(Tabs, {
				value: theme,
				onValueChange: (value) => {
					const next = THEMES.find((option) => option.value === value);
					if (next !== void 0) setTheme(next.value);
				},
				className: "ml-auto",
				children: /* @__PURE__ */ jsx(TabsList, { children: THEMES.map((option) => /* @__PURE__ */ jsxs(Tooltip, { children: [/* @__PURE__ */ jsx(TabsTrigger, {
					value: option.value,
					"aria-label": text[option.value],
					render: /* @__PURE__ */ jsx(TooltipTrigger, {}),
					children: /* @__PURE__ */ jsx(option.icon, {})
				}), /* @__PURE__ */ jsx(TooltipContent, { children: text[option.value] })] }, option.value)) })
			})
		]
	});
}
// src/components/kit/initials.ts
/** Up to two initials for an avatar, from a name or an email. Pass the email when the name is empty. */
function initials(name) {
	return (name.includes("@") ? name.slice(0, name.indexOf("@")).split(/[._-]+/) : name.split(/\s+/)).filter((word) => word !== "").slice(0, 2).map((word) => Array.from(word)[0] ?? "").join("").toUpperCase();
}
// src/routes/_app.tsx?tsr-split=component
var NAVIGATION = [
	{
		to: "/administration",
		label: "Validation",
		icon: ClipboardCheck
	},
	{
		to: "/administration/saisie",
		label: "Saisie",
		icon: PenLine
	},
	{
		to: "/administration/actions",
		label: "Actions",
		icon: ListChecks
	},
	{
		to: "/administration/clubs",
		label: "Clubs",
		icon: Users
	},
	{
		to: "/administration/manifestations",
		label: "Manifestations",
		icon: CalendarDays
	}
];
var signOut = createServerFn({ method: "POST" }).handler(createSsrRpc("52dd0d67174cf5f88d00cdf867c6f23d91e3a27bfa210bfa5407654e5c7abe10"));
function AppShell() {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex min-h-svh flex-col",
		children: [
			/* @__PURE__ */ jsx(NavigationProgress, {}),
			/* @__PURE__ */ jsx(SkipLink, { labels: { link: "Aller au contenu" } }),
			/* @__PURE__ */ jsx(Masthead, {}),
			/* @__PURE__ */ jsx("main", {
				id: "main-content",
				tabIndex: -1,
				className: "@container/main mx-auto flex w-full max-w-screen-2xl flex-1 flex-col gap-4 p-4 outline-none md:p-8",
				children: /* @__PURE__ */ jsx(PageOutlet, {})
			})
		]
	});
}
function Masthead() {
	const { pathname } = useLocation();
	const { groups, current } = navGroups(NAVIGATION, useCurrentUser(), pathname);
	const tabs = useRef(null);
	useEffect(() => {
		tabs.current?.querySelector("[data-active]")?.scrollIntoView({
			inline: "nearest",
			block: "nearest"
		});
	}, [current]);
	return /* @__PURE__ */ jsx("header", {
		"data-kit": "app-masthead",
		className: "sticky top-0 z-40 border-b bg-background",
		children: /* @__PURE__ */ jsxs("div", {
			className: "mx-auto flex w-full max-w-screen-2xl flex-wrap items-center gap-x-6 px-4 md:px-8",
			children: [
				/* @__PURE__ */ jsx(Link, {
					to: "/",
					"aria-label": APP_NAME,
					title: APP_NAME,
					className: "flex h-14 min-w-0 items-center gap-3 text-sm",
					children: /* @__PURE__ */ jsx(AppLogo, {
						withName: true,
						size: "lg"
					})
				}),
				/* @__PURE__ */ jsx("nav", {
					ref: tabs,
					"aria-label": "Administration",
					className: "order-last flex w-full items-center gap-1 overflow-x-auto pb-2 max-md:[scrollbar-width:none] md:order-none md:w-auto md:min-w-0 md:flex-1 md:pb-0",
					children: groups.map(({ name, items }, index) => /* @__PURE__ */ jsxs(Fragment, { children: [index > 0 && /* @__PURE__ */ jsx(Separator, {
						orientation: "vertical",
						className: "mx-1"
					}), items.map((item) => /* @__PURE__ */ jsxs(Button, {
						variant: item.to === current ? "secondary" : "ghost",
						"data-active": item.to === current || void 0,
						"aria-current": item.to === current ? "page" : void 0,
						nativeButton: false,
						render: /* @__PURE__ */ jsx(Link, {
							to: item.to,
							activeOptions: { exact: true }
						}),
						className: "shrink-0",
						children: [
							/* @__PURE__ */ jsx(item.icon, {}),
							item.label,
							item.badge !== void 0 && /* @__PURE__ */ jsx(Badge, {
								variant: "outline",
								children: item.badge
							})
						]
					}, item.to))] }, name ?? ""))
				}),
				/* @__PURE__ */ jsx("div", {
					className: "ml-auto",
					children: /* @__PURE__ */ jsx(UserMenu, {})
				})
			]
		})
	});
}
function UserAvatar() {
	const user = useCurrentUser();
	return /* @__PURE__ */ jsxs(Avatar, { children: [/* @__PURE__ */ jsx(AvatarImage, {
		src: user?.avatarUrl ?? void 0,
		alt: ""
	}), /* @__PURE__ */ jsx(AvatarFallback, { children: initials(user?.fullName.trim() || user?.email || "Connecté") })] });
}
function UserMenu() {
	const user = useCurrentUser();
	const submitSignOut = useServerFn(signOut);
	const fullName = user?.fullName.trim();
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		render: /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: "icon-lg",
			"aria-label": "Mon compte"
		}),
		children: /* @__PURE__ */ jsx(UserAvatar, {})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "end",
		sideOffset: 8,
		className: "min-w-56",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-3 px-1.5 py-2",
				children: [/* @__PURE__ */ jsx(UserAvatar, {}), /* @__PURE__ */ jsxs("div", {
					className: "grid min-w-0 flex-1 text-left text-sm leading-tight",
					children: [/* @__PURE__ */ jsx("span", {
						className: "truncate font-medium",
						children: fullName || user?.email || "Connecté"
					}), fullName ? /* @__PURE__ */ jsx("span", {
						className: "truncate text-xs text-muted-foreground",
						children: user?.email
					}) : null]
				})]
			}),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsx(ThemeSwitch, {
				className: "px-1.5",
				labels: {
					title: "Thème",
					system: "Comme mon appareil",
					light: "Clair",
					dark: "Sombre"
				}
			}),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				render: /* @__PURE__ */ jsx(Link, { to: "/" }),
				children: [/* @__PURE__ */ jsx(Globe, {}), "Voir le site public"]
			}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => void submitSignOut(),
				children: [/* @__PURE__ */ jsx(LogOut, {}), "Se déconnecter"]
			})
		]
	})] });
}
export { AppShell as component };
