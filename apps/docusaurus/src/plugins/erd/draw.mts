import renderDot from '@aduh95/viz.js/sync';
import { run as renderDbml } from '@softwaretechnik/dbml-renderer';
import { parse as parseDbml } from '@softwaretechnik/dbml-renderer/lib/parser.js';

// Em polegadas do Graphviz: o bastante para as linhas não encostarem nas caixas. Mais que isso alarga o
// desenho, e a letra encolhe na coluna da página.
const SPACING = 'nodesep=0.5; ranksep=1;';

// A linha que abre cada tabela no DOT, a que abre cada campo e a que tem o nome dele.
const TABLE_LINE = /^\s*"([^"]+)" \[id=/;
const COLUMN_LINE = /^(<TR><TD ALIGN="LEFT" PORT="(f\d+)" BGCOLOR="[^"]+")>$/;
const NAME_LINE = /^(\s*<TD ALIGN="LEFT">.*?)(\s*<\/TD>)$/;

const NOTE_MARK = ' <FONT COLOR="#1d71b8">ⓘ</FONT>';

function escapeAttribute(text: string) {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** A nota de cada campo, pela chave `tabela:porta`. O renderer numera as portas na ordem dos campos. */
function notesByPort(dbml: string) {
  const notes = new Map<string, string>();
  for (const table of parseDbml(dbml)) {
    if (table.type !== 'table') continue;
    const columns = table.items.filter((item) => item.type === 'column');
    columns.forEach(({ settings }, index) => {
      if (settings.note) notes.set(`${table.name}:f${index + 1}`, settings.note);
    });
  }
  return notes;
}

/**
 * O renderer não mostra a nota do campo. O Graphviz só escreve o balão de uma célula num link: a célula
 * do campo com nota vira um, e o nome ganha um ⓘ.
 */
function addNotes(dot: string, notes: Map<string, string>) {
  let table = '';
  let isMarkPending = false;
  return dot
    .split('\n')
    .map((line) => {
      table = line.match(TABLE_LINE)?.[1] ?? table;
      const [, cell, port] = line.match(COLUMN_LINE) ?? [];
      const note = port && notes.get(`${table}:${port}`);
      if (note) {
        isMarkPending = true;
        return `${cell} HREF="#" TOOLTIP="${escapeAttribute(note)}">`;
      }
      const [, name, end] = (isMarkPending && line.match(NAME_LINE)) || [];
      if (name === undefined) return line;
      isMarkPending = false;
      return `${name}${NOTE_MARK}${end}`;
    })
    .join('\n');
}

/** Desenha um modelo em DBML como SVG, com o @softwaretechnik/dbml-renderer e o Graphviz. */
export function drawDbml(dbml: string): string {
  const dot = renderDbml(dbml, 'dot')
    .replace('rankdir=LR;', `rankdir=LR; ${SPACING}`)
    .split('\n')
    // As linhas invisíveis que o renderer põe em cada Ref prendem as caixas e cruzam mais as outras.
    .filter((line) => !line.includes('style=invis'))
    .join('\n');
  return renderDot(addNotes(dot, notesByPort(dbml)), { engine: 'dot', format: 'svg' });
}
