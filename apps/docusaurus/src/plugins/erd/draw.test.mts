import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { drawDbml } from './draw.mts';
import { MODELS_DIR } from './index.mts';

const siteDir = path.resolve(import.meta.dirname, '../../..');
const modelsDir = path.resolve(siteDir, MODELS_DIR);

// Um DBML com erro só quebra ao desenhar, e o servidor de docs o diz num terminal que a IA não vê.
for (const model of readdirSync(modelsDir).filter((file) => file.endsWith('.dbml'))) {
  test(`Should draw the model ${model}, with a balloon for each field note`, () => {
    const dbml = readFileSync(path.join(modelsDir, model), 'utf8');
    const fieldNotes = dbml.match(/^ {2}.*note: '/gm) ?? [];

    const svg = drawDbml(dbml);

    assert.ok(fieldNotes.length > 0);
    assert.equal(svg.match(/ⓘ/g)?.length, fieldNotes.length);
  });
}

test('Should put the note of a field in its own balloon, escaped, and leave the other fields without one', () => {
  const svg = drawDbml(`Table conta {\n  id texto [pk]\n  nome texto [note: 'até "20" & <só> letras']\n}`);

  assert.match(svg, /xlink:title="até &quot;20&quot; &amp; &lt;só&gt; letras"/);
  assert.equal(svg.match(/xlink:title=/g)?.length, 1);
  assert.equal(svg.match(/ⓘ/g)?.length, 1);
});
