/// <reference lib="webworker" />
declare const loadPyodide: (options: { indexURL: string }) => Promise<{ runPythonAsync: (code: string) => Promise<unknown> }>;
let pyodide: Awaited<ReturnType<typeof loadPyodide>> | null = null;
self.onmessage = async (event: MessageEvent<{ id: string; code: string }>) => {
  const { id, code } = event.data;
  try {
    if (!pyodide) {
      importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
      pyodide = await loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
    }
    const value = await pyodide.runPythonAsync(code);
    self.postMessage({ id, ok: true, output: value === undefined ? "Execução concluída." : String(value) });
  } catch (error) {
    self.postMessage({ id, ok: false, error: error instanceof Error ? error.message : String(error) });
  }
};