//#region src/datasource/filter.d.ts
interface FilterCriteria {
  filterConditionGroup?: FilterConditionGroup;
}
interface FilterConditionGroup {
  logicalOperator: LogicalOperator;
  filters: Filter[];
  filterGroups: FilterConditionGroup[];
}
type LogicalOperator = "AND" | "OR";
type FilterOperator = "IS" | "IS_NOT" | "EQUAL" | "NOT_EQUAL" | "IS_EMPTY" | "IS_NOT_EMPTY" | "IS_ONE_OF" | "IS_NONE_OF" | "HAS_ALL_OF" | "CONTAINS" | "INLINE_CONTAINS" | "GT" | "LT" | "GTE" | "LTE" | "BETWEEN" | "IS_NOT_BETWEEN" | "DOES_NOT_CONTAINS" | "STARTS_WITH" | "ENDS_WITH";
type ConditionFieldType = "TEXT" | "BOOLEAN" | "NUMERIC" | "ARRAY" | "DATE";
interface Filter {
  subject: string;
  operator: FilterOperator;
  value?: unknown;
  type: ConditionFieldType;
}
type ConstructableFilter = Filter & {
  [INTERNAL_KIND]: "FILTER";
};
type ConstructableFilterGroup = {
  logicalOperator: LogicalOperator;
  filters: Array<ConstructableFilter | ConstructableFilterGroup>;
  [INTERNAL_KIND]: "LOGICAL_GROUP";
};
interface SortingOptionItem {
  sortingField: string;
  sortType: "ASC" | "DESC";
}
type ConstructableOrderBy = SortingOptionItem & {
  [INTERNAL_KIND]: "ORDER_BY";
};
type AnyConstructable = ConstructableFilter | ConstructableFilterGroup;
declare const INTERNAL_KIND: unique symbol;
//#endregion
export { AnyConstructable, ConstructableFilter, ConstructableFilterGroup, ConstructableOrderBy, FilterCriteria };