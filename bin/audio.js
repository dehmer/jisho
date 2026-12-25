#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { glob } from 'glob'
import { parseBuffer } from 'music-metadata'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const directory = '/Users/dehmer/Public/Data/jp-resources/audio/anki'
// const directory = '/Users/dehmer/Public/Data/jp-resources/audio/anki/alternatives'

const extractMetadata = async filename => {
  const fileBuffer = await readFile(filename)

  // 3. Parse audio metadata
  const metadata = await parseBuffer(fileBuffer)
  const { format } = metadata

  // console.log(format)

  return {
    container: format.container ?? null, // e.g., 'MPEG', 'Ogg', 'WAVE', 'FLAC'
    codec: format.codec ?? null,         // e.g., 'MP3', 'Opus', 'PCM'
    sampleRate: format.sampleRate ?? null, // in Hz (e.g., 44100)
    bitrate: format.bitrate ?? null,
    channels: format.numberOfChannels ?? null,
    numberOfSamples: format.numberOfSamples ?? null,
    duration: format.duration,
    data: `\\\\x${fileBuffer.toString('hex')}`
  }
}

;(async () => {
  const files = await glob(`${directory}/*.mp3`)
  const { audio, anki } = await files.reduce(async (acc, filename) => {
    const { audio, anki } = await acc
    const uuid = randomUUID()
    const basename = path.basename(filename, path.extname(filename))
    let surface = basename
    let reading = undefined

    if (basename.includes('-')) {
      const tokens = basename.split('-')
      surface = tokens[0]
    } else if (basename.includes(',')) {
      const tokens = basename.split(',')
      surface = tokens[0]
      reading = tokens[1]
    }

    const metadata = await extractMetadata(filename)

    audio.push(
      [uuid, ...Object.values(metadata)].map(x => x ? x : '\\N').join('\t')
    )

    anki.push(
      [uuid, surface, reading].map(x => x ? x : '\\N').join('\t')
    )

    return acc
  }, { audio: [], anki: [] })

	const audioContent =
		[
			'\\COPY audio FROM STDIN',
			...audio,
			'\\.',
			''
		].join('\n')

  const ankiAudioContent =
		[
			'\\COPY anki_audio FROM STDIN',
			...anki,
			'\\.',
			''
		].join('\n')

   writeFileSync('pg/data/audio.sql', audioContent)
   writeFileSync('pg/data/anki_audio.sql', ankiAudioContent)

  // console.log(JSON.stringify(audio, null, 2))
  // console.log(JSON.stringify(anki, null, 2))
})()
