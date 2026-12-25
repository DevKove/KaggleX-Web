export interface ParsedCSV { headers: string[]; rows: string[][]; delimiter: string }
const DELIMITERS = [",", ";", "\t", "|"];
function detectDelimiter(input: string): string {
  const line = input.replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] ?? "";
  let best = ",", bestCount = -1;
  for (const delimiter of DELIMITERS) {
    let quoted = false, count = 0;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"' && line[i + 1] === '"' && quoted) i++;
      else if (line[i] === '"') quoted = !quoted;
      else if (line[i] === delimiter && !quoted) count++;
    }
    if (count > bestCount) { best = delimiter; bestCount = count; }
  }
  return best;
}
export function parseCSV(input: string): ParsedCSV {
  const source = input.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiter(source);
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quoted) {
      if (c === '"' && source[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell.length === 0) quoted = true;
    else if (c === delimiter) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell.replace(/\r$/, "")); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell.length || row.length) { row.push(cell.replace(/\r$/, "")); rows.push(row); }
  const headers = rows.shift()?.map((value, index) => index === 0 ? value.trim() : value.trim()) ?? [];
  return { headers, rows: rows.filter(values => values.some(value => value.trim() !== "")), delimiter };
}
export function inspectCSV(text: string) {
  const { headers, rows } = parseCSV(text);
  return headers.map((name, index) => {
    const values = rows.map(row => row[index] ?? "");
    const filled = values.filter(value => value.trim() !== "");
    return { name, missing: values.length - filled.length, unique: new Set(filled).size, type: filled.length > 0 && filled.every(value => value.trim() !== "" && Number.isFinite(Number(value))) ? "numérica" : "texto" };
  });
}
export function auditCSV(text: string) {
  const { headers, rows, delimiter } = parseCSV(text);
  const columnStats = inspectCSV(text);
  const rowKeys = rows.map(row => JSON.stringify(row));
  const duplicateRows = rowKeys.length - new Set(rowKeys).size;
  const emptyColumns = columnStats.filter(column => column.missing === rows.length).map(column => column.name);
  const constantColumns = columnStats.filter(column => column.unique <= 1 && column.missing < rows.length).map(column => column.name);
  const duplicateHeaders = headers.filter((name, index) => headers.indexOf(name) !== index);
  const malformedRows = rows.filter(row => row.length !== headers.length).length;
  const warnings: string[] = [];
  if (duplicateRows) warnings.push(`${duplicateRows} linhas duplicadas`);
  if (emptyColumns.length) warnings.push(`colunas vazias: ${emptyColumns.join(", ")}`);
  if (constantColumns.length) warnings.push(`colunas constantes: ${constantColumns.join(", ")}`);
  if (duplicateHeaders.length) warnings.push(`cabeçalhos duplicados: ${[...new Set(duplicateHeaders)].join(", ")}`);
  if (malformedRows) warnings.push(`${malformedRows} linhas com número de campos diferente do cabeçalho`);
  return { delimiter: delimiter === "\t" ? "TAB" : delimiter, rows: rows.length, columns: headers.length, duplicateRows, emptyColumns, constantColumns, duplicateHeaders: [...new Set(duplicateHeaders)], malformedRows, warnings };
}
export function validateCSV(output: string, sample: string) {
  const actual = parseCSV(output), expected = parseCSV(sample), errors: string[] = [];
  if (!actual.headers.length) errors.push("Arquivo sem cabeçalho.");
  if (actual.headers.join("|") !== expected.headers.join("|")) errors.push("Cabeçalho ou ordem das colunas diferente do arquivo de exemplo.");
  if (!actual.rows.length) errors.push("O arquivo não contém linhas.");
  if (actual.rows.length !== expected.rows.length) errors.push("Quantidade de linhas diferente do sample_submission.");
  if (actual.rows.some(row => row.length !== actual.headers.length)) errors.push("Há linhas com quantidade incorreta de colunas.");
  if (actual.rows.some(row => row.some(value => value.trim() === ""))) errors.push("Há valores vazios na submissão.");
  return { valid: errors.length === 0, errors, rows: actual.rows.length };
}

export function inspectImportedContent(content: string, filename: string): { headers: string[]; rows: number } {
  if (/\\.json$/i.test(filename)) {
    let value: unknown;
    try { value = JSON.parse(content); }
    catch { throw new Error(`O arquivo ${filename} não contém JSON válido.`); }
    const root = value && typeof value === "object" ? value as Record<string, unknown> : null;
    const records = Array.isArray(value) ? value
      : Array.isArray(root?.data) ? root.data
      : Array.isArray(root?.records) ? root.records
      : [value];
    const headers = [...new Set(records.flatMap(record =>
      record && typeof record === "object" && !Array.isArray(record) ? Object.keys(record) : []
    ))];
    return { headers: headers.length ? headers : ["value"], rows: records.length };
  }
  const parsed = parseCSV(content);
  return { headers: parsed.headers, rows: parsed.rows.length };
}
