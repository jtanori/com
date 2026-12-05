/** `import/no-anonymous-default-export`: named so the config is identifiable
 * in stack traces and so a future switch to per-environment configs has a
 * handle on it. Behaviour is identical. */
const config = { plugins: { tailwindcss: {}, autoprefixer: {} } };

export default config;
