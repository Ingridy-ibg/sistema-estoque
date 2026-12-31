import { defineConfig } from "vitest/config";

// Configuração separada do vite.config.ts: o plugin do React Router espera
// uma aplicação completa e não é necessário para testar funções puras.
export default defineConfig({
  test: { include: ["app/**/*.test.ts"] },
});
