
--
--
--
CREATE VIEW headword_audio AS

-- kanji + reading:
SELECT headword_kanji.seq_no, surface_txt,
       audio.reading_txt, audio_uuid
FROM   audio
JOIN   headword_kanji ON kanji_txt = surface_txt
JOIN   headword_reading ON headword_reading.reading_txt = audio.reading_txt
WHERE  "type" = 'word'
AND    audio.reading_txt IS NOT NULL
AND    headword_kanji.seq_no = headword_reading.seq_no
UNION

-- reading-only as surface:
SELECT seq_no, audio.surface_txt,
       null AS reading_txt, audio_uuid
FROM   audio
JOIN   headword_reading ON headword_reading.reading_txt = surface_txt
WHERE  "type" = 'word'
AND    audio.reading_txt IS NULL;
