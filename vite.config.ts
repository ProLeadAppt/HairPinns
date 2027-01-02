import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vitejs.dev/config/
//
// Prerender is intentionally NOT wired into the bundler. We use
// scripts/prerender.mjs as a separate post-build step (see package.json).
// Rationale:
//   - The old @prerenderer/rollup-plugin hard-fails on any route timeout.
//     With 267 routes (many of which fetch live Shopify data) a single slow
//     network response killed the build at 2m10s with 0 routes shipped.
//   - Decoupling prerender from vite means build → deploy is fast, and
//     prerender failures degrade gracefully (the SPA shell still ships).
//   - Per-route metrics (time, bytes, schema count) live in
//     dist/prerender-report.json for monitoring.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const storefrontToken = (
    process.env.VITE_SF_STOREFRONT_TOKEN
    || process.env.SF_STOREFRONT_TOKEN
    || env.VITE_SF_STOREFRONT_TOKEN
    || env.SF_STOREFRONT_TOKEN
    || ""
  ).trim();

  return {
    define: {
      "import.meta.env.VITE_SF_STOREFRONT_TOKEN": JSON.stringify(storefrontToken),
      "import.meta.env.VITE_NETLIFY_CONTEXT": JSON.stringify(process.env.CONTEXT || ""),
    },
    server: {
      host: "::",
      port: 5173,
      strictPort: false,
    },
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('node_modules')) {
              if (/[/\\]node_modules[/\\](?:react|react-dom|react-router|react-router-dom)(?:[/\\]|$)/.test(id)) return 'react-vendor';
              if (id.includes('framer-motion')) return 'framer-motion';
              if (id.includes('recharts')) return 'recharts';
              return;
            }

            if (id.includes('/src/lib/utils.ts')) return 'shared-utils';
            if (id.includes('/src/lib/schema')) return 'schema';
          },
          assetFileNames: (assetInfo) => {
            if (!assetInfo.name) {
              return `assets/[name]-[hash][extname]`;
            }
            if (/\.(png|jpe?g|svg|gif|tiff|bmp|ico|webp|avif)$/i.test(assetInfo.name)) {
              return `assets/images/[name]-[hash][extname]`;
            } else if (/\.(woff2?|eot|ttf|otf)$/i.test(assetInfo.name)) {
              return `assets/fonts/[name]-[hash][extname]`;
            }
            return `assets/[name]-[hash][extname]`;
          },
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
        },
      },
      target: 'es2015',
      minify: 'esbuild',
    },
  };
});
