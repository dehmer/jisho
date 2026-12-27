#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { glob } from 'glob'

const indicies = {
	'01': 12,
	'pre-01': 11,
	'02': 10,
	'pre-02': 9,
	'03': 8,
	'04': 7,
	'05': 6,
	'06': 5,
	'07': 4,
	'08': 3,
	'09': 2,
	'10': 1
}

const directory = '/Users/dehmer/Public/Data/jp-resources/kanken'

;(async () => {
	const files = await glob(`${directory}/*.txt`)
	const lines = files.flatMap(filename => {
		const level = filename.match(/^.*\/level-(.*)\..*$/, 'g')[1]
		const kanji = readFileSync(filename, 'utf8').split(/\r?\n/)
		return kanji.map(literal => [literal, level, indicies[level]])
	}).map(xs => xs.join('\t'))

	const content =
		[
			'\\COPY kanken FROM STDIN',
			...lines,
			'\\.',
			''
		].join('\n')

	writeFileSync('pg/data/kanken.sql', content)
})()
