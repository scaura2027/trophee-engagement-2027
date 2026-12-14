/// <reference types="node" />
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toCsv } from './csv.ts'

const BOM = '\uFEFF'

test('a file starts with a byte order mark and ends its lines with CRLF', () => {
  assert.equal(
    toCsv({ columns: ['Name', 'Age'], rows: [['Ada', 36]] }),
    `${BOM}Name,Age\r\nAda,36\r\n`,
  )
})

test('a comma, a quote or a line break quotes the cell', () => {
  const csv = toCsv({
    columns: ['Note'],
    rows: [['a, b'], ['say "hi"'], ['one\ntwo'], ['one\r\ntwo']],
  })
  assert.equal(
    csv,
    `${BOM}Note\r\n"a, b"\r\n"say ""hi"""\r\n"one\ntwo"\r\n"one\r\ntwo"\r\n`,
  )
})

test('a cell a spreadsheet would read as a formula is written as text', () => {
  const csv = toCsv({
    columns: ['Name'],
    rows: [['=HYPERLINK("http://x")'], ['+1'], ['-1'], ['@sum'], ['\tx'], ['\rx'], ['a=b']],
  })
  assert.equal(
    csv,
    `${BOM}Name\r\n"'=HYPERLINK(""http://x"")"\r\n'+1\r\n'-1\r\n'@sum\r\n'\tx\r\n"'\rx"\r\na=b\r\n`,
  )
})

test('a number is written as it is, a negative one too', () => {
  assert.equal(toCsv({ columns: ['n'], rows: [[-2.5], [0]] }), `${BOM}n\r\n-2.5\r\n0\r\n`)
})

test('an empty file still has its header', () => {
  assert.equal(toCsv({ columns: ['Name'], rows: [] }), `${BOM}Name\r\n`)
})
