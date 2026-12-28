NAME = jisho
VERSION = $(shell cat .version)
SCRIPT = $(NAME)--$(VERSION).sql

$(SCRIPT): \
	pg/collation/und-u-ka-shifted-kn.sql \
	pg/function/fn_kanji.sql \
	pg/function/is_hiragana.sql \
	pg/function/is_kanji.sql \
	pg/function/is_katakana.sql \
	pg/table/entity.sql \
	pg/table/kanken.sql pg/data/kanken.sql \
	pg/table/njecd_meaning.sql \
	pg/table/kanji.sql pg/data/kanji.sql \
	pg/table/kanji_tag.sql pg/data/kanji_tag.sql pg/data/jlpt_shirabe.sql pg/post/kanji.sql\
	pg/table/kanji_meaning.sql pg/data/kanji_meaning.sql \
	pg/table/kanji_reading.sql \
	pg/view/kanji_joyo.sql \
	pg/view/kanji_jinmeiyo.sql \
	pg/view/kanji_yomi.sql \
	pg/post/tag_joyo.sql \
	pg/post/tag_jinmeiyo.sql \
	pg/view/kanji_kunyomi.sql pg/view/kanji_onyomi.sql \
	pg/table/kanken_reading.sql pg/post/kanji_reading.sql pg/post/kanken_reading_10.sql pg/post/kanken_reading.sql \
	pg/post/kanken_reference.sql \
	pg/table/radical.sql pg/data/radical.sql \
	pg/table/radical_variant.sql pg/data/radical_variant.sql \
	pg/table/sentence.sql pg/data/sentence.sql \
	pg/table/sentence_rank.sql \
	pg/table/translation.sql pg/data/translation.sql \
	pg/table/token.sql pg/data/token.sql \
	pg/table/headword_reading.sql pg/data/headword_reading.sql \
	pg/table/headword_kanji.sql pg/data/headword_kanji.sql \
	pg/table/headword_tag.sql pg/data/headword_tag.sql \
	pg/table/meaning.sql pg/data/meaning.sql \
	pg/table/meaning_tag.sql pg/data/meaning_tag.sql \
	pg/table/krad.sql pg/data/krad.sql \
	pg/table/deck.sql pg/data/deck.sql \
	pg/table/stroke.sql pg/data/stroke.sql \
	pg/table/kana.sql pg/post/kana.sql \
	pg/view/kanji_info.sql \
	pg/table/accent_kanjium.sql pg/data/accent_kanjium.sql \
	pg/table/audio.sql pg/data/audio.sql pg/view/headword_audio.sql \
	pg/table/recording.sql
	cat $^ > $@

pg/data/kanji.sql \
pg/data/kanji_tag.sql \
pg/data/kanji_meaning.sql \
pg/data/radical.sql \
pg/data/radical_variant.sql:
	bin/kanjidic2.js

pg/data/headword_reading.sql \
pg/data/headword_kanji.sql \
pg/data/headword_tag.sql \
pg/data/meaning.sql \
pg/data/meaning_tag.sql:
	bin/JMdict.js

pg/data/jlpt_shirabe.sql:
	bin/jlpt_shirabe.js

pg/data/sentence.sql pg/data/translation.sql:
	bin/sentence.js

pg/data/token.sql:
	bin/mecab.js

pg/data/krad.sql:
	bin/krad.js

pg/data/deck.sql:
	bin/deck.js

pg/data/kanken.sql:
	bin/kanken.js

pg/data/stroke.sql:
	bin/stroke.js

pg/data/accent_kanjium.sql:
	bin/accent_kanjium.js

pg/data/audio.sql:
	bin/audio.js

.PHONY: clean
clean:
	rm -f pg/data/*.sql
	rm -f ${SCRIPT}

.PHONY: install
install:
	dropdb --if-exists jisho
	createdb jisho
	psql -d jisho -1qf jisho--0.0.11.sql