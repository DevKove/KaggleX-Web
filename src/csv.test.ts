import { describe, expect, it } from "vitest";
import { auditCSV, inspectCSV, inspectImportedContent, parseCSV, validateCSV } from "./csv";

describe("CSV", () => {
  it("lê cabeçalho, CRLF e campos entre aspas", () => {
    const parsed = parseCSV('id,name\r\n1,"Ana, Silva"\r\n2,"João"');
    expect(parsed.headers).toEqual(["id", "name"]);
    expect(parsed.rows).toEqual([["1", "Ana, Silva"], ["2", "João"]]);
    expect(parsed.delimiter).toBe(",");
  });

  it("detecta BOM e separador ponto e vírgula", () => {
    const parsed = parseCSV('\uFEFFid;nome\n1;Ana\n2;Bia');
    expect(parsed.headers).toEqual(["id", "nome"]);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.delimiter).toBe(";");
  });

  it("inspeciona ausentes, únicos e tipo", () => {
    expect(inspectCSV("age,city\n20,SP\n,SP")).toEqual([
      { name: "age", missing: 1, unique: 1, type: "numérica" },
      { name: "city", missing: 0, unique: 1, type: "texto" }
    ]);
  });

  it("detecta duplicatas, colunas vazias e constantes", () => {
    const audit = auditCSV("id,flag,empty\n1,yes,\n1,yes,");
    expect(audit.duplicateRows).toBe(1);
    expect(audit.emptyColumns).toEqual(["empty"]);
    expect(audit.constantColumns).toContain("flag");
  });

  it("valida estrutura, quantidade e valores vazios", () => {
    expect(validateCSV("id,target\n1,0\n2,1", "id,target\n1,0\n2,0").valid).toBe(true);
    expect(validateCSV("id,target\n1,0", "id,target\n1,0\n2,0").valid).toBe(false);
    expect(validateCSV("id,target\n1,", "id,target\n1,0").errors).toContain("Há valores vazios na submissão.");
  });
});
describe("Importação de arquivos", () => {
  it("extrai campos e quantidade de registros de JSON em array", () => {
    expect(inspectImportedContent('[{"id":1,"name":"Ana"},{"id":2,"city":"SP"}]', "train.json"))
      .toEqual({ headers: ["id", "name", "city"], rows: 2 });
  });
  it("aceita JSON com propriedade data", () => {
    expect(inspectImportedContent('{"data":[{"x":1}]}', "dados.json"))
      .toEqual({ headers: ["x"], rows: 1 });
  });
  it("rejeita JSON inválido", () => {
    expect(() => inspectImportedContent("{", "dados.json")).toThrow("não contém JSON válido");
  });
});
