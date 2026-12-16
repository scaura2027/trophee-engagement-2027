var NonRetryableError = class extends Error {
	constructor(message, name) {
		super(message);
		this.name = name || "NonRetryableError";
	}
};
export { NonRetryableError };
