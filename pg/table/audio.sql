
--
-- General audio: headwords/readings, sentences, recordings.
--
CREATE TABLE audio (
    audio_uuid uuid PRIMARY KEY,
    source text, -- anki deck, recording or other
    "type" text, -- word or sentence
    surface_txt text NOT NULL,
    reading_txt text,
    fingerprint bytea NOT NULL, -- audio file/buffer
    container text NOT NULL,
    codec text,
    sample_rate int NOT NULL,
    bit_rate float4,
    channels smallint NOT NULL,
    samples int,
    duration float4, -- seconds (fractions)
    data bytea NOT NULL
);
