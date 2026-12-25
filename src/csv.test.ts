import { describe, expect, it } from "vitest";
import { inspectCSV, parseCSV, validateCSV } from "./csv";
describe("CSV", () => {
  it("lê cabeçalho, CRLF e campos entre aspas", () => {
    const parsed = parseCSV('id,name\r\n1,"Ana, Silva"\r\n2,"João"');
    expect(parsed.headers).toEqual(["id", "name"]);
    expect(parsed.rows).toEqual([["1", "Ana, Silva"], ["2", "João"]]);
  });
  it("inspeciona ausentes, únicos e tipo", () => {
    expect(inspectCSV("age,city\n20,SP\n,SP")).toEqual([
      { name: "age", missing: 1, unique: 1, type: "numérica" },
      { name: "city", missing: 0, unique: 1, type: "texto" }
    ]);
  });
  it("valida estrutura e quantidade de linhas", () => {
    expect(validateCSV("id,target\n1,0\n2,1", "id,target\n1,0\n2,0").valid).toBe(true);
    expect(validateCSV("id,target\n1,0", "id,target\n1,0\n2,0").valid).toBe(false);
  });
});