
--
--
--
CREATE TABLE kanji (
  literal text UNIQUE PRIMARY KEY,
  radical integer,
  strokes integer,
  grade integer,
  jlpt integer,
  frequency integer,
  onyomi text,
  kunyomi text,
  nanori text
);

COMMENT ON COLUMN kanji.literal IS 'Actual single kanji literal.';
COMMENT ON COLUMN kanji.radical IS 'Classical radical number in range 1 to 214.';
COMMENT ON COLUMN kanji.strokes IS 'Accepted stroke count.';
