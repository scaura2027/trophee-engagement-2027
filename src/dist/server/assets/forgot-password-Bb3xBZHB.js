import { v as createSsrRpc } from "./dist-C4oo2NuT.js";
import { useActionState } from "react";
import { Link } from "@tanstack/react-router";
import { r as createServerFn } from "../server.js";
import { A as FieldError, D as Input, J as Button, M as FieldLabel, O as Field, Z as useServerFn, b as Spinner, c as StatusCard, j as FieldGroup, t as AuthCard } from "./auth-HUkcmkAF.js";
import { MailCheck } from "lucide-react";
import { z } from "zod";
import { P as Route } from "./router-CmC-uskV.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/routes/_auth/forgot-password.tsx?tsr-split=component
var sendResetLink = createServerFn({ method: "POST" }).validator(z.object({ email: z.string() })).handler(createSsrRpc("414aa842ed7914b893d92c734d81e833f9ab01800c24cb8dc8313aac4942623b"));
function ForgotPassword() {
	const { email } = Route.useSearch();
	const submit = useServerFn(sendResetLink);
	const [state, action, pending] = useActionState(async (_previous, fields) => {
		const typed = String(fields.get("email"));
		const answer = await submit({ data: { email: typed } });
		if (answer.message !== null) return {
			sent: null,
			error: answer.message
		};
		return {
			sent: typed,
			error: null
		};
	}, {
		sent: null,
		error: null
	});
	if (state.sent !== null) return /* @__PURE__ */ jsx(StatusCard, {
		icon: /* @__PURE__ */ jsx(MailCheck, {}),
		title: "Vérifiez votre boîte mail",
		description: `Si un compte existe pour ${state.sent}, un lien pour choisir votre mot de passe vient de lui être envoyé.`,
		children: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			className: "w-full",
			nativeButton: false,
			render: /* @__PURE__ */ jsx(Link, { to: "/login" }),
			children: "Retour à la connexion"
		})
	});
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Définir mon mot de passe",
		description: "Indiquez votre adresse email : nous vous envoyons un lien pour choisir votre mot de passe.",
		children: /* @__PURE__ */ jsx("form", {
			action,
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
				/* @__PURE__ */ jsxs(Field, {
					"data-invalid": state.error ? true : void 0,
					children: [
						/* @__PURE__ */ jsx(FieldLabel, {
							htmlFor: "email",
							children: "Adresse email"
						}),
						/* @__PURE__ */ jsx(Input, {
							id: "email",
							name: "email",
							type: "email",
							defaultValue: email,
							autoComplete: "email",
							autoFocus: true,
							"aria-invalid": state.error ? true : void 0,
							required: true
						}),
						/* @__PURE__ */ jsx(FieldError, { children: state.error })
					]
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					disabled: pending,
					children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Envoyer le lien"]
				}),
				/* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					nativeButton: false,
					render: /* @__PURE__ */ jsx(Link, { to: "/login" }),
					children: "Retour à la connexion"
				})
			] })
		})
	});
}
export { ForgotPassword as component };
