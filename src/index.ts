#!/usr/bin/env node
import { Command } from 'commander';
import { resolveRoute } from './routeResolver';

const program = new Command();

program
    .name('route-finder')
    .description('A CLI tool to find which Vue Router route matches a given URL')
    .version('0.1.0');

program.command('find')
    .description('Find which route matches a URL')
    .argument('<routesFile>', 'Path to the Vue Router routes file')
    .argument('<url>', 'URL or path to resolve (e.g. /employees or https://localhost:3000/employees)')
    .action((routesFile: string, url: string) => {
      try {
        const result = resolveRoute(routesFile, url);

        if (!result.matched.length) {
          console.log("❌ No route matched.");
          process.exit(1);
        }

        console.log("✅ Matched route:");
        result.matched.forEach((match) => {
          console.log("Name:", match.name);
          console.log("Path:", match.path);
          if (match.componentPath) {
            console.log("Component:", match.componentPath);
          }
        });

        if (Object.keys(result.params).length) {
          console.log("\nParams:");
          console.log(result.params);
        }
      } catch (err: any) {
        console.error("❌ Error:", err.message || err);
        process.exit(1);
      }
    });

program.parse(process.argv);
