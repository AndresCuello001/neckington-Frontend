import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";


export default defineConfig({
  plugins: [
    {
      name: "react-route-fallback",
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? "/", "http://localhost");
          if (["/login", "/register", "/contacts", "/preview"].includes(url.pathname)) {
            request.url = `/${url.search}`;
          }
          next();
        });
      },
    },
    react(),
  ],
  server: {
    port: 5173,
    strictPort: true,
  },
}
)
