import { useState } from "react";
import { a as LinkExpiredCard, l as UserLimitCard, o as SecondFactorStep, p as useGoToReturnPath, s as SetPasswordStep } from "./auth-HUkcmkAF.js";
import { M as Route } from "./router-CmC-uskV.js";
import { jsx } from "react/jsx-runtime";
// src/routes/_auth/reset-password.tsx?tsr-split=component
function ResetPassword() {
	const { token } = Route.useSearch();
	const onSignedIn = useGoToReturnPath();
	const [step, setStep] = useState(Route.useLoaderData());
	switch (step.name) {
		case "expired": return /* @__PURE__ */ jsx(LinkExpiredCard, {
			title: "Ce lien a expiré",
			action: {
				label: "Recevoir un nouveau lien",
				to: "/forgot-password"
			}
		});
		case "password": return /* @__PURE__ */ jsx(SetPasswordStep, {
			title: "Définir un mot de passe",
			token,
			email: step.email,
			onExpired: () => setStep({ name: "expired" }),
			onSignedIn,
			onSecondFactor: (opensOn) => setStep({
				name: "secondFactor",
				opensOn
			})
		});
		case "userLimitReached": return /* @__PURE__ */ jsx(UserLimitCard, {});
		case "secondFactor": return /* @__PURE__ */ jsx(SecondFactorStep, { opensOn: step.opensOn });
	}
}
export { ResetPassword as component };
