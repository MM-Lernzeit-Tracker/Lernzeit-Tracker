import js from "@eslint/js";
import globals from "globals";

export default [
    js.configs.recommended,
    {
        files: ["public/**/*.js"],
        languageOptions: {
            sourceType: "module",
            globals: globals.browser
        },
         rules: {
            "no-unused-vars": "warn"
        }
       
    }
];