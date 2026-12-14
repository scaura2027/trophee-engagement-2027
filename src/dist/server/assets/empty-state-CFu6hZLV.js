import { H as Card, U as CardContent, _ as EmptyDescription, g as EmptyContent, h as Empty, v as EmptyHeader, y as EmptyTitle } from "./auth-HUkcmkAF.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/kit/empty-state.tsx
/**
* What a page shows in place of rows it has none of: a line naming what is missing, one on what to do,
* and at most one action under them.
*/
function EmptyState({ title, description, className, children }) {
	return /* @__PURE__ */ jsx(Card, {
		"data-kit": "empty-state",
		className,
		children: /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs(Empty, { children: [/* @__PURE__ */ jsxs(EmptyHeader, { children: [/* @__PURE__ */ jsx(EmptyTitle, { children: title }), description === void 0 ? null : /* @__PURE__ */ jsx(EmptyDescription, { children: description })] }), children === void 0 ? null : /* @__PURE__ */ jsx(EmptyContent, { children })] }) })
	});
}
export { EmptyState as t };
