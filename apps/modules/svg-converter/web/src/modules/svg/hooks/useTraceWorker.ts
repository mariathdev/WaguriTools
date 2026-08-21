import { useCallback, useEffect, useRef, useState } from 'react';
import type { TraceRequest, TraceResponse } from '@/modules/svg/workers/trace.worker';

interface TraceState {
  svg: string | null;
  isProcessing: boolean;
  error: string | null;
}

// Small debounce in case trace() ever fires from rapid-fire callers (e.g. a
// fast sequence of file drops) — a single trace can take from tens of ms to
// multiple seconds depending on image complexity.
const DEBOUNCE_MS = 250;

export function useTraceWorker() {
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [state, setState] = useState<TraceState>({ svg: null, isProcessing: false, error: null });

  useEffect(() => {
    const worker = new Worker(new URL('../workers/trace.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<TraceResponse>) => {
      const response = event.data;
      // Stale responses (superseded by a newer request) are dropped.
      if (response.id !== requestIdRef.current) return;

      if (response.ok) {
        setState({ svg: response.svg, isProcessing: false, error: null });
      } else {
        setState({ svg: null, isProcessing: false, error: response.error });
      }
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const trace = useCallback((imageData: ImageData) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const worker = workerRef.current;
      if (!worker) return;

      const id = ++requestIdRef.current;
      setState((prev) => ({ ...prev, isProcessing: true, error: null }));

      const request: TraceRequest = { id, imageData };
      worker.postMessage(request);
    }, DEBOUNCE_MS);
  }, []);

  return { ...state, trace };
}
