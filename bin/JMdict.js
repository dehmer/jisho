#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { XMLParser } from 'fast-xml-parser'
import * as R from 'ramda'
import { normalize } from '../src/jmdict/normalize.js'
import { join } from '../src/string.js'

const options = {
  ignoreAttributes: false,
  attributeNamePrefix: '',
  processEntities: false // keep entities as is; don't resolve
}

const filename = '/Users/dehmer/Public/Data/jp-resources/JMdict'
const xml = readFileSync(filename, 'utf8')
const parser = new XMLParser(options)
const raw = parser
  .parse(xml)
  .JMdict.entry

const entries = raw.map(normalize)

const initial = {
  headword_reading: [],
  headword_kanji: [],
  headword_tag: [],
  meaning: [],
  meaning_tag: []
}

const data = entries.reduce((acc, { sequence, ...entry}) => {

  // Individual headword (reading, kanji) entries
  // are 0-index (`idx`) with readings coming first.
  // Order carries meaning: preferred reading/kanji forms come first.

  entry.headword.reduce((acc, [type, ...headword], idx) => {
    // Split reading and kanji into separate staging areas.

    if (type === 'reading') {
      // Handle optional reading restriction:
      const tuple =
        headword.length === 2
          ? [sequence, idx, headword[0], '\\N'] // no restriction
          : [sequence, idx, ...R.take(2, headword)]

      acc.headword_reading.push(tuple)
    } else if (type === 'kanji') {
      acc.headword_kanji.push([sequence, idx, headword[0]])
    }

    // Push tags for both reading and kanji:
    R.last(headword).forEach(tag => acc.headword_tag.push([sequence, idx, ...tag.split(':')]))
    return acc
  }, acc)

  entry.meaning.reduce((acc, meaning, idx) => {
    const { tags, remark, ...rest } = meaning
    tags.forEach(tag => acc.meaning_tag.push([sequence, idx, ...tag.split(':')]))
    Object.entries(rest).forEach(([key /*, tags */]) => {
      const [_, lang, text] = key.match(/^(\w{3}):(.*)$/)
      if (text.includes('\\')) return
      acc.meaning.push([sequence, idx, lang, text])
    })
    return acc
  }, acc)

  return acc
}, initial)


const headword_reading = () => [
  '',
  '\\COPY headword_reading FROM STDIN',
  ...data.headword_reading.map(join('\t')),
  '\\.',
  ''
].join('\n')

const headword_kanji = () => [
  '',
  '\\COPY headword_kanji FROM STDIN',
  ...data.headword_kanji.map(join('\t')),
  '\\.',
  ''
].join('\n')

const headword_tag = () => [
  '',
  '\\COPY headword_tag FROM STDIN',
  ...data.headword_tag.map(join('\t')),
  '\\.',
  ''
].join('\n')

const meaning = () => [
  '',
  '\\COPY meaning FROM STDIN',
  ...data.meaning.map(join('\t')),
  '\\.',
  ''
].join('\n')

const meaning_tag = () => [
  '',
  '\\COPY meaning_tag FROM STDIN',
  ...data.meaning_tag.map(join('\t')),
  '\\.',
  ''
].join('\n')

const files = {
  headword_reading,
  headword_kanji,
  headword_tag,
  meaning,
  meaning_tag,
}

Object.entries(files).forEach(([filename, fn]) => {
  writeFileSync(`pg/data/${filename}.sql`, fn())
})
