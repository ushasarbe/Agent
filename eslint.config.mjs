import typescriptEslint from "@typescript-eslint/eslint-plugin";
import _import from "eslint-plugin-import";
import { fixupPluginRules } from "@eslint/compat";
import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import { FlatCompat } from "@eslint/eslintrc";
import stylisticTs from "@stylistic/eslint-plugin-ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
});

export default [
  ...compat.extends("prettier"),
  {
    plugins: {
      "@typescript-eslint": typescriptEslint,
      "@stylistic/ts": stylisticTs,
      import: fixupPluginRules(_import),
    },

    languageOptions: {
      globals: {
        ...globals.browser,
      },

      parser: tsParser,
      ecmaVersion: 5,
      sourceType: "module",

      parserOptions: {
        project: "tsconfig.json",
      },
    },

    rules: {
      "@typescript-eslint/interface-name-prefix": "off",

      "@typescript-eslint/member-ordering": [
        2,
        {
          classes: [
            "public-static-field",
            "public-instance-field",
            "public-constructor",
            "private-static-field",
            "private-instance-field",
            "private-constructor",
            "public-instance-method",
            "protected-instance-method",
            "private-instance-method",
          ],
        },
      ],

      "@typescript-eslint/no-empty-interface": "off",
      "@typescript-eslint/no-var-requires": "error",
      "@stylistic/ts/quotes": ["error", "single"],

      camelcase: [
        "error",
        {
          properties: "never",
        },
      ],

      "comma-dangle": [
        "error",
        {
          objects: "only-multiline",
          arrays: "only-multiline",
        },
      ],

      curly: "off",

      "id-blacklist": [
        "error",
        "any",
        "Number",
        "number",
        "String",
        "string",
        "Boolean",
        "boolean",
        "Undefined",
      ],

      "id-match": "error",

      "import/no-extraneous-dependencies": [
        "error",
        {
          devDependencies: false,
        },
      ],

      "import/no-internal-modules": [
        "error",
        {
          allow: [
            "ajv/dist/2019",
            "ajv/dist/refs/*.json",
            "module-alias/register",
            "#baseRoutes/*",
            "#libs/*",
            "#logic/*",
            "#middleware/*",
            "#templates/*",
            "#utils/*",
          ],
        },
      ],

      "max-len": [
        "error",
        {
          code: 140,
        },
      ],

      "no-bitwise": "error",
      "no-console": "error",
      "no-underscore-dangle": "error",
      "one-var": ["off", "never"],
    },
  },
];
