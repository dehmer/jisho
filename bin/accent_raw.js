#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'

const normalizeLine =
  line =>
    line.split(/\t/).map(token => token ? token : '\\N')

const filename = '/Users/dehmer/Public/Data/jp-resources/kanjium/accents.txt'
const lines = readFileSync(filename, 'utf8')
  .split((/\r?\n/))
  .filter(line => line)
  .map(normalizeLine)

// console.log(JSON.stringify(lines, null, 2))

const content =	[
  '\\COPY accent_raw FROM STDIN',
  ...lines.map(xs => xs.join('\t')),
  '\\.',
  ''
].join('\n')

writeFileSync(`pg/data/accent_raw.sql`, content)
