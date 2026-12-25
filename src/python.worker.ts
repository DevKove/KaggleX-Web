/// <reference lib="webworker" />
type PyodideRuntime = { runPythonAsync: (code: string) => Promise<unknown> };
declare const loadPyodide: (options: { indexURL: string; stdout: (text: string) => void; stderr: (text: string) => void }) => Promise<PyodideRuntime>;
let pyodide: PyodideRuntime | null = null;
let stdout: string[] = [];
let stderr: string[] = [];
self.onmessage = async (event: MessageEvent<{ id: string; code: string }>) => {
  const { id, code } = event.data;
  stdout = [];
  stderr = [];
  try {
    if (!pyodide) {
      importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
      pyodide = await loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/",
        stdout: (text: string) => stdout.push(text),
        stderr: (text: string) => stderr.push(text)
      });
    }
    const value = await pyodide.runPythonAsync(code);
    const output = [...stdout, ...stderr.map(line => "stderr: " + line), value === undefined ? "" : String(value)].filter(Boolean).join("\n");
    self.postMessage({ id, ok: true, output: output || "Execução concluída sem saída." });
  } catch (error) {
    self.postMessage({ id, ok: false, error: [...stderr, error instanceof Error ? error.message : String(error)].join("\n") });
  }
};
