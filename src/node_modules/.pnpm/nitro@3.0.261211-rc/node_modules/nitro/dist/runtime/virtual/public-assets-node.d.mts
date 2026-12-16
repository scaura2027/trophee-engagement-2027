export declare const readAsset: (id: string, range?: {
  start: number;
  end: number;
}) => Promise<Buffer | Uint8Array | ReadableStream<Uint8Array> | null | undefined>;