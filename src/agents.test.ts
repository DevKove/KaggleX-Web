import { describe, expect, it } from "vitest";
import { buildAgentSystemPrompt, extractCode, extractPythonCode, type AgentRequest } from "./agents";

const base: AgentRequest = {
  provider: "openai",
  apiKey: "test-key",
  model: "gpt-test",
  role: "ml",
  messages: [],
  project: { name: "Titanic", url: "https://kaggle.com/competitions/titanic", target: "Survived", metric: "accuracy", description: "Classificação binária" },
  datasets: [{ name: "train.csv", kind: "train", rows: 891, columns: ["PassengerId", "Survived"], content: "PassengerId,Survived\n1,0\n2,1" }],
  includeSample: false
};

describe("KagglePilot AI agents", () => {
  it("builds project context without sending data samples by default", () => {
    const prompt = buildAgentSystemPrompt(base);
    expect(prompt).toContain("Titanic");
    expect(prompt).toContain("Survived");
    expect(prompt).toContain("PassengerId");
    expect(prompt).not.toContain("1,0");
  });

  it("includes a bounded sample only when explicitly authorized", () => {
    const prompt = buildAgentSystemPrompt({ ...base, includeSample: true });
    expect(prompt).toContain("Amostra explicitamente autorizada");
    expect(prompt).toContain("1,0");
  });

  it("extracts multiple fenced code blocks", () => {
    const answer = "Python:\n\n```python\nprint('ok')\n```\n\nTS:\n\n```typescript\nconst ok: boolean = true;\n```";
    expect(extractCode(answer)).toContain("print('ok')");
    expect(extractCode(answer)).toContain("const ok: boolean = true;");
    expect(extractPythonCode(answer)).toBe("print('ok')");
  });
});