import { z } from "zod";

//#region src/auth/user.ts
const userSchema = z.object({
	id: z.string(),
	email: z.string(),
	fullName: z.string(),
	userGroupIds: z.array(z.string()),
	avatarUrl: z.string().nullable().default(null),
	avatarEditable: z.boolean().default(false),
	properties: z.record(z.string(), z.unknown())
});

//#endregion
export { userSchema };