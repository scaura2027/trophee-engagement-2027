function unsupported(name) {
	throw new Error(`[nitro] \`${name}\` from \`cloudflare:workers\` is not available during prerendering.`);
}
var DurableObject = class {
	constructor() {
		unsupported("DurableObject");
	}
};
var WorkerEntrypoint = class {
	constructor() {
		unsupported("WorkerEntrypoint");
	}
};
var WorkflowEntrypoint = class {
	constructor() {
		unsupported("WorkflowEntrypoint");
	}
};
var WorkflowStep = class {
	constructor() {
		unsupported("WorkflowStep");
	}
};
var RpcTarget = class {
	constructor() {
		unsupported("RpcTarget");
	}
};
var RpcStub = class {
	constructor() {
		unsupported("RpcStub");
	}
};
function waitUntil() {
	unsupported("waitUntil");
}
function withEnv() {
	unsupported("withEnv");
}
function withExports() {
	unsupported("withExports");
}
function withEnvAndExports() {
	unsupported("withEnvAndExports");
}
const env = {};
const exports = {};
const cache = {};
const tracing = {};
export { DurableObject, RpcStub, RpcTarget, WorkerEntrypoint, WorkflowEntrypoint, WorkflowStep, cache, env, exports, tracing, waitUntil, withEnv, withEnvAndExports, withExports };
