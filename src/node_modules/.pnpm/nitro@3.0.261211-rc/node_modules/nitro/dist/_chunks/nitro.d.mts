import { Nitro } from "../types/index.mjs";
export interface DeployOptions {
  /** Extra arguments appended to the deploy command. */
  args?: string[];
}
export declare function deploy(nitro: Nitro, opts?: DeployOptions): Promise<void>;