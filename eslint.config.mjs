import js from "@eslint/js";
import globals from "globals";

export default [
    js.configs.recommended,
    // Frontend: ES-Module im Browser
    {
        files: ["public/**/*.js"],
        languageOptions: { sourceType: "module", globals: globals.browser },
        rules: { "no-unused-vars": "warn" }
    },
    // Backend: Node.js mit require (CommonJS)
    {
        files: ["server.js"],
        languageOptions: { sourceType: "commonjs", globals: globals.node },
        rules: { "no-unused-vars": "warn" }
    }
];