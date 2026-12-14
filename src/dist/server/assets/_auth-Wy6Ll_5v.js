import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import { J as Button, c as StatusCard } from "./auth-HUkcmkAF.js";
import { t as AuthShell } from "./AuthShell-CTEYvWRW.js";
import { jsx } from "react/jsx-runtime";
// src/routes/_auth.tsx?tsr-split=notFoundComponent
function AuthNotFound() {
	return /* @__PURE__ */ jsx(AuthShell, { children: /* @__PURE__ */ jsx(StatusCard, {
		icon: /* @__PURE__ */ jsx(Compass, {}),
		title: "Page not found",
		description: "This page may have moved or never existed",
		children: /* @__PURE__ */ jsx(Button, {
			className: "w-full",
			nativeButton: false,
			render: /* @__PURE__ */ jsx(Link, { to: "/" }),
			children: "Go to home page"
		})
	}) });
}
export { AuthNotFound as notFoundComponent };
