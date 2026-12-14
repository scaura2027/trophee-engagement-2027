import { f as softrConfig, h as requireDefined, l as softrApiUrl, m as panic, p as assert, r as fetch, t as readSoftrContext } from "./context-CwKR0ONu.js";
import { S as readUserTimezone, g as readSessionToken, n as assertCanChange, p as readFreshUser, v as readStandInUser } from "./session-C-7WN6No.js";
import { l as getRequestUrl, s as getRequestHeader } from "../server.js";
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/datasource/filter.js
var INTERNAL_KIND = Symbol("KIND");
/**
* Converts filter utility conditions to a format our backend supports.
*
* Each group holds its conditions in `filters` and its nested groups in `filterGroups`, at any depth.
* Both lists are always present. A single condition becomes the only member of an AND group.
*
* @example
* ```tsx
* const json = buildFilterCriteria(fields.$and(fields.title.contains("hello"), fields.$or(fields.rating.gt(3), fields.rating.isEmpty())));
* // result
* {
*   "filterConditionGroup": {
*     "logicalOperator": "AND",
*     "filters": [{ "subject": "title", "type": "TEXT", "operator": "CONTAINS", "value": "hello" }],
*     "filterGroups": [{
*       "logicalOperator": "OR",
*       "filters": [
*         { "subject": "rating", "type": "NUMERIC", "operator": "GT", "value": "3" },
*         { "subject": "rating", "type": "TEXT", "operator": "IS_EMPTY" }
*       ],
*       "filterGroups": []
*     }]
*   }
* }
* ```
*/
function buildFilterCriteria(input) {
	return { filterConditionGroup: isFilterGroup(input) ? buildFilterGroup(input.logicalOperator, input.filters) : buildFilterGroup("AND", [input]) };
}
function buildFilterGroup(logicalOperator, members) {
	const filters = [];
	const filterGroups = [];
	for (const member of members) {
		assert(INTERNAL_KIND in member, "a filter must come from the callback a read hands you");
		if (isFilterGroup(member)) filterGroups.push(buildFilterGroup(member.logicalOperator, member.filters));
		else {
			assert(isFilter(member), () => "Unknown filter kind: " + String(member[INTERNAL_KIND]));
			filters.push(stripInternalKind(member));
		}
	}
	return {
		logicalOperator,
		filters,
		filterGroups
	};
}
/**
* Joins groups with AND. An AND group gives its conditions and groups to the join rather than
* nesting in it, so the join is at most one level deeper than its deepest member.
*/
function andGroups(groups) {
	const joined = {
		logicalOperator: "AND",
		filters: [],
		filterGroups: []
	};
	for (const group of groups) if (group.logicalOperator === "AND") {
		joined.filters.push(...group.filters);
		joined.filterGroups.push(...group.filterGroups);
	} else joined.filterGroups.push(group);
	return joined;
}
/**
* Converts order-by utility conditions to a format our backend supports
*
* @example
* single orderBy
* ```tsx
* const orderBy = buildOrderBy(sorts.title.asc);
* // result: [{ sortingField: "title", sortType: "ASC" }]
* ```
*
* @example
* multiple orderBys
* ```tsx
* const orderBy = buildOrderBy([sorts.createdAt.desc, sorts.title.asc]);
* // result: [
* //   { sortingField: "createdAt", sortType: "DESC" },
* //   { sortingField: "title", sortType: "ASC" }
* // ]
* ```
*/
function buildOrderBy(input) {
	const orderBys = Array.isArray(input) ? input : [input];
	assert(orderBys.every((ob) => ob[INTERNAL_KIND] === "ORDER_BY"), "a sort must come from the callback a read hands you");
	return orderBys.map((orderBy) => ({
		sortingField: orderBy.sortingField,
		sortType: orderBy.sortType
	}));
}
function dealiasOrderBy(orderbys, aliases) {
	return orderbys.map((orderBy) => {
		const subject = aliases[orderBy.sortingField];
		if (!subject) throw new Error(`Could not find an alias for subject "${orderBy.sortingField}"`);
		return {
			...orderBy,
			sortingField: subject
		};
	});
}
/**
* Replaces filter subjects with their aliased values.
*
* Throws an error if any filter subject does not have a corresponding alias in the provided mapping.
*
* @example
* ```tsx
* const criteria = buildFilterCriteria(fields.name.contains("John"));
* const aliases = { name: "abcxy123" };
* const dealiased = dealiasFilterCriteria(criteria, aliases);
* // Result: filter subject is now "abcxyz123" instead of "name"
* ```
*/
function dealiasFilterCriteria(criteria, aliases) {
	if (!criteria.filterConditionGroup) return criteria;
	return { filterConditionGroup: dealiasGroup(criteria.filterConditionGroup) };
	function dealiasGroup(group) {
		return {
			...group,
			filters: group.filters.map(dealiasFilter),
			filterGroups: group.filterGroups.map(dealiasGroup)
		};
	}
	function dealiasFilter(filter) {
		const subject = aliases[filter.subject];
		assert(subject, () => `Could not find an alias for subject "${filter.subject}"`);
		return {
			...filter,
			subject
		};
	}
}
function stripInternalKind(item) {
	const { [INTERNAL_KIND]: _, ...rest } = item;
	return rest;
}
function isFilterGroup(item) {
	return item[INTERNAL_KIND] === "LOGICAL_GROUP";
}
function isFilter(item) {
	return item[INTERNAL_KIND] === "FILTER";
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/datasource/fields.js
function makeFieldSet(aliases) {
	const set = {};
	for (const alias of aliases) set[alias] = makeChain(alias);
	set["$and"] = (...members) => group$1("AND", members);
	set["$or"] = (...members) => group$1("OR", members);
	return set;
}
function makeSortSet(aliases) {
	const set = {};
	for (const alias of aliases) set[alias] = {
		asc: {
			sortingField: alias,
			sortType: "ASC",
			[INTERNAL_KIND]: "ORDER_BY"
		},
		desc: {
			sortingField: alias,
			sortType: "DESC",
			[INTERNAL_KIND]: "ORDER_BY"
		}
	};
	return set;
}
/**
* Ands the filters of every `where` call into one, which is what an accumulated `where` needs.
*
* One filter goes through as it is. A group that is itself an AND contributes its members to the group
* built here rather than sitting inside it. So the request is no deeper than the filters the caller wrote.
*/
function andAll(filters) {
	if (filters.length === 1) return filters[0];
	return group$1("AND", filters.flatMap((filter) => filter[INTERNAL_KIND] === "LOGICAL_GROUP" && filter.logicalOperator === "AND" ? filter.filters : [filter]));
}
function group$1(logicalOperator, filters) {
	return {
		logicalOperator,
		filters,
		[INTERNAL_KIND]: "LOGICAL_GROUP"
	};
}
/**
* One chain per alias, carrying every operator whatever the alias reads as. Only the types
* narrow: a call the types reject cannot reach here, so there is nothing for a per-type
* runtime chain to catch. Exported for a filter built on an alias the caller named, where no
* type stands behind the chain.
*/
function makeChain(subject) {
	return {
		is: (value) => leaf(subject, "IS", value),
		isNot: (value) => leaf(subject, "IS_NOT", value),
		isEmpty: () => leaf(subject, "IS_EMPTY"),
		isNotEmpty: () => leaf(subject, "IS_NOT_EMPTY"),
		contains: (value) => leaf(subject, "CONTAINS", value),
		startsWith: (value) => leaf(subject, "STARTS_WITH", value),
		endsWith: (value) => leaf(subject, "ENDS_WITH", value),
		isOneOf: (values) => leaf(subject, "IS_ONE_OF", values),
		isNoneOf: (values) => leaf(subject, "IS_NONE_OF", values),
		hasAllOf: (values) => leaf(subject, "HAS_ALL_OF", values),
		gt: (value) => leaf(subject, "GT", value),
		gte: (value) => leaf(subject, "GTE", value),
		lt: (value) => leaf(subject, "LT", value),
		lte: (value) => leaf(subject, "LTE", value),
		between: (start, end) => leaf(subject, "BETWEEN", [start, end]),
		isNotBetween: (start, end) => leaf(subject, "IS_NOT_BETWEEN", [start, end])
	};
}
function leaf(subject, operator, value) {
	const probe = Array.isArray(value) ? value[0] : value;
	if (typeof probe === "number") return {
		subject,
		operator,
		value: Array.isArray(value) ? value.map(String) : String(value),
		type: "NUMERIC",
		[INTERNAL_KIND]: "FILTER"
	};
	return {
		subject,
		operator,
		value,
		type: typeof probe === "boolean" ? "BOOLEAN" : Array.isArray(value) ? "ARRAY" : "TEXT",
		[INTERNAL_KIND]: "FILTER"
	};
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/datasource/enforced-filter.js
/** The group levels Studio can show and edit. The root group is level 1. */
var MAX_LEVELS = 4;
var USER_TOKEN = /^(?:\{USER:::(EMAIL|EMAIL_DOMAIN)\}|USER:::(.+))$/;
var DATE_TOKEN = /^(?:PREDEFINED:(?:TODAY|YESTERDAY|TOMORROW)|FIXED_DATE:(?:DAYS_AGO|DAYS_FROM_NOW):\d+)$/;
/** Anything in the token namespaces. A value here that is no known token is a typo, not data. */
var TOKEN_LIKE = /^\{?(?:USER|PREDEFINED|FIXED_DATE):/;
/**
* Builds the filter that a query declares into the shape a read sends. Subjects stay aliases and
* tokens stay unresolved: the datasource resolves them on each read.
*/
function buildEnforcedFilter(declared, aliases) {
	const root = requireDefined(buildFilterCriteria(toConstructable(declared)).filterConditionGroup);
	const levels = levelsOf(root);
	assert(levels <= MAX_LEVELS, () => `the filter has ${levels} group levels, and Studio shows at most ${MAX_LEVELS}`);
	return { filterConditionGroup: root };
	function toConstructable(node) {
		assert(isObject(node) && Object.keys(node).length > 0, "a filter must be an object with at least one key");
		const members = [];
		for (const [key, value] of Object.entries(node)) if (key === "$and") members.push(...junction(key, value).flatMap((member) => membersOf(member, "AND")));
		else if (key === "$or") members.push(group("OR", junction(key, value).flatMap((member) => membersOf(member, "OR"))));
		else members.push(...conditions(key, value));
		return members.length === 1 ? members[0] : group("AND", members);
	}
	function junction(key, value) {
		assert(Array.isArray(value) && value.length > 0, () => `${key} must be a list of at least one filter`);
		return value.map(toConstructable);
	}
	function conditions(alias, value) {
		assert(aliases.includes(alias), () => `the filter names "${alias}", which is not one of filterFields`);
		assert(isObject(value) && Object.keys(value).length > 0, () => `"${alias}" in the filter needs at least one operator`);
		const chain = makeChain(alias);
		return Object.entries(value).map(([operator, argument]) => {
			assert(Object.hasOwn(chain, operator), () => `"${operator}" on "${alias}" is not a filter operator`);
			const build = chain[operator];
			let values$1 = [argument];
			if (build.length === 0) {
				assert(argument === true, () => `"${operator}" on "${alias}" takes true`);
				values$1 = [];
			} else if (build.length === 2) {
				assert(Array.isArray(argument) && argument.length === 2, () => `"${operator}" on "${alias}" takes a pair`);
				values$1 = argument;
			}
			for (const token of values$1.flat()) {
				const unbraced = typeof token === "string" ? /^\{(USER:::.+)\}$/.exec(token)?.[1] : void 0;
				assert(typeof token !== "string" || !TOKEN_LIKE.test(token) || USER_TOKEN.test(token) || DATE_TOKEN.test(token), () => `"${token}" on "${alias}" is not a known token` + (unbraced === void 0 ? "" : `. Write a field of the visitor without braces: "${unbraced}"`));
				const key = typeof token === "string" ? USER_TOKEN.exec(token)?.[2] : void 0;
				assert(key === void 0 || Object.values(softrConfig().user?.properties ?? {}).includes(key), () => `"${token}" on "${alias}" names a field that softr.json does not declare under user.properties`);
			}
			return build(...values$1);
		});
	}
}
/** Whether the filter reads a value of the visitor, so a read has to know who the visitor is. */
function readsVisitor(group$1) {
	return values(group$1).some((value) => typeof value === "string" && USER_TOKEN.test(value));
}
/** Each alias that the filter compares with a user token, with the first such token. */
function aliasesComparedWithUser(group$1) {
	const compared = /* @__PURE__ */ new Map();
	visit(group$1);
	return compared;
	function visit({ filters, filterGroups }) {
		for (const filter of filters) {
			const token = (Array.isArray(filter.value) ? filter.value : [filter.value]).find((value) => typeof value === "string" && USER_TOKEN.test(value));
			if (token !== void 0 && !compared.has(filter.subject)) compared.set(filter.subject, token);
		}
		filterGroups.forEach(visit);
	}
}
/**
* The part of the filter that can match rows for this visitor, or `null` when no part can.
*
* The datasource resolves each user token from the session. For a visitor with no value, it
* compares with an empty value, and that matches the wrong rows. So a condition whose user token
* has no value never goes out. The visitor is signed out, or their row holds nothing there.
*
* In an AND group, such a condition makes the group match nothing. In an OR group, only that
* branch drops out. Either way the visitor reads fewer rows, never more.
*/
function filterForVisitor(group$1, visitor) {
	const filters = group$1.filters.filter(filterCanMatch);
	const filterGroups = group$1.filterGroups.flatMap((nested) => filterForVisitor(nested, visitor) ?? []);
	const kept = filters.length + filterGroups.length;
	return (group$1.logicalOperator === "AND" ? kept === group$1.filters.length + group$1.filterGroups.length : kept > 0) ? {
		...group$1,
		filters,
		filterGroups
	} : null;
	function filterCanMatch(filter) {
		if (Array.isArray(filter.value)) return filter.value.every((value) => valueCount(value) > 0);
		return valueCount(filter.value) === 1;
	}
	function valueCount(value) {
		const user = typeof value === "string" ? USER_TOKEN.exec(value) : null;
		if (user === null) return 1;
		return visitor === null ? 0 : userValues(visitor, user[1], user[2]).length;
	}
}
/** `property` is EMAIL or EMAIL_DOMAIN for the braced tokens, and `key` is set for the others. */
function userValues(visitor, property, key) {
	if (property === "EMAIL") return [visitor.email];
	if (property === "EMAIL_DOMAIN") {
		const domain = visitor.email.slice(visitor.email.indexOf("@") + 1);
		return visitor.email.includes("@") && domain !== "" ? [domain] : [];
	}
	const raw = visitor.field(requireDefined(key));
	return (Array.isArray(raw) ? raw : [raw]).filter((item) => item !== null && item !== void 0 && item !== "");
}
function levelsOf(group$1) {
	return 1 + Math.max(0, ...group$1.filterGroups.map(levelsOf));
}
function values(group$1) {
	return [...group$1.filters.flatMap((filter) => Array.isArray(filter.value) ? filter.value : [filter.value]), ...group$1.filterGroups.flatMap(values)];
}
/**
* A member that is itself a group of `logicalOperator` gives its members. So the filter stays as
* shallow as written.
*/
function membersOf(member, logicalOperator) {
	return member[INTERNAL_KIND] === "LOGICAL_GROUP" && member.logicalOperator === logicalOperator ? member.filters : [member];
}
function group(logicalOperator, filters) {
	return {
		logicalOperator,
		filters,
		[INTERNAL_KIND]: "LOGICAL_GROUP"
	};
}
function isObject(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/action.js
function defineQuery(definition) {
	const { id, filterFields, filter } = definition;
	assert(filter === void 0 === (filterFields === void 0), () => `defineQuery "${id}": declare filter and filterFields together. The filter names aliases of filterFields.`);
	return {
		id,
		resource: {
			type: "DATASOURCE",
			datasourceId: definition.datasourceId,
			operation: "read",
			fields: definition.fields,
			filterFields,
			filter: filter === void 0 ? void 0 : buildEnforcedFilter(filter, Object.keys(filterFields ?? {}))
		},
		permissions: definition.permissions
	};
}
function defineMutation(definition) {
	const { id, datasourceId, operation, fields, filterFields, filter, permissions } = definition;
	assert(filter === void 0 === (filterFields === void 0), () => `defineMutation "${id}": declare filter and filterFields together. The filter names aliases of filterFields.`);
	assert(filter === void 0 || operation === "update" || operation === "delete", () => `defineMutation "${id}": a ${operation} mutation takes no filter. Only an update or a delete has one.`);
	const enforced = filter === void 0 ? void 0 : buildEnforcedFilter(filter, Object.keys(filterFields ?? {}));
	if (operation === "update" && enforced !== void 0) for (const [alias, token] of aliasesComparedWithUser(enforced.filterConditionGroup)) {
		const fieldId = filterFields?.[alias];
		const written = Object.entries(fields ?? {}).find(([, writtenId]) => writtenId === fieldId);
		assert(written === void 0, () => `defineMutation "${id}": "${written?.[0]}" in fields writes ${fieldId}, and the filter compares that field with "${token}". A user could then give the record to another user. Remove "${written?.[0]}" from fields. If some users must reassign records, declare a separate mutation for them, with its own permissions and without this filter.`);
	}
	return {
		id,
		resource: {
			type: "DATASOURCE",
			datasourceId,
			operation,
			fields,
			filterFields,
			filter: enforced
		},
		permissions
	};
}
function isDatasourceAction(value) {
	if (typeof value !== "object" || value === null) return false;
	const candidate = value;
	const resource = candidate.resource;
	return typeof candidate.id === "string" && typeof resource === "object" && resource !== null && resource.type === "DATASOURCE";
}
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/datasource/record.js
var MAX_RECORD_COUNT = 100;
var MAX_EXPORT_PAGE_SIZE = 1e3;
var dsUrl = (actionId) => {
	const applicationId = process.env.SOFTR_APPLICATION_ID;
	if (!applicationId) panic("SOFTR_APPLICATION_ID is not set.");
	return `${softrApiUrl("SOFTR_DATASOURCE_API_URL")}/v1/datasource/vibe/applications/${applicationId}/actions/${actionId}`;
};
/**
* The datasource API wants to know which page made the call, and rejects a call without it.
*
* A call from the browser has a Referer on this app's origin, and that Referer names the page.
* A page load has the previous page as its Referer: Studio, or none for a pasted link.
* There the page is the request itself, so we send the request URL.
*/
function refererHeader() {
	const page = getRequestUrl({
		xForwardedHost: true,
		xForwardedProto: true
	});
	const referer = getRequestHeader("referer");
	return { Referer: referer !== void 0 && URL.parse(referer)?.origin === page.origin ? referer : page.href };
}
async function describeFailure(res) {
	const body = await res.json().catch(() => null);
	const message = typeof body === "object" && body !== null && "message" in body ? body.message : null;
	return typeof message === "string" && message.length > 0 ? `${res.status} ${message}` : `${res.status}`;
}
/**
* Queries a list of records from the datasource.
*
* @example
* const { records, total, nextOffset } = await ds
*   .list(posts)
*   .where((q) => q.publishedAt.lte(today))
*   .orderBy((q) => q.publishedAt.desc)
*   .limit(50)
*/
function listRecords(query) {
	const aliases = Object.keys(resolveTarget(query, "read").select);
	const args = {
		filters: [],
		orderBy: []
	};
	let page;
	const run = () => page ??= executeList(query, args, Math.min(args.limit ?? 20, MAX_RECORD_COUNT), "list");
	const builder = {
		[Symbol.toStringTag]: "RecordListing",
		where(build) {
			args.filters.push(build(makeFieldSet(aliases)));
			page = void 0;
			return builder;
		},
		orderBy(build) {
			const sorting = build(makeSortSet(aliases));
			args.orderBy.push(...Array.isArray(sorting) ? sorting : [sorting]);
			page = void 0;
			return builder;
		},
		limit(count) {
			args.limit = count;
			page = void 0;
			return builder;
		},
		offset(offset) {
			args.offset = offset;
			page = void 0;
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
/**
* Reads every record that matches, for a download or a copy the visitor asks for: a CSV, a
* JSON file, a spreadsheet. It reads page after page, so it takes as long as all those pages.
* To show records on a page, use `ds.list`, which reads one page.
*
* @example
* const { records } = await ds
*   .export(posts)
*   .where((q) => q.published.is(true))
*   .orderBy((q) => q.publishedAt.desc)
*/
function exportRecords(query) {
	const aliases = Object.keys(resolveTarget(query, "read").select);
	const args = {
		filters: [],
		orderBy: []
	};
	let pageSize = MAX_EXPORT_PAGE_SIZE;
	let max = Number.POSITIVE_INFINITY;
	let result;
	const run = () => result ??= executeExport(query, args, pageSize, max);
	const builder = {
		[Symbol.toStringTag]: "RecordExport",
		where(build) {
			args.filters.push(build(makeFieldSet(aliases)));
			result = void 0;
			return builder;
		},
		orderBy(build) {
			const sorting = build(makeSortSet(aliases));
			args.orderBy.push(...Array.isArray(sorting) ? sorting : [sorting]);
			result = void 0;
			return builder;
		},
		pageSize(count) {
			assert(Number.isInteger(count) && count >= 1 && count <= MAX_EXPORT_PAGE_SIZE, `pageSize takes a whole number from 1 to ${MAX_EXPORT_PAGE_SIZE}, got ${count}`);
			pageSize = count;
			result = void 0;
			return builder;
		},
		limit(count) {
			assert(Number.isInteger(count) && count >= 1, `limit takes a whole number from 1, got ${count}`);
			max = count;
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
async function executeExport(query, args, pageSize, max = Number.POSITIVE_INFINITY) {
	const records = [];
	let offset = null;
	do {
		const count = Math.min(pageSize, max - records.length);
		const page = await executeList(query, {
			...args,
			offset
		}, count, "export");
		records.push(...page.records);
		if (page.nextOffset !== null && page.nextOffset === offset) throw new Error(`datasource export failed for "${resolveTarget(query, "read").actionId}": the datasource answered the same offset twice`);
		offset = page.records.length > 0 ? page.nextOffset : null;
	} while (offset !== null && records.length < max);
	return { records: records.slice(0, max) };
}
async function executeList(query, args, count, operation) {
	const target = resolveTarget(query, "read");
	const { actionId, select } = target;
	const offset = args.offset ?? null;
	const filterCriteria = await readFilterCriteria(target, args.filters);
	if (filterCriteria === null) return {
		records: [],
		total: 0,
		nextOffset: null
	};
	const sortingOption = args.orderBy.length ? dealiasOrderBy(buildOrderBy(args.orderBy), select) : void 0;
	const res = await fetch(`${dsUrl(actionId)}/records`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify({
			options: { userLocale: "en-US" },
			filterCriteria,
			sortingOption,
			pagingOption: {
				offset,
				count
			}
		})
	});
	if (!res.ok) throw new Error(`datasource ${operation} failed for "${actionId}": ${await describeFailure(res)}`);
	const payload = await res.json();
	let nextOffset = null;
	if (typeof payload.offset === "string" && !/^\d*$/.test(payload.offset)) {
		if (payload.items.length > 0) nextOffset = payload.offset;
	} else if (payload.offset != null && payload.offset !== "") {
		const rowOffset = Number(payload.offset);
		if (rowOffset < payload.total) nextOffset = rowOffset;
	}
	return {
		records: payload.items.map((item) => ({
			id: item.id,
			fields: aliasFields(item.fields, select)
		})),
		total: payload.total,
		nextOffset
	};
}
/**
* Gets a single record by ID.
*
* @example
* const record = await ds
*   .get(posts, { id: "record-id" })
*   .where((q) => q.publishedAt.lte(today))
*
* A filter may also be provided to narrow down
*
* @example
* const record = await ds
*   .get(posts, { id: "record-id" })
*   .where((q) => q.publishedAt.lte(today))
*/
function getRecord(query, options) {
	const aliases = Object.keys(resolveTarget(query, "read").select);
	const filters = [];
	let record;
	const run = () => record ??= executeGet(query, options.id, filters);
	const builder = {
		[Symbol.toStringTag]: "RecordFetch",
		where(build) {
			filters.push(build(makeFieldSet(aliases)));
			record = void 0;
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
async function executeGet(query, id, filters) {
	assert(id, "a record id must not be empty");
	const target = resolveTarget(query, "read");
	const { actionId, select } = target;
	const filterCriteria = await readFilterCriteria(target, filters);
	if (filterCriteria === null) return null;
	const res = await fetch(`${dsUrl(actionId)}/records/${id}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify({
			options: { userLocale: "en-US" },
			filterCriteria
		})
	});
	if (res.status === 404) {
		const body = await res.clone().json().catch(() => null);
		if (typeof body === "object" && body !== null && "type" in body && body.type === "RECORD") return null;
	}
	if (!res.ok) throw new Error(`datasource get failed for action "${actionId}": ${await describeFailure(res)}`);
	const contentLength = res.headers.get("Content-Length");
	if (contentLength && parseInt(contentLength, 10) === 0) return null;
	const record = await res.json();
	return {
		id: record.id,
		fields: aliasFields(record.fields, select)
	};
}
/**
* Creates a record and returns it.
*
* @example
* const record = await ds.create(newPost, {
*   data: { title: "Cafes", publishedAt: today },
* })
*/
async function createRecord(action, options) {
	assertCanChange(`ds.create "${action.id}"`);
	const { actionId, select } = resolveTarget(action, "create");
	const rawFields = dealiasData(options.data, select);
	const res = await fetch(`${dsUrl(actionId)}/records/new`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify({ fields: rawFields })
	});
	if (!res.ok) throw new Error(`datasource create failed for action "${actionId}": ${await describeFailure(res)}`);
	const record = await res.json();
	return {
		id: record.id,
		fields: aliasFields(record.fields, select)
	};
}
/**
* Updates a record by ID and returns it. Only the fields in `data` change.
*
* @example
* const record = await ds.update(editPost, {
*   id: "record-id",
*   data: { title: "Cafes" },
* })
*/
async function updateRecord(action, options) {
	assertCanChange(`ds.update "${action.id}"`);
	if (!options.id) throw new Error(`datasource update: id must not be empty`);
	const target = resolveTarget(action, "update");
	const { actionId, select } = target;
	await requireFilterMatch(target, options.id, "update");
	const rawFields = dealiasData(options.data, select);
	const res = await fetch(`${dsUrl(actionId)}/records/${options.id}`, {
		method: "PATCH",
		headers: {
			"Content-Type": "application/json",
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify({ fields: rawFields })
	});
	if (!res.ok) throw new Error(`datasource update failed for action "${actionId}": ${await describeFailure(res)}`);
	const record = await res.json();
	return {
		id: record.id,
		fields: aliasFields(record.fields, select)
	};
}
/**
* Deletes a record by ID.
*
* @example
* await ds.delete(removePost, { id: "record-id" })
*/
async function deleteRecord(action, options) {
	assertCanChange(`ds.delete "${action.id}"`);
	const target = resolveTarget(action, "delete");
	const { actionId } = target;
	await requireFilterMatch(target, options.id, "delete");
	const res = await fetch(`${dsUrl(actionId)}/records/${options.id}`, {
		method: "DELETE",
		headers: {
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		}
	});
	if (!res.ok) throw new Error(`datasource delete failed for action "${actionId}": ${await describeFailure(res)}`);
}
function resolveTarget(subject, operation) {
	const declaredBy = operation === "read" ? "defineQuery" : "defineMutation";
	assert(isDatasourceAction(subject), () => `Expected an action from ${declaredBy} but got ${JSON.stringify(subject)}`);
	const action = subject;
	assert(action.resource.operation === operation, () => `action "${action.id}" is declared as ${action.resource.operation}, not ${operation}`);
	return {
		actionId: action.id,
		select: action.resource.fields ?? {},
		filterFields: action.resource.filterFields,
		filter: action.resource.filter
	};
}
/**
* The id suffix of the READ action that app-sync declares for each mutation with a filter.
*
* Never change it. App-sync ships with the pod, and an app keeps the SDK version it pinned, so the
* two can differ in age and still must agree.
*/
var FILTER_CHECK_SUFFIX = "__check";
/**
* Before an update or a delete, reads the record through the mutation's filter. It reads with the
* READ action that app-sync declares for the mutation, because the datasource refuses a read through
* a write action. A record that does not match throws "not found", and the caller sends no write.
*
* The record can still change between this read and the write. Another request can change a field
* that the filter reads, and a date token can pass midnight. Only the fields that the filter
* compares with a user token stay out of reach of this mutation, because `defineMutation` keeps
* them out of `fields`.
*/
async function requireFilterMatch(target, id, operation) {
	if (target.filter === void 0) return;
	const check = {
		actionId: `${target.actionId}${FILTER_CHECK_SUFFIX}`,
		select: {},
		filterFields: target.filterFields,
		filter: target.filter
	};
	const notFound = () => /* @__PURE__ */ new Error(`datasource ${operation} failed for action "${target.actionId}": record "${id}" not found`);
	const filterCriteria = await readFilterCriteria(check, [], readFreshUser);
	if (filterCriteria === null) throw notFound();
	const res = await fetch(`${dsUrl(check.actionId)}/records/${id}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-User-Timezone": readUserTimezone() ?? "UTC",
			Authorization: `Bearer ${readSessionToken()}`,
			...refererHeader()
		},
		body: JSON.stringify({
			options: { userLocale: "en-US" },
			filterCriteria
		})
	});
	if (res.status === 404) throw notFound();
	if (!res.ok) throw new Error(`datasource ${operation} failed for action "${target.actionId}": ${await describeFailure(res)}`);
	if (await res.text() === "") throw notFound();
}
/**
* The filter a read sends: the query's enforced filter, with its tokens, AND the `where`
* filters. `null` when the enforced filter matches no rows for this visitor. The read then sends
* no request and returns nothing.
*/
async function readFilterCriteria(target, filters, readUser = async () => readStandInUser() ?? readSoftrContext().user) {
	const groups = [];
	const enforced = target.filter?.filterConditionGroup;
	if (enforced !== void 0) {
		const forVisitor = readsVisitor(enforced) ? filterForVisitor(enforced, toVisitor(await readUser())) : enforced;
		if (forVisitor === null) return null;
		groups.push(dealias(forVisitor, requireDefined(target.filterFields, "an action with a filter declares filterFields")));
	}
	const requested = filters.length ? buildFilterCriteria(andAll(filters)).filterConditionGroup : void 0;
	if (requested !== void 0) groups.push(dealias(requested, target.select));
	if (groups.length === 0) return {};
	return { filterConditionGroup: groups.length === 1 ? groups[0] : andGroups(groups) };
	function dealias(group, aliases) {
		return requireDefined(dealiasFilterCriteria({ filterConditionGroup: group }, aliases).filterConditionGroup);
	}
}
function toVisitor(user) {
	if (user === null) return null;
	const properties = user.properties;
	const aliasOf = new Map(Object.entries(softrConfig().user?.properties ?? {}).map(([alias, fieldId]) => [fieldId, alias]));
	return {
		email: user.email,
		field(key) {
			const alias = aliasOf.get(key);
			assert(alias !== void 0, () => `the enforced filter reads USER:::${key}, a field that softr.json does not declare under user.properties`);
			return properties[alias];
		}
	};
}
function aliasFields(fields, aliases) {
	const result = {};
	for (const [alias, fieldId] of Object.entries(aliases)) result[alias] = fields[fieldId] ?? null;
	return result;
}
function dealiasData(data, select) {
	const result = {};
	for (const [alias, value] of Object.entries(data)) result[select[alias] ?? alias] = value;
	return result;
}
export { INTERNAL_KIND as _, exportRecords as a, readFilterCriteria as c, updateRecord as d, defineMutation as f, makeSortSet as g, makeFieldSet as h, dsUrl as i, refererHeader as l, makeChain as m, deleteRecord as n, getRecord as o, defineQuery as p, describeFailure as r, listRecords as s, createRecord as t, resolveTarget as u, buildOrderBy as v };
