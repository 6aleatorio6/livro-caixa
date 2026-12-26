// See: https://docusaurus.io/docs/api/docusaurus-config

import type * as Preset from '@docusaurus/preset-classic';
import type {Config} from '@docusaurus/types';
import {remarkDbmlToComponent} from '@wjmpantig/docusaurus-plugin-dbml';
import {themes as prismThemes} from 'prism-react-renderer';

import compileErrorsPlugin from './src/plugins/compile-errors/index.mts';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// `docusaurus start` roda com NODE_ENV=development; `docusaurus build`, com
// production.
const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';

const config: Config = {
  title: 'Livro-Caixa',
  tagline: 'App de celular para controlar o financeiro de uma família',
  favicon: 'img/favicon.ico',

  url: 'https://example.com',
  baseUrl: '/',

  organizationName: 'livro-caixa',
  projectName: 'livro-caixa-docs',

  onBrokenLinks: 'throw',

  // Interface em português do Brasil (Anterior/Próximo, etc.)
  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },

  // Arquivos .md são tratados como CommonMark (mais tolerante); só .mdx como MDX.
  markdown: {
    format: 'detect',
    mermaid: true,
  },

  themes: [
    // Renderização de diagramas Mermaid (fluxogramas, máquina de estados).
    '@docusaurus/theme-mermaid',
  ],

  // Grava os erros de cada compilação em `compile-errors.log`, para quem não vê o terminal do
  // servidor (ver README, "Erros de compilação").
  plugins: [compileErrorsPlugin],

  clientModules: ['./src/client/diagram-wheel.ts'],

  presets: [
    [
      'classic',
      ({
        docs: {
          path: '../../docs',
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl: undefined,
          // Desenha os blocos ```dbml como diagramas interativos.
          remarkPlugins: [remarkDbmlToComponent],
          // Mantém os excludes padrão do plugin.
          exclude: [
            '**/_*.{js,jsx,ts,tsx,md,mdx}',
            '**/_*/**',
            '**/*.test.{js,jsx,ts,tsx}',
            '**/__tests__/**',
            // CLAUDE.md são instruções para a IA, não páginas do portal.
            '**/CLAUDE.md',
            // Os rascunhos fora do Git, que um build feito nesta máquina publicaria.
            ...(IS_DEVELOPMENT ? [] : ['local/**']),
          ],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }) satisfies Preset.Options,
    ],
  ],

  themeConfig:
    ({
      colorMode: {
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'Livro-Caixa',
        logo: {
          alt: 'Livro-Caixa',
          src: 'img/logo.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docs',
            position: 'left',
            label: 'Documentação',
          },
        ],
      },
      footer: {
        style: 'dark',
        copyright: `Construído com Docusaurus.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }) satisfies Preset.ThemeConfig,
};

export default config;
