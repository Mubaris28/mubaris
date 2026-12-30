export default [
  {
    files: ["app/**/*.{js,jsx}"],
    rules: {
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-duplicate-imports": "error",
      "no-undef": "error",
    },
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: Object.fromEntries(
        "process document window location ResizeObserver IntersectionObserver scrollY requestAnimationFrame cancelAnimationFrame matchMedia Image innerHeight innerWidth performance"
          .split(" ")
          .map((name) => [name, "readonly"]),
      ),
    },
  },
];
