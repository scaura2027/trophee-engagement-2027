import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import { r as auth } from "./server-C6W9B2zZ.js";
// src/routes/_auth/forgot-password.tsx?tss-serverfn-split
var sendResetLink_createServerFn_handler = createServerRpc({
	id: "414aa842ed7914b893d92c734d81e833f9ab01800c24cb8dc8313aac4942623b",
	name: "sendResetLink",
	filename: "src/routes/_auth/forgot-password.tsx"
}, (opts) => sendResetLink.__executeServer(opts));
var sendResetLink = createServerFn({ method: "POST" }).validator(z.object({ email: z.string() })).handler(sendResetLink_createServerFn_handler, async ({ data }) => {
	const result = await auth.requestPasswordReset(data);
	if (!result.success) switch (result.error.code) {
		case "tooManyAttempts": return { message: "Trop de tentatives. Réessayez dans quelques minutes." };
		case "invalidDetails": return { message: "Adresse email invalide." };
		default: return { message: "Impossible d'envoyer le lien. Réessayez." };
	}
	return { message: null };
});
export { sendResetLink_createServerFn_handler };
