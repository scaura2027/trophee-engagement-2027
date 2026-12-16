import { HTTPError, HTTPEvent } from "h3";
import { InternalHandlerResponse } from "./utils.mjs";
import { NitroErrorHandler } from "nitro/types";
import { loadStackTrace } from "../../_chunks/_stack.mjs";
declare const errorHandler: NitroErrorHandler;
export declare function defaultHandler(error: HTTPError, event: HTTPEvent, opts?: {
  silent?: boolean;
  json?: boolean;
}): Promise<InternalHandlerResponse>;
export { errorHandler as default, loadStackTrace };