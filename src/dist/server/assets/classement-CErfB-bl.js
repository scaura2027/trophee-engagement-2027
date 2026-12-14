import { z } from "zod";
import { t as EmptyState } from "./empty-state-CFu6hZLV.js";
import { jsx } from "react/jsx-runtime";
// src/routes/_public/_section/classement/index.tsx?tsr-split=errorComponent
z.object({
	type: z.enum(["club", "manifestation"]),
	id: z.string(),
	name: z.string()
});
var SplitErrorComponent = () => /* @__PURE__ */ jsx(EmptyState, {
	title: "Classement indisponible",
	description: "Le classement n'a pas pu être chargé. Réessayez dans un instant."
});
export { SplitErrorComponent as errorComponent };
