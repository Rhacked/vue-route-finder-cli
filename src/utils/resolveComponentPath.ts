import path from 'path';

type MatchPathFn = (name: string) => string | undefined;

/**
 * Resolves the file path of a Vue route component.
 * Handles both eager imports (tagged stubs) and lazy imports (arrow functions).
 */
export function resolveComponentPath(
  component: any,
  matchPath: MatchPathFn,
): string | null {
  if (!component) return null;

  // 1. Eager import — stub tagged with __filePath
  const filePath = component?.__filePath;
  if (filePath) return filePath;

  // 2. Lazy import — extract path from function source: () => require("@/views/Foo.vue")
  if (typeof component === 'function') {
    const src = component.toString();
    const match =
      src.match(/require\s*\(\s*["']([^"']+)["']\s*\)/) ||
      src.match(/import\s*\(\s*["']([^"']+)["']\s*\)/);
    if (match) {
      const importPath = match[1];
      const resolved = matchPath(importPath);
      if (resolved) return resolved;
      if (importPath.startsWith('.') || importPath.startsWith('/')) {
        return path.resolve(importPath);
      }
      return importPath;
    }
  }

  return null;
}
