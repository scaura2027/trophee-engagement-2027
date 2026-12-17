import { WorkflowAction } from "../action.js";

//#region src/core/workflow.d.ts
type FlatValue = string | number | boolean | null;
declare function triggerWorkflow(action: WorkflowAction, payload?: Record<string, FlatValue>): Promise<void>;
declare const workflow: {
  trigger: typeof triggerWorkflow;
};
//#endregion
export { workflow };