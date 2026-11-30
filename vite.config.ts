// One Vite project for the page and its Moost server. Atscript first (it compiles the .as imports), then UnoCSS and
// Vue, then Moost: in development it runs src/server/main.ts inside Vite and answers /api, Vite serves the page;
// `vite build` writes the page to dist/client and the server to dist/server/server.js.
// https://moost.org/webapp/vite#middleware-mode
import { moostVite } from "@moostjs/vite";
import vue from "@vitejs/plugin-vue";
import uno from "unocss/vite";
import atscript from "unplugin-atscript/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // The server's ODATA_* settings, from the shell or .env.local (src/server/space.ts reads them)
  Object.assign(process.env, loadEnv(mode, process.cwd(), "ODATA_"));
  return {
    plugins: [atscript(), uno(), vue(), moostVite({ entry: "/src/server/main.ts", middleware: true, prefix: "/api" })],
    // The server bundles its dependencies, except the Atscript compiler that Atscript DB imports: it loads a native
    // module, which only resolves from node_modules.
    ssr: { external: ["@atscript/core"] },
  };
});
