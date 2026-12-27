#!/usr/bin/env node
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { randomUUID, createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { DatabaseSync } from 'node:sqlite'
import { parseBuffer } from 'music-metadata'

const directory = '/Users/dehmer/Public/Data/jp-resources/anki'

const files = {
  'Core_1k': {
    filename: 'Japanese_Core_1K_Vocab__Natural_Audio_Mnemonics_and_Type',
    fields: [
      ['Word', 'text'],
      ['Reading', 'text'],
      ['Example Sentence', 'text'], // '<br>'-delimited
      ['Sentence Transliteration', 'text'],
      ['Word Audio', 'sound'], // '[sound:' + audio + '.mp3]' (0, 1 or 2)
      ['Sentence Audio', 'sound'] // 0, 1 or 2
    ]
  }
}

const fieldIndices = (db, fields) => {
    const row = db.prepare('SELECT models FROM col LIMIT 1').get()
    const models = JSON.parse(row.models)
    const { flds } = Object.values(models)[0] // single value with 'flds' attribute
    const names = flds.map(x => x.name)

    return fields.reduce((acc, field) => {
      const index = names.indexOf(field[0])
      acc.push([...field, index])
      return acc
    }, [])
}

const parseValue = (fields, descriptor) => {
  const raw = fields[descriptor[2]]

  if (descriptor[1] === 'text') return raw.split('<br><br>').map(x => x.replaceAll(/\r?\n/g, ''))
  else if (descriptor[1] === 'sound') return [...raw.matchAll(/\[sound:([^\]]+)\]/g)].map(x => x[1])
  else return raw
}

const extractFields = (note, descriptors) => {
  const fields = note.flds.split('\x1f')
  return descriptors.reduce((acc, descriptor) => {
    acc.push(parseValue(fields, descriptor))
    return acc
  }, [])
}

const mediaLookup = async source => {
    const mediaPath = path.join(directory, files[source].filename, 'media')
    const mediaRaw = await readFile(mediaPath, 'utf8')
    const media = JSON.parse(mediaRaw)
    const mediaEntries = Object.entries(media)
      .filter(([k, v]) => v.endsWith('.mp3'))
      .map(([k, v]) => [v, k])

    return Object.fromEntries(mediaEntries)
}

const loadAudio = async (source, lookup, name) => {
  const id = lookup[name]
  const filename = path.join(directory, files[source].filename, id)
  const audioBuffer = await readFile(filename)
  return audioBuffer
}

const extractMetadata = async fileBuffer => {
  // 3. Parse audio metadata
  const fingerprint = createHash('sha256')
  fingerprint.update(fileBuffer)

  const metadata = await parseBuffer(fileBuffer)
  const { format } = metadata

  return {
    fingerprint: `\\\\x${fingerprint.digest('hex')}`,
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

const wordAudio = (source, card) => {
    const surface = card[0][0]
    const reading = card[0][0] !== card[1][0] ? card[1][0] : null
    const audios = card[4] // 1 or more

    return audios.map(audio => [
      randomUUID(),
      source,
      'word',
      surface,
      reading,
      audio
    ])
}

const sentenceAudio = (source, card) => {
  const sentences = card[2]
  const readings = card[3]
  const audios = card[5]
  if (sentences.length !== readings.length) return []
  if (readings.length !== audios.length) return []

  // Skip if readings contain HTML markup.
  for (let reading of readings) {
    if (reading.includes('<')) return []
  }

  return sentences.map((sentence, index) => [
    randomUUID(),
    source,
    'sentence',
    sentence,
    readings[index].replaceAll(' ', ''),
    audios[index]
  ])
}

;(async () => {
  await Object.keys(files).reduce(async (acc, source) => {
    const collection = path.join(directory, files[source].filename, 'collection.anki21')
    const db = new DatabaseSync(collection, { readOnly: true })

    const descriptors = fieldIndices(db, files[source].fields)
    const lookup = await mediaLookup(source)

    const notes = db.prepare('SELECT id, mid, flds FROM notes').all()
    const cards = await notes.reduce(async (acc, note) => {
      const cards = await acc
      const fields = extractFields(note, descriptors)
      cards.push(fields)
      return cards
    }, [])

    db.close()

    // Collect words/sentences:
    const entries = cards.reduce((acc, card) => {
      acc.push(...wordAudio(source, card))
      acc.push(...sentenceAudio(source, card))
      return acc
    }, [])

    const audio = await entries.reduce(async (acc, entry) => {
      const lines = await acc
      const [uuid, source, type, surface, reading, name] = entry
      const audioBuffer = await loadAudio(source, lookup, name)
      const metadata = await extractMetadata(audioBuffer)
      lines.push([
        uuid, source, type, surface, reading,
        ...Object.values(metadata)
      ].map(x => x ? x : '\\N').join('\t'))

      return lines
    }, [])

    const content =
      [
        '\\COPY audio FROM STDIN',
        ...audio,
        '\\.',
        ''
      ].join('\n')

    writeFileSync('pg/data/audio.sql', content)

    await acc
    return acc
  }, {})
})()
