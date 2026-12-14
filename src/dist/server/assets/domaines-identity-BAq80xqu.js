import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { J as Button } from "./auth-HUkcmkAF.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/domaines-identity.tsx
var IDENTITY_KEY = "trophee-identite";
var IdentitySchema = z.object({
	type: z.enum(["club", "manifestation"]),
	id: z.string(),
	name: z.string()
});
function readIdentity() {
	try {
		const parsed = IdentitySchema.safeParse(JSON.parse(window.localStorage.getItem(IDENTITY_KEY) ?? "null"));
		return parsed.success ? parsed.data : null;
	} catch {
		return null;
	}
}
/**
* The identity picked on /selection. Undefined until the browser has read it, null when none is stored,
* and then the visitor goes to /selection.
*/
function useTropheeIdentity() {
	const navigate = useNavigate();
	const [identity, setIdentity] = useState(void 0);
	useEffect(() => {
		const stored = readIdentity();
		setIdentity(stored);
		if (stored === null) navigate({ to: "/selection" });
	}, [navigate]);
	return identity;
}
/** The line at the top of the page: who the visitor files for, and a way to change it. */
function IdentityBar({ identity }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-wrap items-center justify-between gap-2 border-b py-3",
		children: [/* @__PURE__ */ jsxs("p", {
			className: "text-sm",
			children: [
				"Vous déposez pour :",
				" ",
				/* @__PURE__ */ jsx("span", {
					className: "font-semibold",
					children: identity.name
				})
			]
		}), /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			size: "sm",
			nativeButton: false,
			render: /* @__PURE__ */ jsx(Link, { to: "/selection" }),
			children: "Changer"
		})]
	});
}
export { useTropheeIdentity as n, IdentityBar as t };
