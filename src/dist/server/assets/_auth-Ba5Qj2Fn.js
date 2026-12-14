import { a as AuthSettingsProvider } from "./dist-C4oo2NuT.js";
import { t as AuthShell } from "./AuthShell-CTEYvWRW.js";
import { n as PageOutlet, t as NavigationProgress } from "./navigation-progress-zpFgp4am.js";
import { F as Route } from "./router-CmC-uskV.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/routes/_auth.tsx?tsr-split=component
function AuthLayout() {
	const authSettings = Route.useLoaderData();
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(NavigationProgress, {}), /* @__PURE__ */ jsx(AuthShell, { children: /* @__PURE__ */ jsx(AuthSettingsProvider, {
		value: authSettings,
		children: /* @__PURE__ */ jsx(PageOutlet, {})
	}) })] });
}
export { AuthLayout as component };
