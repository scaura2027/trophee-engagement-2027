import { d as getLogo } from "./context-CwKR0ONu.js";
import "./dist-C4oo2NuT.js";
import { X as APP_NAME, Y as cn } from "./auth-HUkcmkAF.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { TrophyIcon as lucide_react_default } from "lucide-react";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/logo-icon.js
/**
* The Lucide icon `logo.icon` in softr.json names, or "layers" when Lucide has none by that name.
* It is picked when the app builds, so it renders on the server and only that icon ships.
*/
var LogoIcon = lucide_react_default;
// src/components/AppLogo.tsx
/**
* The app's logo, as `logo` in softr.json sets it, and the app's name, `APP_NAME`. Every place that shows
* the brand renders this and nothing beside it: no tile, no icon, no name of its own. The theme picks the
* colours. On the sidebar, the name hides while the sidebar is collapsed to icons.
*/
function AppLogo({ surface = "page", withName = false, size = "md", className }) {
	const logo = getLogo();
	const { square, horizontal } = logo.source === "image" ? logo.image : {};
	const look = SURFACES[surface];
	const mark = (alt) => square ? /* @__PURE__ */ jsx(Picture, {
		file: square,
		alt,
		surface,
		className: cn("shrink-0 object-contain", SQUARES[size])
	}) : /* @__PURE__ */ jsx(Icon, {
		label: alt,
		className: cn(SQUARES[size], look.icon)
	});
	let brand;
	if (!withName) brand = mark(APP_NAME);
	else if (horizontal === void 0) brand = /* @__PURE__ */ jsxs(Fragment, { children: [mark(""), /* @__PURE__ */ jsx("span", {
		className: cn("truncate font-medium", look.name, surface === "sidebar" && "group-data-[collapsible=icon]:hidden"),
		children: APP_NAME
	})] });
	else {
		const wide = /* @__PURE__ */ jsx(Picture, {
			file: horizontal,
			alt: APP_NAME,
			surface,
			className: cn("w-auto max-w-full object-contain", HEIGHTS[size])
		});
		brand = surface === "page" ? wide : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
			className: "contents group-data-[collapsible=icon]:hidden",
			children: wide
		}), /* @__PURE__ */ jsx("span", {
			className: "hidden group-data-[collapsible=icon]:contents",
			children: mark(APP_NAME)
		})] });
	}
	return /* @__PURE__ */ jsx("span", {
		"data-kit": "app-logo",
		className: cn("flex min-w-0 max-w-full items-center gap-2", className),
		children: brand
	});
}
/** The image for light backgrounds, and the one for dark backgrounds when there is one. The theme shows one of the two. */
function Picture({ file, alt, surface, className }) {
	if (file.onDark === void 0) return /* @__PURE__ */ jsx("img", {
		src: file.onLight,
		alt,
		className
	});
	const look = SURFACES[surface];
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("img", {
		src: file.onLight,
		alt,
		className: cn(className, look.onLight)
	}), /* @__PURE__ */ jsx("img", {
		src: file.onDark,
		alt,
		className: cn(className, look.onDark)
	})] });
}
/** The logo's icon at the full height of its box. */
function Icon({ label, className }) {
	return /* @__PURE__ */ jsx("span", {
		role: label ? "img" : void 0,
		"aria-label": label || void 0,
		"aria-hidden": label ? void 0 : true,
		className: cn("shrink-0", className),
		children: /* @__PURE__ */ jsx(LogoIcon, {
			"aria-hidden": true,
			className: "size-full!"
		})
	});
}
var SURFACES = {
	page: {
		icon: "text-primary",
		name: "text-foreground",
		onLight: "[display:var(--page-logo-on-light,block)]",
		onDark: "[display:var(--page-logo-on-dark,none)]"
	},
	sidebar: {
		icon: "text-sidebar-primary",
		name: "text-sidebar-foreground",
		onLight: "[display:var(--sidebar-logo-on-light,block)]",
		onDark: "[display:var(--sidebar-logo-on-dark,none)]"
	}
};
var SQUARES = {
	sm: "size-5",
	md: "size-6",
	lg: "size-8"
};
var HEIGHTS = {
	sm: "h-5",
	md: "h-6",
	lg: "h-8"
};
export { AppLogo as t };
