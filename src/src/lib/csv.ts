/** A cell of a download: text, or a number that stays one in a spreadsheet. */
export type ExportCell = string | number

/**
 * What a download holds: the column names, then a row of cells for each record, in the same order. When
 * more records matched than the server's cap, `truncated` is set. It carries no total: a visitor with a
 * limited view must not learn how big the whole table is.
 */
export type ExportFile = {
  columns: string[]
  rows: ExportCell[][]
  truncated?: boolean
}

const BOM = '\uFEFF'

/**
 * A cell that starts with one of these is read by a spreadsheet as a formula, and rows are user data.
 * A leading apostrophe makes it text. It shows, also on a phone number that starts with + or -, which
 * is the price of a cell that cannot run.
 */
const FORMULA_START = /^[=+\-@\t\r]/

function csvCell(cell: ExportCell): string {
  // A number is not user text, so a negative one is no formula.
  if (typeof cell === 'number') return String(cell)
  const text = FORMULA_START.test(cell) ? `'${cell}` : cell
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/**
 * A file as CSV: UTF-8 with a byte order mark, so Excel reads accents, and CRLF line ends. A cell with a
 * comma, a quote or a line break is quoted.
 */
export function toCsv(file: ExportFile): string {
  const lines = [file.columns, ...file.rows].map((cells) =>
    cells.map(csvCell).join(','),
  )
  return `${BOM}${lines.join('\r\n')}\r\n`
}
