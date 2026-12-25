export interface ParsedCSV { headers: string[]; rows: string[][] }
export function parseCSV(input: string): ParsedCSV {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"' && input[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell.length === 0) quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell.length || row.length) { row.push(cell.replace(/\r$/, "")); rows.push(row); }
  const headers = rows.shift()?.map(value => value.trim()) ?? [];
  return { headers, rows: rows.filter(values => values.some(value => value.trim() !== "")) };
}
export function inspectCSV(text: string) {
  const { headers, rows } = parseCSV(text);
  return headers.map((name, index) => {
    const values = rows.map(row => row[index] ?? "");
    const filled = values.filter(Boolean);
    return { name, missing: values.length - filled.length, unique: new Set(filled).size, type: filled.length > 0 && filled.every(value => Number.isFinite(Number(value))) ? "numérica" : "texto" };
  });
}
export function validateCSV(output: string, sample: string) {
  const actual = parseCSV(output), expected = parseCSV(sample), errors: string[] = [];
  if (!actual.headers.length) errors.push("Arquivo sem cabeçalho.");
  if (actual.headers.join("|") !== expected.headers.join("|")) errors.push("Cabeçalho ou ordem das colunas diferente do arquivo de exemplo.");
  if (!actual.rows.length) errors.push("O arquivo não contém linhas.");
  if (actual.rows.length !== expected.rows.length) errors.push("Quantidade de linhas diferente do sample_submission.");
  if (actual.rows.some(row => row.length !== actual.headers.length)) errors.push("Há linhas com quantidade incorreta de colunas.");
  return { valid: errors.length === 0, errors, rows: actual.rows.length };
}