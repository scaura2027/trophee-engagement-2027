import "../lib/rsbuild.types.mjs";
import { RsbuildPlugin } from "@rsbuild/core";
import { Nitro, NitroConfig } from "./types/index.mjs";
interface NitroRsbuildPluginConfig extends NitroConfig {
  /**
   * Existing Nitro instance to use instead of creating one (for frameworks that create Nitro themselves).
   */
  _nitro?: Nitro;
}
/**
 * API exposed by the `nitro` Rsbuild plugin, for frameworks building on Nitro:
 * `api.useExposed<NitroRsbuildPluginAPI>("nitro")`.
 */
interface NitroRsbuildPluginAPI {
  /**
   * The Nitro instance, available once the `modifyRsbuildConfig` hook of Nitro has run.
   *
   * In development, `nitro.routing.hasRoute(method, url)` also matches dev handlers, dev proxies
   * and public asset dirs without fallthrough.
   */
  readonly nitro: Nitro | undefined;
}
/**
 * Rsbuild plugin adding a `nitro` environment to the Rsbuild app, building the Nitro server with
 * the (experimental) `rspack` builder config.
 */
export declare function nitro(pluginConfig?: NitroRsbuildPluginConfig): RsbuildPlugin;
export type { NitroRsbuildPluginAPI, NitroRsbuildPluginConfig };