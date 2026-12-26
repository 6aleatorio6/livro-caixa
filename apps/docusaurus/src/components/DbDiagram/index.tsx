import useBaseUrl from '@docusaurus/useBaseUrl';
import { useEffect, useRef, useState } from 'react';

import styles from './styles.module.css';

// Um clique que andou mais que isso, em pixels, foi um arraste do diagrama.
const DRAG_TOLERANCE = 5;

function titleOf(group: Element) {
  return group.querySelector('title')?.textContent ?? '';
}

/**
 * Destaca uma caixa e as que se ligam a ela, apagando o resto. O destaque segue o mouse; um clique o
 * prende na caixa, e outro nela ou no fundo o solta. O Graphviz escreve no <title> de cada caixa o nome
 * dela, e no de cada linha, `origem:e->destino:w`.
 */
function highlightTables(svg: SVGSVGElement) {
  const nodes = [...svg.querySelectorAll('g.node')];
  const edges = [...svg.querySelectorAll('g.edge')].map((group) => {
    const ends = titleOf(group)
      .split('->')
      .map((end) => end.replace(/:[^:]*$/, ''));
    return { group, ends };
  });
  let pinned: Element | null = null;

  function highlight(node: Element | null) {
    svg.classList.toggle(styles.focused!, node !== null);
    const table = node && titleOf(node);
    const related = new Set(edges.flatMap(({ ends }) => (table !== null && ends.includes(table) ? ends : [])));
    for (const other of nodes) {
      other.classList.toggle(styles.related!, other === node || related.has(titleOf(other)));
      other.classList.toggle(styles.pinned!, other === pinned);
    }
    for (const { group, ends } of edges) {
      group.classList.toggle(styles.related!, table !== null && ends.includes(table));
    }
  }

  for (const node of nodes) {
    node.addEventListener('mouseenter', () => pinned ?? highlight(node));
    node.addEventListener('mouseleave', () => pinned ?? highlight(null));
  }

  let downAt = { x: 0, y: 0 };
  svg.addEventListener('mousedown', ({ clientX, clientY }) => {
    downAt = { x: clientX, y: clientY };
  });
  svg.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    // O campo com ⓘ é um link, só porque o Graphviz não escreve o balão sem ele.
    if (event.target.closest('a')) event.preventDefault();
    if (Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y) > DRAG_TOLERANCE) return;
    const node = event.target.closest('g.node');
    pinned = node === pinned ? null : node;
    highlight(node);
  });
}

interface DbDiagramProps {
  /** O SVG que o plugin `erd` gera, como `/erd/dinheiro.svg`. */
  src: string;
  /** O que o desenho mostra, para o leitor de tela. */
  title: string;
  height: number;
}

/** Um desenho do banco, com zoom e arraste. O SVG entra na página, e não numa <img>, para o balão funcionar. */
export default function DbDiagram({ src, title, height }: DbDiagramProps) {
  const url = useBaseUrl(src);
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let isCancelled = false;
    let panZoom: SvgPanZoom.Instance | undefined;

    async function show(container: HTMLDivElement) {
      const [{ default: svgPanZoom }, response] = await Promise.all([
        // Lê o `document` ao carregar: importado no topo, quebraria o build.
        import('svg-pan-zoom'),
        // O plugin desenha de novo a cada mudança no DBML.
        fetch(url, { cache: 'no-store' }),
      ]);
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      const markup = await response.text();
      if (isCancelled) return;
      container.innerHTML = markup;
      const svg = container.querySelector('svg');
      if (!svg) throw new Error(`${url} não é um SVG`);
      svg.removeAttribute('width');
      svg.removeAttribute('height');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', title);
      panZoom = svgPanZoom(svg, {
        controlIconsEnabled: true,
        // Dois cliques seguidos prendem e soltam o destaque.
        dblClickZoomEnabled: false,
        zoomScaleSensitivity: 0.3,
        maxZoom: 20,
      });
      highlightTables(svg);
    }

    // A roda sozinha rola a página; o zoom fica com o Ctrl. Sem isto, o diagrama prenderia a rolagem.
    function keepPageScroll(event: WheelEvent) {
      if (!event.ctrlKey) event.stopPropagation();
    }
    container.addEventListener('wheel', keepPageScroll, { capture: true, passive: true });
    show(container).catch((cause: unknown) => {
      if (!isCancelled) setError(cause instanceof Error ? cause.message : String(cause));
    });
    return () => {
      isCancelled = true;
      container.removeEventListener('wheel', keepPageScroll, { capture: true });
      panZoom?.destroy();
    };
  }, [url, title]);

  if (error) return <p className={styles.error}>O desenho não carregou ({error}).</p>;
  return <div ref={containerRef} className={styles.diagram} style={{ height }} />;
}
