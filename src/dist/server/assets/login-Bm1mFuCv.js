import { g as toReturnPath, h as ssoSignInHref, u as useAuthSettings, v as createSsrRpc } from "./dist-C4oo2NuT.js";
import { useActionState, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { r as createServerFn } from "../server.js";
import { A as FieldError, D as Input, J as Button, M as FieldLabel, N as FieldSeparator, O as Field, Z as useServerFn, b as Spinner, i as GoogleButton, j as FieldGroup, k as FieldDescription, n as CodeField, o as SecondFactorStep, p as useGoToReturnPath, r as EmailLine, t as AuthCard } from "./auth-HUkcmkAF.js";
import { z } from "zod";
import { N as Route } from "./router-CmC-uskV.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/routes/_auth/login.tsx?tsr-split=component
var signIn = createServerFn({ method: "POST" }).validator(z.object({
	email: z.string(),
	password: z.string()
})).handler(createSsrRpc("b77d428d3ffb3af513f6c0d5c188af715f8b68142f5a1afee75bd44d9cea4b17"));
var findSignInStep = createServerFn({ method: "POST" }).validator(z.object({ email: z.string() })).handler(createSsrRpc("0ab8aa0a43bd6fc9f06724899ec27a9022b949f19e26a400874882e8a7cf6d18"));
var sendSignInCode = createServerFn({ method: "POST" }).validator(z.object({ email: z.string() })).handler(createSsrRpc("a3eb1681669b00be0f00a2375da8640162126b7eb5d8b30e427a13dc1dab84bb"));
var signInWithCode = createServerFn({ method: "POST" }).validator(z.object({
	email: z.string(),
	code: z.string()
})).handler(createSsrRpc("2d71f795c3d5309c48d2f7e81a1415e3ab15ea86f4afc0973b9e5e4ee84fe8fb"));
var verifyEmailCode = createServerFn({ method: "POST" }).validator(z.object({ code: z.string() })).handler(createSsrRpc("f8e954da5140349bb1251c4d471e89adf8535d1baa53f3a4957ff1d74d172794"));
var resendEmailCode = createServerFn({ method: "POST" }).handler(createSsrRpc("205c88cb3ab228979e6bc435eada31bd27ca639b66f2453b09b399d40971a98f"));
function Login() {
	const options = useAuthSettings();
	const navigate = useNavigate();
	const search = Route.useSearch();
	const [opensOn, setOpensOn] = useState(null);
	const [codeAsked, setCodeAsked] = useState(false);
	const step = opensOn ? {
		name: "secondFactor",
		opensOn
	} : search.step && search.email ? {
		name: search.step,
		email: search.email
	} : {
		name: "email",
		email: search.email
	};
	const goTo = (name, email) => navigate({
		to: "/login",
		search: (previous) => ({
			...previous,
			step: name === "email" ? void 0 : name,
			email
		})
	});
	const askForCode = (email) => {
		setCodeAsked(true);
		goTo("code", email);
	};
	const onSignedIn = useGoToReturnPath();
	switch (step.name) {
		case "email": return /* @__PURE__ */ jsx(EmailStep, {
			email: step.email,
			onContinue: (email, next) => goTo(next, email),
			onSignedIn,
			onSecondFactor: setOpensOn
		});
		case "password": return /* @__PURE__ */ jsx(PasswordStep, {
			email: step.email,
			onChangeEmail: () => goTo("email", step.email),
			onUseCode: options.emailCode ? () => askForCode(step.email) : void 0,
			onEmailCode: () => goTo("emailCode", step.email),
			onSignedIn,
			onSecondFactor: setOpensOn
		});
		case "emailCode": return /* @__PURE__ */ jsx(EmailCodeStep, {
			email: step.email,
			onChangeEmail: () => goTo("email", step.email),
			onStartOver: () => goTo("password", step.email),
			onSignedIn,
			onSecondFactor: setOpensOn
		});
		case "code": return /* @__PURE__ */ jsx(CodeStep, {
			email: step.email,
			sendOnOpen: codeAsked,
			onChangeEmail: () => goTo("email", step.email),
			onUsePassword: options.password ? () => goTo("password", step.email) : void 0,
			onSignedIn,
			onSecondFactor: setOpensOn
		});
		case "secondFactor": return /* @__PURE__ */ jsx(SecondFactorStep, { opensOn: step.opensOn });
	}
}
function EmailStep({ email: typed, onContinue, onSignedIn, onSecondFactor }) {
	const options = useAuthSettings();
	const location = useLocation();
	const { prefill_email } = Route.useSearch();
	const email = options.password || options.emailCode;
	const find = useServerFn(findSignInStep);
	const send = useServerFn(sendSignInCode);
	const [error, action, pending] = useActionState(async (_previous, fields) => {
		const typedEmail = String(fields.get("email"));
		const answer = await find({ data: { email: typedEmail } });
		if (answer.message !== null) return {
			...answer,
			email: typedEmail
		};
		if (answer.step === "code") {
			const sent = await send({ data: { email: typedEmail } });
			if (sent.message !== null) return {
				email: typedEmail,
				message: sent.message
			};
		}
		onContinue(typedEmail, answer.step);
		return null;
	}, null);
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Administration",
		description: "Connectez-vous avec le compte Administrateur Ligue",
		children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
			options.sso ? /* @__PURE__ */ jsx(Field, { children: /* @__PURE__ */ jsx(Button, {
				variant: "outline",
				nativeButton: false,
				render: /* @__PURE__ */ jsx("a", { href: ssoSignInHref(toReturnPath(location).href) }),
				children: "Continue with SSO"
			}) }) : null,
			options.google ? /* @__PURE__ */ jsx(GoogleButton, {
				clientId: options.google.clientId,
				onSignedIn,
				onSecondFactor
			}) : null,
			(options.google || options.sso) && email ? /* @__PURE__ */ jsx(FieldSeparator, {
				className: "*:data-[slot=field-separator-content]:bg-card",
				children: "Or continue with email"
			}) : null,
			email ? /* @__PURE__ */ jsx("form", {
				action,
				children: /* @__PURE__ */ jsxs(FieldGroup, { children: [/* @__PURE__ */ jsxs(Field, {
					"data-invalid": error ? true : void 0,
					children: [
						/* @__PURE__ */ jsx(FieldLabel, {
							htmlFor: "email",
							children: "Adresse email"
						}),
						/* @__PURE__ */ jsx(Input, {
							id: "email",
							name: "email",
							type: "email",
							defaultValue: error?.email ?? typed ?? prefill_email,
							placeholder: "vous@exemple.fr",
							autoComplete: "email",
							"aria-invalid": error ? true : void 0,
							required: true
						}),
						/* @__PURE__ */ jsx(FieldError, { children: error?.message }),
						error?.setPassword ? /* @__PURE__ */ jsx(FieldDescription, { children: /* @__PURE__ */ jsx(Link, {
							to: "/forgot-password",
							search: { email: error.email },
							children: "Définir mon mot de passe"
						}) }) : null
					]
				}), /* @__PURE__ */ jsxs(Button, {
					type: "submit",
					disabled: pending,
					children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Continuer"]
				})] })
			}) : null
		] })
	});
}
function PasswordStep({ email, onChangeEmail, onUseCode, onEmailCode, onSignedIn, onSecondFactor }) {
	const submit = useServerFn(signIn);
	const [error, action, pending] = useActionState(async (_previous, fields) => {
		const answer = await submit({ data: {
			email,
			password: String(fields.get("password"))
		} });
		if (answer.message !== null) return answer.message;
		if (answer.outcome.status === "authenticatorRequired") onSecondFactor(answer.outcome.step);
		else if (answer.outcome.status === "emailCodeRequired") onEmailCode();
		else await onSignedIn();
		return null;
	}, null);
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Votre mot de passe",
		description: "Connectez-vous à l’administration",
		children: /* @__PURE__ */ jsx("form", {
			action,
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
				/* @__PURE__ */ jsx(EmailLine, {
					email,
					onChange: onChangeEmail
				}),
				/* @__PURE__ */ jsxs(Field, {
					"data-invalid": error ? true : void 0,
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ jsx(FieldLabel, {
								htmlFor: "password",
								children: "Mot de passe"
							}), /* @__PURE__ */ jsx(Link, {
								to: "/forgot-password",
								search: (previous) => ({
									...previous,
									email
								}),
								className: "ml-auto text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline",
								children: "Mot de passe oublié ?"
							})]
						}),
						/* @__PURE__ */ jsx(Input, {
							id: "password",
							name: "password",
							type: "password",
							autoComplete: "current-password",
							autoFocus: true,
							"aria-invalid": error ? true : void 0,
							required: true
						}),
						/* @__PURE__ */ jsx(FieldError, { children: error })
					]
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					disabled: pending,
					children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Se connecter"]
				}),
				onUseCode ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(FieldSeparator, {
					className: "*:data-[slot=field-separator-content]:bg-card",
					children: "Or"
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					onClick: onUseCode,
					children: "Recevoir un code par email"
				})] }) : null
			] })
		})
	});
}
function CodeStep({ email, sendOnOpen, onChangeEmail, onUsePassword, onSignedIn, onSecondFactor }) {
	const send = useServerFn(sendSignInCode);
	const submit = useServerFn(signInWithCode);
	const sent = useRef(false);
	const [sendError, setSendError] = useState(null);
	const [error, action, pending] = useActionState(async (_previous, fields) => {
		const answer = await submit({ data: {
			email,
			code: String(fields.get("code"))
		} });
		if (answer.message !== null) return answer.message;
		if (answer.outcome.status === "authenticatorRequired") onSecondFactor(answer.outcome.step);
		else await onSignedIn();
		return null;
	}, null);
	useEffect(() => {
		if (!sendOnOpen || sent.current) return;
		sent.current = true;
		send({ data: { email } }).then((answer) => setSendError(answer.message));
	}, [
		send,
		email,
		sendOnOpen
	]);
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Check your email",
		description: "Enter the code we sent to your email",
		children: /* @__PURE__ */ jsx("form", {
			action,
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
				/* @__PURE__ */ jsx(EmailLine, {
					email,
					onChange: onChangeEmail
				}),
				/* @__PURE__ */ jsx(CodeField, {
					error: error ?? sendError ?? void 0,
					onResend: () => send({ data: { email } })
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					disabled: pending,
					children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Se connecter"]
				}),
				onUsePassword ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(FieldSeparator, {
					className: "*:data-[slot=field-separator-content]:bg-card",
					children: "Or"
				}), /* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					onClick: onUsePassword,
					children: "Use my password instead"
				})] }) : null
			] })
		})
	});
}
function EmailCodeStep({ email, onChangeEmail, onStartOver, onSignedIn, onSecondFactor }) {
	const submit = useServerFn(verifyEmailCode);
	const resend = useServerFn(resendEmailCode);
	const [error, setError] = useState(null);
	const [, action, pending] = useActionState(async (_previous, fields) => {
		const answer = await submit({ data: { code: String(fields.get("code")) } });
		setError(answer.message);
		if (answer.message !== null) return null;
		if (answer.outcome.status === "authenticatorRequired") onSecondFactor(answer.outcome.step);
		else await onSignedIn();
		return null;
	}, null);
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Check your email",
		description: "Enter the code we sent to confirm it's you",
		children: /* @__PURE__ */ jsx("form", {
			action,
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
				/* @__PURE__ */ jsx(EmailLine, {
					email,
					onChange: onChangeEmail
				}),
				/* @__PURE__ */ jsx(CodeField, {
					error: error ?? void 0,
					onResend: () => resend().then((answer) => setError(answer.message)).catch(() => setError("Impossible d’envoyer le code. Réessayez."))
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					disabled: pending,
					children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Verify"]
				}),
				/* @__PURE__ */ jsx(FieldSeparator, {
					className: "*:data-[slot=field-separator-content]:bg-card",
					children: "Or"
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					onClick: onStartOver,
					children: "Sign in again"
				})
			] })
		})
	});
}
export { Login as component };
