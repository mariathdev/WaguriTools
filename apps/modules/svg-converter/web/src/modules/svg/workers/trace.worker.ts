import { vectorize } from '@/modules/svg/lib/vectorize/engine';

export interface TraceRequest {
  id: number;
  imageData: ImageData;
}

export type TraceResponse =
  | { id: number; ok: true; svg: string }
  | { id: number; ok: false; error: string };

self.onmessage = async (event: MessageEvent<TraceRequest>) => {
  const { id, imageData } = event.data;

  try {
    const svg = await vectorize(imageData);
    const response: TraceResponse = { id, ok: true, svg };
    self.postMessage(response);
  } catch (error) {
    const response: TraceResponse = {
      id,
      ok: false,
      error: error instanceof Error ? error.message : 'Unknown tracing error'
    };
    self.postMessage(response);
  }
};
