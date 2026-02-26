import path from 'path';
import { createRouter, createMemoryHistory, RouteRecordRaw } from 'vue-router';
import { findTsConfig, registerTsConfig } from './utils/tsconfig';
import { installBrowserStubs } from './utils/browserStubs';
import { installSafeRequire, registerTsx } from './utils/moduleLoader';
import { resolveComponentPath } from './utils/resolveComponentPath';

export interface RouteMatch {
  name: string | symbol | undefined;
  path: string;
  componentPath: string | null;
}

export interface ResolveResult {
  matched: RouteMatch[];
  params: Record<string, string | string[]>;
}

/**
 * Parse a URL string, stripping the origin if it's a full URL.
 */
function extractPath(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return url;
  }
}

/**
 * Load route definitions from a Vue Router routes file and resolve a URL against them.
 */
export function resolveRoute(routesFile: string, rawUrl: string): ResolveResult {
  const url = extractPath(rawUrl);
  const absolutePath = path.resolve(routesFile);

  // Find and register tsconfig path aliases
  const tsconfigPath = findTsConfig(path.dirname(absolutePath));
  if (!tsconfigPath) {
    throw new Error('Could not find tsconfig.json in target project.');
  }

  const { matchPath, cleanup } = registerTsConfig(tsconfigPath);

  try {
    // Prepare the Node environment
    installBrowserStubs();
    const restoreLoader = installSafeRequire(matchPath);
    registerTsx();

    // Load the routes file
    const importedModule = require(absolutePath);
    restoreLoader();

    const routes: RouteRecordRaw[] =
      importedModule.routes || importedModule.default || importedModule;

    if (!Array.isArray(routes)) {
      throw new Error("Could not find a valid 'routes' export.");
    }

    // Resolve the URL
    const router = createRouter({
      history: createMemoryHistory(),
      routes,
    });

    const resolved = router.resolve(url);

    // Filter out catch-all routes
    const specificMatches = resolved.matched.filter(
      (record) => !record.path.includes(':pathMatch') && record.path !== '*',
    );

    const matched: RouteMatch[] = specificMatches.map((record) => {
      const component = (record.components as any)?.default;
      return {
        name: record.name,
        path: record.path,
        componentPath: resolveComponentPath(component, matchPath),
      };
    });

    const params = resolved.params as Record<string, string | string[]>;

    return { matched, params };
  } finally {
    if (cleanup) cleanup();
  }
}
