import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

export default [
  {
    ignores: ["dist/**", "node_modules/**", "coverage/**"],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 2022,
      sourceType: "module",
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      "no-unused-vars": "off", // Disable the base no-unused-vars rule
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          "argsIgnorePattern": "^_", // Ignore unused args with an underscore
          "varsIgnorePattern": "^_", // Ignore unused variables with an underscore
          "ignoreRestSiblings": true, // Ignore unused rest siblings
        }
      ]
    },
  },
  {
    // No flaky, skipped or focused tests: see .github/copilot-instructions.md
    files: ["tests/**/*.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "MemberExpression[property.name='retryTimes']",
          message: "A test that passes only on retry is flaky. Fix its cause instead.",
        },
        {
          selector: "MemberExpression[property.name=/^(skip|only|todo|failing)$/]:matches([object.name=/^(it|test|describe)$/], [object.object.name=/^(it|test|describe)$/])",
          message: "Do not skip, focus or park tests.",
        },
        {
          selector: ":matches(CallExpression[callee.name=/^(xit|xtest|xdescribe|fit|fdescribe)$/], MemberExpression[object.name=/^(xit|xtest|xdescribe|fit|fdescribe)$/])",
          message: "Do not skip or focus tests.",
        },
      ],
    },
  },
];
