import { defineCommand } from "../../_libs/citty.mjs";
import { createNitro } from "../../_chunks/nitro.mjs";
import { build, consola, copyPublicAssets, getBuildInfo, prepare, resolve } from "../../_build/common.mjs";
import { deploy, prerender } from "../../_chunks/nitro4.mjs";
import { buildArgs } from "./build.mjs";
var deploy_default = defineCommand({
	meta: {
		name: "deploy",
		description: "Build and deploy nitro project for production"
	},
	args: {
		...buildArgs,
		prebuilt: {
			type: "boolean",
			description: "Skip the build step and deploy the existing build"
		}
	},
	async run({ args, rawArgs }) {
		const rootDir = resolve(args.dir || args._dir || ".");
		let preset = args.preset;
		let envName = args.envName;
		let outputDir;
		let savedDeployCommand;
		if (args.prebuilt) {
			const lastBuild = await getBuildInfo({ rootDir });
			if (!lastBuild.buildInfo) {
				consola.error("No build info found, cannot deploy.");
				process.exit(1);
			}
			if (preset && preset !== lastBuild.buildInfo.preset) consola.warn(`Ignoring \`--preset ${preset}\` and using \`${lastBuild.buildInfo.preset}\` from the existing build.`);
			preset = lastBuild.buildInfo.preset;
			if (lastBuild.buildInfo.envName) {
				if (envName && envName !== lastBuild.buildInfo.envName) consola.warn(`Ignoring \`--envName ${envName}\` and using \`${lastBuild.buildInfo.envName}\` from the existing build.`);
				envName = lastBuild.buildInfo.envName;
			}
			outputDir = lastBuild.outputDir;
			savedDeployCommand = lastBuild.buildInfo.commands?.deploy;
		}
		const nitro = await createNitro({
			rootDir,
			dev: false,
			minify: args.minify,
			preset,
			builder: args.builder,
			output: outputDir ? { dir: outputDir } : void 0,
			commands: savedDeployCommand ? { deploy: savedDeployCommand } : void 0
		}, {
			compatibilityDate: args.compatibilityDate,
			c12: { envName }
		});
		const extraArgs = rawArgs.includes("--") ? rawArgs.slice(rawArgs.indexOf("--") + 1) : [];
		try {
			if (!args.prebuilt) {
				await prepare(nitro);
				if (nitro.options.builder !== "vite") {
					await copyPublicAssets(nitro);
					await prerender(nitro);
				}
				await build(nitro);
			}
			await deploy(nitro, { args: extraArgs });
		} catch (error) {
			consola.error(error);
			process.exitCode = 1;
		} finally {
			await nitro.close();
		}
	}
});
export { deploy_default as default };
