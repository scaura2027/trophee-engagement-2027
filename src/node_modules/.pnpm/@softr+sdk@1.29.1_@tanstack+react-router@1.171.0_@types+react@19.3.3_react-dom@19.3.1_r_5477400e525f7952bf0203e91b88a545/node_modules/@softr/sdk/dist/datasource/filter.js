import { assert } from "../assertions.js";

//#region src/datasource/filter.ts
const INTERNAL_KIND = Symbol("KIND");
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
	const { [INTERNAL_KIND]: _,...rest } = item;
	return rest;
}
function isFilterGroup(item) {
	return item[INTERNAL_KIND] === "LOGICAL_GROUP";
}
function isFilter(item) {
	return item[INTERNAL_KIND] === "FILTER";
}

//#endregion
export { INTERNAL_KIND, andGroups, buildFilterCriteria, buildOrderBy, dealiasFilterCriteria, dealiasOrderBy };