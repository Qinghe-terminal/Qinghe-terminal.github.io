import { defineConfig } from 'astro/config';
export default defineConfig({site:'https://qinghe-terminal.github.io/',output:'static',trailingSlash:'always',outDir:'./docs',build:{format:'directory'}});
