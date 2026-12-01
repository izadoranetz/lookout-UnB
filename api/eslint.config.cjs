const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  js.configs.recommended,
  {
    files: ["**/*.js", "**/*.cjs"],
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node
    },
    rules: {
      "no-unused-vars": ["error", {
        argsIgnorePattern: "^_"
      }]
    }
  },
  {
    files: ["**/*.test.js"],
    languageOptions: {
      globals: globals.jest
    }
  }
];
