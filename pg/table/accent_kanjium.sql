
--
-- Pitch accent table (staging)
-- Note: Raw data is matched with dictionary entries after import.
-- Reference: https://github.com/mifunetoshiro/kanjium/blob/master/data/source_files/raw/accents.txt

CREATE TABLE accent_kanjium (
    surface_txt text, -- kanji or kana/romaji
    reading_txt text,
    patterns text -- comma-separate pitch accent patterns
);
