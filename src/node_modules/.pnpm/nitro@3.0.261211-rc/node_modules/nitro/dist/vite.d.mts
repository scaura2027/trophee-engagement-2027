import "vite/client";
import "../lib/vite.types.mjs";
import { Plugin } from "vite";
import { Nitro, NitroConfig, NitroModule, ViteServiceConfig } from "./types/index.mjs";
declare module "vite" {
  interface UserConfig {
    /**
     * Nitro Vite Plugin options.
     */
    nitro?: NitroConfig;
  }
  interface Plugin {
    nitro?: NitroModule;
  }
}
interface NitroPluginConfig extends NitroConfig {
  /**
   * Existing Nitro instance to use instead of creating one (for frameworks that create Nitro themselves).
   */
  _nitro?: Nitro;
}
/**
 * API of the `nitro` Vite plugin, for frameworks building on Nitro:
 * `config.plugins.find((p) => p.name === "nitro")?.api`.
 */
interface NitroVitePluginAPI {
  /**
   * The Nitro instance, available once the Vite `config` hook of Nitro has run.
   *
   * In development, `nitro.routing.hasRoute(method, url)` also matches dev handlers, dev proxies
   * and public asset dirs without fallthrough, and never matches what the Vite dev server serves
   * itself (`/@vite/`, `/@fs/` and `/@id/` paths, middleware mounted on a route).
   */
  readonly nitro: Nitro | undefined;
}
export declare function nitro(pluginConfig?: NitroPluginConfig): Plugin[];
export type { NitroPluginConfig, NitroVitePluginAPI, ViteServiceConfig };