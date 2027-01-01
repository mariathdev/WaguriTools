import { makeDocument, type Task } from './document';
self.onmessage = async ({ data }: MessageEvent<Task>) => {
  try {
    const result = await makeDocument(data);
    self.postMessage(result, { transfer: [result.bytes.buffer] });
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : 'file',
    });
  }
};
