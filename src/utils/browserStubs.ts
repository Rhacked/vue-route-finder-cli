/**
 * Provide browser global stubs (window, document, navigator, etc.)
 * so that browser-only code imported transitively from route files
 * doesn't crash in Node.
 */
export function installBrowserStubs(): void {
  const createStub = (): any =>
    new Proxy(() => {}, {
      get: (_t, prop) => {
        if (prop === Symbol.toPrimitive) return () => '';
        if (prop === 'then') return undefined; // prevent Promise-like behavior
        return createStub();
      },
      apply: () => createStub(),
      construct: () => createStub(),
    });

  if (typeof globalThis.window === 'undefined') {
    (globalThis as any).window = createStub();
    (globalThis as any).document = createStub();
    (globalThis as any).navigator = createStub();
    (globalThis as any).location = createStub();
    (globalThis as any).HTMLElement = class {};
    (globalThis as any).customElements = createStub();
  }
}
