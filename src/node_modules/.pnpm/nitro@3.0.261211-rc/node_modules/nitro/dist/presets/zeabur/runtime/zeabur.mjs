import "#nitro/virtual/polyfills";
import { toNodeHandler } from "srvx/node";
import { useNitroApp } from "nitro/app";
var zeabur_default = toNodeHandler(useNitroApp().fetch);
export { zeabur_default as default };
