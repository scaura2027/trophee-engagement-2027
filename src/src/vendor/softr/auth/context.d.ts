import { User } from "./user.js";
import { Formatting } from "../formatting.js";
import { Permissions } from "./permissions.js";

//#region src/auth/context.d.ts
/** Who the visitor is and what they may do, for one request. */
type Session = {
  /** The visitor, or `null` when signed out. */
  user: User | null;
  /**
   * The visitor's global data restrictions. An escape hatch; the SDK already checks them.
   * @deprecated Always empty.
   */
  permissions: Permissions;
};
/**
 * The route context the root route publishes — see `getSoftrContext`. The
 * session, and how this request formats dates and numbers.
 */
type SoftrContext = Session & {
  /** Read it with `useFormatting()`. */
  formatting: Formatting;
  /** True when the app runs as a template's live demo. Read it with `useIsTemplateDemo()`. */
  templateDemo?: boolean;
  /** The address the visitor opened the app at, like `https://acme.com`. Unset before the first request. */
  origin?: string;
};
//#endregion
export { SoftrContext };