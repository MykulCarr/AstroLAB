// AstroLAB lint config — keeps browser + server JS free of unused/dead code.
//
// Run:  npm run lint        (report)
//       npm run lint:fix    (auto-fix what's safe)
//
// Uses npx under the hood, so nothing is installed into the project — that
// keeps `node_modules` out of the `wrangler pages deploy .` direct upload.

const unused = ["warn", { args: "none", varsIgnorePattern: "^_", caughtErrors: "none" }];
const rules = { "no-unused-vars": unused, "no-unreachable": "warn" };

export default [
  // assets/vendor/** is third-party code copied in verbatim (see
  // assets/vendor/README.md). Linting it reports on someone else's minifier.
  { ignores: ["node_modules/**", "brand/**", "data/**", "assets/vendor/**", "bridge/vendor/**", ".wrangler/**", ".vscode/**", ".claude/**"] },

  {
    // Browser scripts — loaded via <script>, written as classic IIFEs.
    files: ["assets/**/*.js"],
    languageOptions: { ecmaVersion: "latest", sourceType: "script" },
    rules,
  },

  {
    // Server / tooling — Cloudflare Functions, local tools, bridge, ES modules.
    files: ["functions/**/*.js", "tools/**/*.js", "bridge/**/*.js", "**/*.mjs"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
    rules,
  },
];
