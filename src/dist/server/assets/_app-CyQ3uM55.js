import { t as createServerRpc } from "./createServerRpc-BiUIk5DC.js";
import { redirect } from "@tanstack/react-router";
import { r as createServerFn } from "../server.js";
import { r as auth } from "./server-C6W9B2zZ.js";
// src/routes/_app.tsx?tss-serverfn-split
var signOut_createServerFn_handler = createServerRpc({
	id: "52dd0d67174cf5f88d00cdf867c6f23d91e3a27bfa210bfa5407654e5c7abe10",
	name: "signOut",
	filename: "src/routes/_app.tsx"
}, (opts) => signOut.__executeServer(opts));
var signOut = createServerFn({ method: "POST" }).handler(signOut_createServerFn_handler, async () => {
	await auth.signOut();
	throw redirect({
		to: "/login",
		search: { signedOut: true }
	});
});
export { signOut_createServerFn_handler };
