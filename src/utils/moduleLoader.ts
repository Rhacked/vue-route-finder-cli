import path from 'path';

type MatchPathFn = (name: string) => string | undefined;

/**
 * Install a Module._load interceptor that stubs out any require() that fails.
 * Stubs are tagged with __filePath for component path resolution.
 * Returns a restore function to undo the hook.
 */
export function installSafeRequire(matchPath: MatchPathFn): () => void {
  const Module = require('module');
  const originalLoad = Module._load;

  Module._load = function (request: string, parent: any, isMain: boolean) {
    try {
      return originalLoad.call(this, request, parent, isMain);
    } catch {
      // Try to resolve the absolute file path for this request
      let resolvedFilePath: string | undefined;
      try {
        const matched = matchPath(request);
        if (matched) {
          resolvedFilePath = matched;
        } else if (parent?.filename) {
          resolvedFilePath = path.resolve(path.dirname(parent.filename), request);
        }
      } catch {}

      const makeStub = (filePath?: string): any =>
        new Proxy(
          {},
          {
            get: (_target, prop) => {
              if (prop === '__esModule') return true;
              if (prop === '__filePath') return filePath;
              if (prop === 'default') return makeStub(filePath);
              return () => {};
            },
          },
        );
      return makeStub(resolvedFilePath);
    }
  };

  return () => {
    Module._load = originalLoad;
  };
}

/**
 * Register tsx so that require() can handle TypeScript files.
 */
export function registerTsx(): void {
  require('tsx/cjs/api').register();
}
