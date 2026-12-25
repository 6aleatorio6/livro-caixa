import type { LoadContext, Plugin } from '@docusaurus/types';
import path from 'node:path';

import { COMPILE_ERRORS_LOG, createErrorLogFile } from './error-log-file.mts';

export default function compileErrorsPlugin({ siteDir }: LoadContext): Plugin {
  const errorLog = createErrorLogFile(path.join(siteDir, COMPILE_ERRORS_LOG));
  return {
    name: 'compile-errors',
    configureWebpack(_config, isServer) {
      return { plugins: [errorLog.webpackPlugin(isServer ? 'server' : 'client')] };
    },
  };
}
