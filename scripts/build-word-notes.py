"""Build static word labels from the course's original example sentences.

Requires Node and the spaCy es_core_news_sm pipeline (3.8). Habla serves only
the generated annotations. The spaCy model is a build-time tool.
"""

import json
import subprocess
from pathlib import Path

import spacy


ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = """
import { lessons } from './docs/curriculum.js';
import { writingPrompts } from './docs/study-data.js';
import { dialogues } from './docs/lesson-dialogues.js';
const phrases = lessons.flatMap(lesson => [...lesson.pairs, ...(lesson.cue ? [lesson.cue] : [])]);
phrases.push(...writingPrompts, ...Object.values(dialogues).flat());
console.log(JSON.stringify([...new Set(phrases.map(([text]) => text))]));
"""
article_forms = {'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas'}
fixed = {
    'hola': ('hola', 'INTJ'), 'gracias': ('gracias', 'INTJ'),
    'del': ('del', 'ADP'), 'al': ('al', 'ADP'), 'buenos': ('bueno', 'ADJ'),
    'medio': ('medio', 'ADJ'), 'cómo': ('cómo', 'ADV'), 'dónde': ('dónde', 'ADV'),
    'está': ('estar', 'VERB'), 'están': ('estar', 'VERB'),
    'intérprete': ('intérprete', 'NOUN'), 'ustedes': ('ustedes', 'PRON'),
    'usted': ('usted', 'PRON'), 'nosotros': ('nosotros', 'PRON'),
    'tú': ('tú', 'PRON'), 'yo': ('yo', 'PRON'), 'me': ('me', 'PRON'),
    'vos': ('vos', 'PRON'), 'vosotros': ('vosotros', 'PRON'),
    'se': ('se', 'PRON'), 'te': ('te', 'PRON'),
    'estudiante': ('estudiante', 'NOUN'), 'eñe': ('eñe', 'NOUN'),
    'dólares': ('dólar', 'NOUN'),
}
calendar = set('lunes martes miércoles jueves viernes sábado domingo enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split())
cardinals = set('cero dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos mil'.split())
features = ('VerbForm', 'Mood', 'Tense', 'Person', 'Number', 'Gender')


def labels(token):
    word = token.text
    lower = word.lower()
    lemma, pos = fixed.get(lower, (token.lemma_.lower().partition(' ')[0], token.pos_))
    if lower in calendar:
        lemma, pos = lower, 'NOUN'
    elif lower in cardinals:
        lemma, pos = lower, 'NUM'
    elif lower == 'español' and token.i and token.nbor(-1).lemma_.lower() in {'hablar', 'estudiar', 'en'}:
        pos = 'NOUN'
    elif pos == 'DET' and lower in article_forms:
        lemma, pos = lower, 'ARTICLE'
    values = [','.join(token.morph.get(key)) for key in features]
    if lower in {'buenos', 'dólares'}:
        values[-2:] = ['Plur', 'Masc']
    # Keep the feature positions stable while omitting unnecessary trailing empty fields.
    return [word, lemma, pos, '|'.join(values).rstrip('|')]


def main():
    phrases = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', EXAMPLES], cwd=ROOT, encoding='utf-8'))
    pipeline = spacy.load('es_core_news_sm', disable=['ner'])
    rows = []
    for phrase, document in zip(phrases, pipeline.pipe(phrases), strict=True):
        tokens = [labels(token) for token in document if not token.is_punct and not token.is_space]
        rows.append(f'  {json.dumps(phrase, ensure_ascii=False)}: {json.dumps(tokens, ensure_ascii=False, separators=(",", ":"))}')
    banner = '// Generated with scripts/build-word-notes.py from the course examples.\n'
    (ROOT / 'docs/word-labels.js').write_text(banner + 'export const wordLabels = {\n' + ',\n'.join(rows) + '\n};\n', encoding='utf-8')


if __name__ == '__main__':
    main()
