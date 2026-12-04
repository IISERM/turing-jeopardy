import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function sharedEventsCjsPlugin(): Plugin {
  return {
    name: 'shared-events-cjs',
    transform(_code, id) {
      if (id.endsWith('/src/shared/events.js') || id.endsWith('\\src\\shared\\events.js')) {
        const resolved = require.resolve(id);
        delete require.cache[resolved];
        const events = require(resolved) as Record<string, string>;
        const named = Object.entries(events)
          .map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`)
          .join('\n');
        return {
          code: `${named}\nexport default ${JSON.stringify(events)};\n`,
          map: null,
        };
      }
    },
  };
}

export default defineConfig({
  plugins: [sharedEventsCjsPlugin(), react(), tailwindcss()],
  server: {
    port: 5173,
    open: true,
  },
});
