import { Y as cn } from "./auth-HUkcmkAF.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/kit/page-header.tsx
/**
* The heading a page opens with, and the actions beside it: the Add button, a view toggle. One place
* for the look of every page's header, so a page never spells the classes out itself.
*/
function PageHeader({ title, description, className, children }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-kit": "page-header",
		className: cn("flex flex-wrap items-end justify-between gap-3 pb-1", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "space-y-1",
			children: [/* @__PURE__ */ jsx("h1", {
				className: "text-2xl font-semibold tracking-tight",
				children: title
			}), description === void 0 ? null : /* @__PURE__ */ jsx("p", {
				className: "text-sm text-muted-foreground",
				children: description
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "flex flex-wrap items-center gap-2",
			children
		})]
	});
}
export { PageHeader as t };
