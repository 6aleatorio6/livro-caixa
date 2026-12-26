import type { LoadContext, Plugin } from '@docusaurus/types';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { drawDbml } from './draw.mts';

/** Onde ficam os modelos, a partir da pasta do site. */
export const MODELS_DIR = '../../docs/05-arquitetura/01-sistema/modelos';

/** Desenha cada `<nome>.dbml` em `static/erd/<nome>.svg`, que o componente DbDiagram mostra. */
export default function erdPlugin({ siteDir }: LoadContext): Plugin {
  const modelsDir = path.resolve(siteDir, MODELS_DIR);
  const svgDir = path.join(siteDir, 'static/erd');
  return {
    name: 'erd',
    getPathsToWatch() {
      return [path.join(modelsDir, '*.dbml')];
    },
    async loadContent() {
      await mkdir(svgDir, { recursive: true });
      const models = (await readdir(modelsDir)).filter((file) => file.endsWith('.dbml'));
      for (const model of models) {
        const dbml = await readFile(path.join(modelsDir, model), 'utf8');
        await writeFile(path.join(svgDir, `${path.basename(model, '.dbml')}.svg`), drawDbml(dbml));
      }
    },
  };
}
