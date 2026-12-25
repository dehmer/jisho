
--
-- Pitch accent table (staging)
-- Note: Raw data is matched with dictionary entries after import.
--
CREATE TABLE accent_raw (
    surface_txt text, -- kanji or kana/romaji
    reading_txt text,
    patterns text -- comma-separate pitch accent patterns
);
