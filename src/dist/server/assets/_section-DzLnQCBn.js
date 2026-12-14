import { Outlet } from "@tanstack/react-router";
import { jsx } from "react/jsx-runtime";
// src/routes/_public/_section.tsx?tsr-split=component
/** The frame every public section shares, under the public header: the landing page's measure. */
function Section() {
	return /* @__PURE__ */ jsx("div", {
		className: "mx-auto w-full max-w-6xl px-4 py-8",
		children: /* @__PURE__ */ jsx(Outlet, {})
	});
}
export { Section as component };
