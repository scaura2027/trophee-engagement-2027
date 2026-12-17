#!/usr/bin/env node
import { version } from "./package.js";
import { assert, requireDefined } from "./assertions.js";
import { SoftrConfigError, loadSoftrConfig } from "./softr-config.schema.js";
import { fetchSoftrEnvInput, metadataSourceFromEnv } from "./codegen/fetch-metadata.js";
import { renderUserPropertiesDoc } from "./codegen/datasource-docs.js";
import { renderUserGroupsDoc } from "./codegen/user-groups.js";
import { renderSoftrEnv } from "./codegen/softr-env.js";
import { renderSoftrFields } from "./codegen/softr-fields.js";
import { writeIfChanged } from "./codegen/write-if-changed.js";
import { writeDatasourceDocs } from "./codegen/write-datasource-docs.js";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

//#region src/cli.ts
const OUTPUT = "softr-env.d.ts";
const FIELDS_OUTPUT = "src/softr-fields.ts";
const DOCS_DIR = "docs/datasources";
const USER_GROUPS_DOC = "docs/user-groups.md";
const USER_PROPERTIES_DOC = "docs/user-properties.md";
async function generate({ json, input: inputFile }) {
	if (json) console.info = console.error;
	const input = inputFile === void 0 ? await fetchSoftrEnvInput(metadataSourceFromEnv(), loadSoftrConfig(process.cwd()).user?.properties ?? {}) : readSoftrEnvInput(inputFile);
	writeFileSync(path.resolve(process.cwd(), OUTPUT), renderSoftrEnv(input, version), "utf8");
	const report = writeDocs(input);
	report.docs.push({
		subject: "field shapes",
		path: FIELDS_OUTPUT,
		changed: writeIfChanged(path.resolve(process.cwd(), FIELDS_OUTPUT), renderSoftrFields(input.datasources, version))
	});
	if (json) {
		process.stdout.write(`${JSON.stringify(report)}\n`);
		return;
	}
	printReport(report);
}
/**
* The file holds what `fetchSoftrEnvInput` would return, as a template's codegen writes it. Only its top-level keys are
* checked here; the rest is trusted.
*/
function readSoftrEnvInput(file) {
	const input = JSON.parse(readFileSync(path.resolve(process.cwd(), file), "utf8"));
	assert(typeof input === "object" && input !== null && "datasources" in input && Array.isArray(input.datasources) && "userGroups" in input && Array.isArray(input.userGroups) && "users" in input && (input.users === null || typeof input.users === "object"), `${file} must hold datasources and userGroups lists, and users as an object or null`);
	return input;
}
function writeDocs(input) {
	if (input.users === null) rmSync(path.resolve(process.cwd(), USER_PROPERTIES_DOC), { force: true });
	const datasourceDocs = writeDatasourceDocs(input.datasources, path.resolve(process.cwd(), DOCS_DIR));
	return {
		types: OUTPUT,
		docs: [
			{
				subject: "datasources",
				path: `${DOCS_DIR}/README.md`,
				changed: datasourceDocs.changed
			},
			{
				subject: "user groups",
				path: USER_GROUPS_DOC,
				changed: writeIfChanged(path.resolve(process.cwd(), USER_GROUPS_DOC), renderUserGroupsDoc(input.userGroups))
			},
			...input.users === null ? [] : [{
				subject: "user properties",
				path: USER_PROPERTIES_DOC,
				changed: writeIfChanged(path.resolve(process.cwd(), USER_PROPERTIES_DOC), renderUserPropertiesDoc(input.users, {
					datasources: new Map(input.datasources.map((d) => [d.id, d])),
					fileNames: datasourceDocs.fileNames
				}))
			}]
		],
		datasources: input.datasources.map(({ id, name }) => ({
			id,
			name,
			doc: `${DOCS_DIR}/${requireDefined(datasourceDocs.fileNames.get(id))}`
		}))
	};
}
function printReport(report) {
	console.log(`[softr] wrote ${report.types}`);
	for (const doc of report.docs) {
		const state = doc.changed ? "updated" : "unchanged";
		console.log(`[softr] ${state} ${doc.path} for ${doc.subject}`);
	}
	for (const datasource of report.datasources) console.log(`[softr] wrote ${datasource.doc} for ${datasource.name} (${datasource.id})`);
}
const { positionals, values } = parseArgs({
	allowPositionals: true,
	options: {
		json: {
			type: "boolean",
			default: false
		},
		input: { type: "string" }
	}
});
const [command] = positionals;
if (command === "generate") try {
	await generate({
		json: values.json,
		input: values.input
	});
} catch (error) {
	if (!values.json) throw error;
	const kind = error instanceof SoftrConfigError ? "softr-config" : "other";
	const message = error instanceof Error ? error.message : String(error);
	process.stdout.write(`${JSON.stringify({ error: {
		kind,
		message
	} })}\n`);
	process.exit(1);
}
else {
	console.error(command ? `softr-sdk: unknown command '${command}'` : "softr-sdk: no command given");
	console.error("usage: softr-sdk generate [--json] [--input <file>]");
	process.exit(1);
}

//#endregion
export {  };