import path from 'path';
import fs from 'fs';
import ts from 'typescript';
import * as tsConfigPaths from 'tsconfig-paths';

/**
 * Walk up from startDir to find the nearest tsconfig.json.
 */
export function findTsConfig(startDir: string): string | null {
  let current = startDir;

  while (current !== path.dirname(current)) {
    const tsconfigPath = path.join(current, 'tsconfig.json');
    if (fs.existsSync(tsconfigPath)) {
      return tsconfigPath;
    }
    current = path.dirname(current);
  }

  return null;
}

export interface TsConfigResult {
  baseUrl: string;
  paths: Record<string, string[]>;
  matchPath: (name: string) => string | undefined;
  cleanup: (() => void) | undefined;
}

/**
 * Parse a tsconfig.json and register its path aliases for runtime resolution.
 */
export function registerTsConfig(tsconfigPath: string): TsConfigResult {
  const configFile = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  if (configFile.error) {
    throw new Error(`Failed to read tsconfig: ${configFile.error.messageText}`);
  }

  const parsedConfig = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    path.dirname(tsconfigPath),
  );

  const baseUrl = parsedConfig.options.baseUrl || path.dirname(tsconfigPath);
  const paths = (parsedConfig.options.paths || {}) as Record<string, string[]>;

  const cleanup = tsConfigPaths.register({ baseUrl, paths }) || undefined;
  const matchPath = tsConfigPaths.createMatchPath(baseUrl, paths);

  return { baseUrl, paths, matchPath, cleanup };
}
