
--
-- General audio: headwords/readings, sentences, recordings.
--
CREATE TABLE audio (
    uuid uuid PRIMARY KEY,
    container text NOT NULL,
    codec text,
    sample_rate int NOT NULL,
    bit_rate float4 NOT NULL,
    channels smallint NOT NULL,
    samples int,
    duration float4, -- seconds (fractions)
    data bytea NOT NULL
);