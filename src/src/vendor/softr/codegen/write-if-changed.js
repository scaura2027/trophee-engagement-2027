import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

//#region src/codegen/write-if-changed.ts
/** Returns whether it had to write. */
function writeIfChanged(file, content) {
	if (readOrNull(file) === content) return false;
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(file, content, "utf8");
	return true;
}
function readOrNull(file) {
	try {
		return readFileSync(file, "utf8");
	} catch (error) {
		if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
		throw error;
	}
}

//#endregion
export { writeIfChanged };