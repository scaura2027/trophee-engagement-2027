//#region src/logger.ts
const PREFIX = "[Softr SDK]";
function emit(method, args) {
	if (process.env.NODE_ENV === "production") return;
	console[method](PREFIX, ...args);
}
const logger = {
	info: (...args) => emit("info", args),
	log: (...args) => emit("log", args),
	warn: (...args) => emit("warn", args),
	error: (...args) => emit("error", args)
};

//#endregion
export { logger };