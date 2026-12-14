import { f as setResponseHeader } from "../server.js";
import { f as softrConfig, m as panic, p as assert, r as fetch } from "./context-CwKR0ONu.js";
import { S as readUserTimezone, g as readSessionToken } from "./session-C-7WN6No.js";
import { _ as INTERNAL_KIND, a as exportRecords, c as readFilterCriteria, d as updateRecord, g as makeSortSet, h as makeFieldSet, i as dsUrl, l as refererHeader, m as makeChain, n as deleteRecord, o as getRecord, r as describeFailure, s as listRecords, t as createRecord, u as resolveTarget, v as buildOrderBy } from "./record-D4HFSTRb.js";
import { redirect } from "@tanstack/react-router";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/route/visibility.js
/** The decision and, when a visitor is denied, the reason. Throws nothing. */
function checkAccess(visibility, context) {
	return checkRule(visibility, context);
}
/** {@link checkAccess} for a page's rule, which {@link defineVisibility} has not produced. */
function checkRule(rule, context) {
	const { user } = context;
	const audiences = rule.userGroupTypes;
	if (user === null) return audiences.includes("NON_LOGGED_IN_USERS") ? { ok: true } : {
		ok: false,
		reason: "unauthenticated"
	};
	if (!audiences.includes("LOGGED_IN_USERS")) return {
		ok: false,
		reason: "alreadyAuthenticated"
	};
	const required = rule.customGroups ?? [];
	if (required.length === 0) return { ok: true };
	return required.some((id) => user.userGroupIds.includes(id)) ? { ok: true } : {
		ok: false,
		reason: "forbidden"
	};
}
/**
* Declares who may see a region of the page. A route's own rule is the
* `visibility` of its `definePage`.
*
* @example
* const staffOnly = defineVisibility({ userGroupTypes: ["LOGGED_IN_USERS"], customGroups: ["…"] })
*
* <Audience visibility={staffOnly} fallback={null}>…</Audience>
*/
function defineVisibility(rule) {
	return rule;
}
/**
* Whether the visitor passes the rule, narrowing `context.user` where the rule
* allows it. Throws nothing, so it is safe in a component.
*/
function isAuthorized(visibility, context) {
	return checkAccess(visibility, context).ok;
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/route/route.js
/**
* Marks the answer of a page a guard refused by throwing, with the reason as its
* value. The pod reads it to tell a refusal from a server error, so its name and
* values stay as they are.
*/
var ACCESS_DENIED_HEADER = "x-softr-access-denied";
var markRefused = (reason) => {
	try {
		setResponseHeader(ACCESS_DENIED_HEADER, reason);
	} catch {}
};
/** What a guard throws for a reason: a redirect, or an {@link AccessError}. */
function thrownFor(reason, overrides, location) {
	const behaviour = overrides?.[reason] ?? softrConfig().auth.guard[reason];
	const resolved = typeof behaviour === "string" ? {
		strategy: "redirect",
		to: behaviour
	} : behaviour;
	if (resolved.strategy === "redirect") {
		const { login } = softrConfig().auth.routes;
		if (reason !== "unauthenticated" || login === null) return redirect({ to: resolved.to });
		return redirect({
			to: resolved.to,
			search: { [login.redirectParam]: location.href }
		});
	}
	const error = {
		type: "access_error",
		reason
	};
	markRefused(reason);
	return error;
}
function ruleOf(page) {
	return page.visibility ?? panic("the page states no visibility rule to guard it with");
}
/**
* A `beforeLoad` handler that denies a visitor the page's rule does not admit.
*
* Each reason falls back to the app's configured behaviour. Pass `overrides` to
* change what any one reason does. A redirected signed-out visitor carries the
* page they wanted, for `toReturnPath` to read back.
*
* Throws a router redirect, so it belongs in `beforeLoad` and nowhere else.
*
* @example
* beforeLoad: guardRoute(pageSettings, { unauthenticated: "/sign-in" })
*/
function guardRoute(page, overrides) {
	const guard = ({ context, location }) => {
		const result = checkRule(ruleOf(page), context);
		if (result.ok) return;
		throw thrownFor(result.reason, overrides, location);
	};
	guardedPages.set(guard, page);
	return guard;
}
/** The page settings of each guard that {@link guardRoute} built. The sitemap reads them to find the public pages. */
var guardedPages = /* @__PURE__ */ new WeakMap();
/** The page settings that `beforeLoad` applies, when it is a guard that {@link guardRoute} built. */
function guardedPageOf(beforeLoad) {
	return typeof beforeLoad === "function" ? guardedPages.get(beforeLoad) : void 0;
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/datasource/chart.js
var COUNT_CNT = "COUNT_CNT";
var GROUP_IDS = "$ids";
var COUNT_HANDLE = {
	aggregation: "COUNT",
	fieldId: null,
	[INTERNAL_KIND]: "MEASURE"
};
function makeDimensionSet(select) {
	const set = {};
	for (const [alias, fieldId] of Object.entries(select)) set[alias] = Object.assign(dimension(fieldId), {
		byDay: dimension(fieldId, {
			timeInterval: "DAY",
			displayFormat: "YYYY-MM-DD"
		}),
		byWeek: dimension(fieldId, { timeInterval: "WEEK" }),
		byMonth: dimension(fieldId, {
			timeInterval: "MONTH",
			displayFormat: "YYYY-MM"
		}),
		byQuarter: dimension(fieldId, { timeInterval: "QUARTER" }),
		byYear: dimension(fieldId, { timeInterval: "YEAR" }),
		byHourOfDay: dimension(fieldId, { timeInterval: "HOUR_OF_DAY" }),
		byDayOfWeek: dimension(fieldId, { timeInterval: "DAY_OF_WEEK" }),
		byMonthOfYear: dimension(fieldId, { timeInterval: "MONTH_OF_YEAR" }),
		byQuarterOfYear: dimension(fieldId, { timeInterval: "QUARTER_OF_YEAR" })
	});
	return set;
}
function dimension(fieldId, options) {
	return options ? {
		fieldId,
		options,
		[INTERNAL_KIND]: "DIMENSION"
	} : {
		fieldId,
		[INTERNAL_KIND]: "DIMENSION"
	};
}
function makeMeasureSet(select) {
	const set = {};
	for (const [alias, fieldId] of Object.entries(select)) set[alias] = {
		sum: measure("SUM", fieldId),
		avg: measure("AVG", fieldId),
		min: measure("MIN", fieldId),
		max: measure("MAX", fieldId),
		distinct: measure("DISTINCT", fieldId)
	};
	set["$count"] = COUNT_HANDLE;
	return set;
}
function measure(aggregation, fieldId) {
	return {
		aggregation,
		fieldId,
		[INTERNAL_KIND]: "MEASURE"
	};
}
function isHandle(value, kind) {
	return typeof value === "object" && value !== null && value[INTERNAL_KIND] === kind;
}
/**
* Aggregates records into chart rows: one row per group, keyed by the caller's own names.
*
* `groupBy` is required and takes one or two columns. `metrics` is optional; without it the
* rows hold the distinct group values. `orderBy` comes last, over the chart's own keys.
*
* @example
* const { data } = await ds
*   .chart(sales)
*   .groupBy((q) => ({ month: q.closedAt.byMonth }))
*   .metrics((q) => ({ revenue: q.amount.sum, orders: q.$count }))
*   .where((q) => q.status.is("paid"))
*   .orderBy((q) => q.month.asc)
* // data: Array<{ month: string | null; revenue: number | null; orders: number }>
*/
function chart(query) {
	const { select } = resolveTarget(query, "read");
	const aliases = Object.keys(select);
	const state = {
		filters: [],
		orderBys: [],
		withIds: false
	};
	let result;
	const run = () => result ??= executeChart(query, state);
	const builder = {
		[Symbol.toStringTag]: "ChartQuery",
		groupBy(build) {
			assert(!state.groups, "groupBy may only be called once");
			const entries = Object.entries(build(makeDimensionSet(select)));
			for (const [, handle] of entries) assert(isHandle(handle, "DIMENSION"), "a chart column must come from the callback a chart hands you");
			assert(entries.length <= 2, "a chart may group by at most two columns");
			const groups = entries;
			assert(groups.length < 2 || groups[0][1].fieldId !== groups[1][1].fieldId, "a chart may group by a field only once");
			state.groups = groups;
			result = void 0;
			return builder;
		},
		metrics(build) {
			assert(!state.metrics, "metrics may only be called once");
			const entries = Object.entries(build(makeMeasureSet(select)));
			for (const [, handle] of entries) assert(isHandle(handle, "MEASURE"), "a chart column must come from the callback a chart hands you");
			const metrics = entries;
			const seen = /* @__PURE__ */ new Set();
			for (const [, handle] of metrics) {
				const pair = `${handle.aggregation} ${handle.fieldId ?? ""}`;
				assert(!seen.has(pair), "two metrics ask for the same value");
				seen.add(pair);
			}
			state.metrics = metrics;
			result = void 0;
			return builder;
		},
		where(build) {
			state.filters.push(build(makeFieldSet(aliases)));
			result = void 0;
			return builder;
		},
		orderBy(build) {
			const sorting = build(makeSortSet([...state.groups ?? [], ...state.metrics ?? []].map(([key]) => key)));
			state.orderBys.push(...buildOrderBy(Array.isArray(sorting) ? sorting : [sorting]));
			result = void 0;
			return builder;
		},
		withIds() {
			state.withIds = true;
			result = void 0;
			return builder;
		},
		then(onfulfilled, onrejected) {
			return run().then(onfulfilled, onrejected);
		},
		catch(onrejected) {
			return run().catch(onrejected);
		},
		finally(onfinally) {
			return run().finally(onfinally);
		}
	};
	return builder;
}
function buildChartRequest(state, filterCriteria) {
	const groups = state.groups;
	assert(groups && groups.length > 0, "a chart needs at least one column to group by");
	const metrics = state.metrics ?? [];
	const grouped = new Set(groups.map(([, handle]) => handle.fieldId));
	for (const [, handle] of metrics) assert(handle.fieldId === null || !grouped.has(handle.fieldId), "a field cannot be grouped and aggregated in one chart");
	const suffixed = metrics.length > 1;
	const groupColumns = groups.map(([key, handle]) => ({
		key,
		responseKey: handle.fieldId
	}));
	const columns = [...groupColumns, ...metrics.map(([key, handle]) => ({
		key,
		responseKey: handle.aggregation === "COUNT" && !handle.fieldId ? COUNT_CNT : `${handle.fieldId}${suffixed ? `_${handle.aggregation.toLowerCase()}` : ""}`
	}))];
	const callerOwnsIdsKey = columns.some((column) => column.key === GROUP_IDS);
	const idColumns = state.withIds && !callerOwnsIdsKey ? groupColumns : [];
	let orderBys = state.orderBys;
	if (orderBys.length === 0) {
		const bucketed = groups.find(([, handle]) => handle.options !== void 0);
		const [key, sortType] = bucketed ? [bucketed[0], "ASC"] : metrics.length > 0 ? [metrics[0][0], "DESC"] : [groups[0][0], "ASC"];
		orderBys = [{
			sortingField: key,
			sortType
		}];
	}
	const responseKeyOf = new Map(columns.map((column) => [column.key, column.responseKey]));
	return {
		body: {
			filterCriteria,
			sortingOptions: orderBys.map((orderBy) => ({
				sortingField: responseKeyOf.get(orderBy.sortingField) ?? panic(() => `"${orderBy.sortingField}" is not a column of this chart`),
				sortType: orderBy.sortType
			})),
			groupBy: groups.map(([, handle]) => handle.options ? {
				field: handle.fieldId,
				options: handle.options
			} : { field: handle.fieldId }),
			metrics: (metrics.length > 0 ? metrics.map(([, handle]) => handle) : [COUNT_HANDLE]).map((handle) => ({
				field: handle.fieldId ?? "",
				aggregation: handle.aggregation
			})),
			...state.withIds ? { includeGroupIds: true } : {}
		},
		columns,
		idColumns
	};
}
function mapChartRows(columns, idColumns, data) {
	return data.map((item) => {
		const row = {};
		for (const { key, responseKey } of columns) {
			assert(responseKey in item, () => `the response has no column for "${key}"`);
			row[key] = item[responseKey];
		}
		const reportedIds = item[GROUP_IDS];
		const hasIds = typeof reportedIds === "object" && reportedIds !== null;
		if (idColumns.length === 0 || !hasIds) return row;
		const idsByFieldId = new Map(Object.entries(reportedIds));
		const ids = {};
		for (const { key, responseKey } of idColumns) if (idsByFieldId.has(responseKey)) ids[key] = idsByFieldId.get(responseKey);
		if (Object.keys(ids).length > 0) row[GROUP_IDS] = ids;
		return row;
	});
}
async function executeChart(query, state) {
	const target = resolveTarget(query, "read");
	const { actionId } = target;
	const filterCriteria = await readFilterCriteria(target, state.filters);
	if (filterCriteria === null) return {
		data: [],
		executionTimestamp: /* @__PURE__ */ new Date()
	};
	const { body, columns, idColumns } = buildChartRequest(state, filterCriteria);
	const res = await fetch(`${dsUrl(actionId)}/chart/data`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error(`datasource chart failed for action "${actionId}": ${await describeFailure(res)}`);
	const payload = await res.json();
	return {
		data: mapChartRows(columns, idColumns, payload.data),
		executionTimestamp: /* @__PURE__ */ new Date(payload.executionTimestamp * 1e3)
	};
}
/**
* Aggregates records into one value, with no grouping.
*
* @example
* const { value } = await ds
*   .metric(sales, (q) => q.amount.sum)
*   .where((q) => q.status.is("paid"))
* // value: number | null
*/
function metric(query, pick) {
	const { select } = resolveTarget(query, "read");
	const aliases = Object.keys(select);
	const picked = pick(makeMeasureSet(select));
	assert(isHandle(picked, "MEASURE"), "a metric must come from the callback a metric hands you");
	const handle = picked;
	const filters = [];
	let result;
	const run = () => result ??= executeMetric(query, handle, filters);
	const builder = {
		[Symbol.toStringTag]: "MetricQuery",
		where(build) {
			filters.push(build(makeFieldSet(aliases)));
			result = void 0;
			return builder;
		},
		then(onfulfilled, onrejected) {
			return run().then(onfulfilled, onrejected);
		},
		catch(onrejected) {
			return run().catch(onrejected);
		},
		finally(onfinally) {
			return run().finally(onfinally);
		}
	};
	return builder;
}
function buildMetricRequest(handle, filterCriteria) {
	return {
		body: {
			groupBy: [],
			metrics: [{
				field: handle.fieldId ?? void 0,
				aggregation: handle.aggregation
			}],
			filterCriteria
		},
		responseKey: handle.aggregation === "COUNT" && !handle.fieldId ? COUNT_CNT : handle.fieldId
	};
}
function readMetricValue(responseKey, data) {
	const row = data.find((item) => responseKey in item);
	assert(row, "the response has no value for the metric");
	return row[responseKey];
}
async function executeMetric(query, handle, filters) {
	const target = resolveTarget(query, "read");
	const filterCriteria = await readFilterCriteria(target, filters);
	if (filterCriteria === null) return {
		value: handle.aggregation === "COUNT" || handle.aggregation === "DISTINCT" ? 0 : null,
		executionTimestamp: /* @__PURE__ */ new Date()
	};
	const { actionId } = target;
	const { body, responseKey } = buildMetricRequest(handle, filterCriteria);
	const res = await fetch(`${dsUrl(actionId)}/chart/data`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error(`datasource metric failed for action "${actionId}": ${await describeFailure(res)}`);
	const payload = await res.json();
	return {
		value: readMetricValue(responseKey, payload.data),
		executionTimestamp: /* @__PURE__ */ new Date(payload.executionTimestamp * 1e3)
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/core/options.js
/**
* The choices a SELECT field holds right now, read from Softr on every call. A choice the
* builder adds or renames later shows up without a new build. The field must be one the
* action declares. Any query or mutation over the table works.
*
* @example
* const loadCategories = createServerFn().handler(() => ds.choices(products, 'category'))
*/
async function listChoices(action, field) {
	const { actionId, select } = resolveTarget(action, action.resource.operation);
	const fieldId = select[field];
	assert(fieldId, () => `action "${actionId}" declares no field "${field}"`);
	const res = await fetch(`${dsUrl(actionId)}/metadata`, { headers: {
		Authorization: `Bearer ${readSessionToken()}`,
		...refererHeader()
	} });
	if (!res.ok) throw new Error(`datasource metadata failed for "${actionId}": ${await describeFailure(res)}`);
	const metadataField = (await res.json()).fields.find(({ id }) => id === fieldId);
	assert(metadataField?.type === "SELECT", () => `"${field}" on action "${actionId}" is not a SELECT field`);
	return (metadataField.options?.choices ?? []).map(({ id, label, color }) => ({
		id,
		label,
		color: color ?? null
	}));
}
/**
* The rows a linked field can point at, for a picker: each record of the query as its id and the text
* of one field, searched on that field when a term is given, a page at a time.
*
* @example
* const loadCompanies = createServerFn()
*   .validator(z.object({ term: z.string(), offset: z.number().nullable() }))
*   .handler(({ data }) => ds.options(companiesQuery, { label: 'name', ...data }))
*/
async function listOptions(query, { label, term = "", offset = null, limit = 20 }) {
	let list = listRecords(query).limit(limit).offset(offset);
	const needle = term.trim();
	if (needle !== "") list = list.where(() => makeChain(label).contains(needle));
	const page = await list;
	return {
		options: page.records.map((record) => ({
			id: record.id,
			label: labelOf(record.fields[label])
		})),
		nextOffset: typeof page.nextOffset === "number" ? page.nextOffset : null
	};
}
/**
* The text a label field holds: its own text, or the label of the choice or record it names.
* A multi-value field, such as a lookup, joins the labels of its values.
*/
function labelOf(value) {
	if (value === null || value === void 0) return "";
	if (Array.isArray(value)) return value.map(labelOf).filter((text) => text !== "").join(", ");
	if (typeof value === "object") {
		const label = value.label;
		return typeof label === "string" ? label : "";
	}
	return String(value);
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/datasource/datasource.js
var ds = {
	list: listRecords,
	export: exportRecords,
	get: getRecord,
	create: createRecord,
	update: updateRecord,
	delete: deleteRecord,
	metric,
	chart,
	options: listOptions,
	choices: listChoices
};
export { defineVisibility as a, guardedPageOf as i, ACCESS_DENIED_HEADER as n, isAuthorized as o, guardRoute as r, ds as t };
