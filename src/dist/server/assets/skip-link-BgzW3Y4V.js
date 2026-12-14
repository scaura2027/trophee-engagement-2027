import { Y as cn } from "./auth-HUkcmkAF.js";
import { jsx } from "react/jsx-runtime";
// src/components/kit/skip-link.tsx
/**
* The first element of a layout, for keyboard visitors. It shows only on focus and jumps past the
* header or the sidebar to the element with the id `main-content`. Put that id on the layout's `main`,
* with `tabIndex={-1}`, so the focus moves there too.
*/
function SkipLink({ className, labels }) {
	const text = {
		link: "Skip to content",
		...labels
	};
	return /* @__PURE__ */ jsx("a", {
		"data-kit": "skip-link",
		href: "#main-content",
		className: cn("sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:shadow-md focus:ring-2 focus:ring-ring", className),
		children: text.link
	});
}
export { SkipLink as t };
