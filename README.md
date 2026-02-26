# route-finder

A CLI tool that resolves which [Vue Router](https://router.vuejs.org/) route matches a given URL — without running the app.

Point it at any Vue project's routes file, give it a URL, and it tells you the matched route name, path pattern, component file, and extracted params.

## Install

```bash
# Clone and link globally
git clone <repo-url> && cd route-finder-cli
npm install
npm link
```

## Usage

```bash
route-finder find <routesFile> <url>
```

**`routesFile`** — path to the Vue Router routes file (`.ts` or `.js`)
**`url`** — a URL path or full URL to resolve

### Examples

```bash
# From the target project directory, using a path
route-finder find ./src/router/routes.ts /employees

# Full URL (origin is stripped automatically)
route-finder find ./src/router/routes.ts https://localhost:3000/employees

# Route with params
route-finder find ./src/router/routes.ts /orders/42/items/7
```

### Output

```
✅ Matched route:
Name: employeeList
Path: /employees
Component: /absolute/path/to/src/views/Employees/EmployeeList.vue
```

If the route has params:

```
✅ Matched route:
Name: orderItem
Path: /orders/:orderId/items/:itemId
Component: /absolute/path/to/src/views/Orders/OrderItem.vue

Params:
{ orderId: '42', itemId: '7' }
```

## How it works

1. Parses the target project's `tsconfig.json` to resolve path aliases (e.g. `@/views/...`)
2. Stubs out browser globals (`window`, `document`) so Node can load browser-targeted code
3. Safely loads the routes file, stubbing any modules that fail (`.vue` components, CSS, native deps)
4. Spins up a headless Vue Router instance and calls `router.resolve(url)`
5. Prints the matched route info with a clickable component file path

## Development

```bash
# Run in dev mode (no build step)
npm run dev -- find ./path/to/routes.ts /some-url

# Build
npm run build
```
