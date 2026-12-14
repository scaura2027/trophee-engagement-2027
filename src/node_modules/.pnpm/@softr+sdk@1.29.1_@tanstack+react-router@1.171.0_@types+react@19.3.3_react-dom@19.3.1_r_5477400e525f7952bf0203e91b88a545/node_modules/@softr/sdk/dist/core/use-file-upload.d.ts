import { DatasourceAction } from "../action.js";
import { FileAttachment } from "./file-upload.js";

//#region src/core/use-file-upload.d.ts
type FileItem = {
  status: 'uploading';
  id: string;
  filename: string;
  progress: number;
  cancel: () => void;
} | (FileAttachment & {
  status: 'done';
}) | {
  status: 'error';
  id: string;
  filename: string;
  error: Error;
};
declare function useFileUpload(action: DatasourceAction, options?: {
  initialAttachments?: FileAttachment[];
}): {
  files: FileItem[];
  isUploading: boolean;
  upload: (file: File) => void;
  remove: (id: string) => void;
};
//#endregion
export { FileItem, useFileUpload };