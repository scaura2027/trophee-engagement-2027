// src/lib/field-text.ts
/**
* The text a field value reads as. A SELECT and a linked record answer with their own `{ id, label }`
* object, and a multi-value field with a list of them, so handing the value straight to a string is what
* writes `[object Object]` onto the page.
*
* It takes `unknown` because that is what a record's fields are: a loader's rows and a read a page makes
* itself both hand over values the schema alone describes.
*/
function fieldText(value) {
	if (value === null || value === void 0) return "";
	if (Array.isArray(value)) return value.map(fieldText).filter((text) => text !== "").join(", ");
	if (typeof value === "object") return "label" in value ? fieldText(value.label) : "";
	return String(value);
}
// src/lib/field-values.ts
/** The id behind a SELECT, whichever shape the read answered with. */
function linkId(value) {
	const first = Array.isArray(value) ? value[0] : value;
	const id = typeof first === "object" && first !== null ? first.id : first;
	return id === void 0 || id === "" ? null : id;
}
/**
* A linked record or a multi-value SELECT, one entry or several, as `{ id, label }` pairs. A link's label
* is the linked table's primary field, so it can be a number, a SELECT or a link too: it reads as its text.
*/
function linksOf(value) {
	return (Array.isArray(value) ? value : value === null || value === void 0 ? [] : [value]).map((entry) => ({
		id: entry.id,
		label: fieldText(entry.label)
	}));
}
/** A date or time field, which reads back as null when the record has no value for it. */
function dateText(value) {
	return typeof value === "string" && value !== "" ? value : null;
}
/** A number field, which reads back as null when the record has no value for it. */
function numberOf(value) {
	return typeof value === "number" ? value : null;
}
/** The ids a multi-value search param carries, comma-separated: `?status=c1,c2`. */
function idsOf(value) {
	return value === void 0 ? [] : value.split(",").filter((id) => id !== "");
}
/** The search param a set of ids writes back, absent when the set is empty. */
function paramOf(ids) {
	return ids.length === 0 ? void 0 : ids.join(",");
}
export { numberOf as a, linksOf as i, idsOf as n, paramOf as o, linkId as r, fieldText as s, dateText as t };
