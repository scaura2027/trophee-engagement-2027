import { defineCommand } from "../../_libs/citty.mjs";
import { loadOptions } from "../../_chunks/nitro.mjs";
import { consola, resolve } from "../../_build/common.mjs";
import { listTasks } from "../../_chunks/nitro4.mjs";
var list_default = defineCommand({
	meta: {
		name: "list",
		description: "List available tasks (experimental)"
	},
	args: { dir: {
		type: "string",
		description: "project root directory"
	} },
	async run({ args }) {
		const cwd = resolve(args.dir || args.cwd || ".");
		const options = await loadOptions({ rootDir: cwd }).catch(() => void 0);
		const tasks = await listTasks({
			cwd,
			buildDir: options?.buildDir || ".nitro"
		});
		for (const [name, task] of Object.entries(tasks)) consola.log(` - \`${name}\`${task.meta?.description ? ` - ${task.meta.description}` : ""}`);
	}
});
export { list_default as default };
