import { Q } from "../_libs/croner.mjs";
import { HTTPError } from "h3";
import { useNitroApp, useNitroHooks } from "./app.mjs";
import { scheduleRunner, scheduledTasks, tasks } from "#nitro/virtual/tasks";
function defineTask(def) {
	if (typeof def.run !== "function") def.run = () => {
		throw new TypeError("Task must implement a `run` method!");
	};
	return def;
}
const __runningTasks__ = {};
let __shutdownWaitUntil__;
async function runTask(name, { payload = {}, context = {} } = {}) {
	if (__runningTasks__[name]) return __runningTasks__[name];
	if (!(name in tasks)) throw new HTTPError({
		message: `Task \`${name}\` is not available!`,
		status: 404
	});
	if (!tasks[name].resolve) throw new HTTPError({
		message: `Task \`${name}\` is not implemented!`,
		status: 501
	});
	const taskEvent = {
		name,
		payload,
		context
	};
	const running = tasks[name].resolve().then((handler) => handler.run(taskEvent));
	__runningTasks__[name] = running;
	__shutdownWaitUntil__?.(running.catch(() => {}));
	try {
		return await running;
	} finally {
		delete __runningTasks__[name];
	}
}
function startScheduleRunner({ waitUntil } = {}) {
	const hooks = useNitroHooks();
	const cronJobs = [];
	const unhooks = [hooks.hook("shutdown", ({ waitUntil, signal }) => {
		stopCronJobs(cronJobs);
		__shutdownWaitUntil__ = waitUntil;
		waitUntil(Promise.allSettled(Object.values(__runningTasks__)));
		signal.addEventListener("abort", warnRunningTasks, { once: true });
	})];
	const stop = () => {
		stopCronJobs(cronJobs);
		for (const unhook of unhooks.splice(0)) unhook();
	};
	if (!scheduleRunner || !scheduledTasks || scheduledTasks.length === 0 || process.env.TEST) return stop;
	unhooks.push(hooks.hook("close", () => stopCronJobs(cronJobs)));
	for (const schedule of scheduledTasks) cronJobs.push(new Q(schedule.cron, async () => {
		try {
			await useNitroApp().ready;
		} catch {
			return;
		}
		const payload = { scheduledTime: Date.now() };
		await Promise.all(schedule.tasks.map((name) => runTask(name, {
			payload,
			context: { waitUntil }
		}).catch((error) => {
			console.error(`Error while running scheduled task "${name}"`, error);
		})));
	}));
	return stop;
}
function getCronTasks(cron) {
	return (scheduledTasks || []).find((task) => task.cron === cron)?.tasks || [];
}
async function runCronTasks(cron, ctx) {
	await useNitroApp().ready;
	return Promise.all(getCronTasks(cron).map((name) => runTask(name, ctx)));
}
function stopCronJobs(cronJobs) {
	for (const job of cronJobs.splice(0)) try {
		job.stop();
	} catch (error) {
		console.error("Error while stopping scheduled task", error);
	}
}
function warnRunningTasks() {
	const names = Object.keys(__runningTasks__).map((name) => `\`${name}\``);
	if (names.length > 0) console.warn(`[nitro] Tasks still running after the shutdown timeout: ${names.join(", ")}`);
}
export { defineTask, getCronTasks, runCronTasks, runTask, startScheduleRunner };
