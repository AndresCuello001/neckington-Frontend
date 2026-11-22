import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const port = Number(process.env.PORT || 5500);

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
};

function getFilePath(url) {
  const requestedPath = decodeURIComponent(new URL(url, "http://localhost").pathname);
  const relativePath = requestedPath === "/" ? "Landing.html" : requestedPath.slice(1);
  const filePath = resolve(projectRoot, relativePath);

  return filePath.startsWith(`${projectRoot}${sep}`) ? filePath : null;
}

createServer(async (request, response) => {
  const filePath = getFilePath(request.url || "/");

  if (!filePath) {
    response.writeHead(403).end("Acceso no permitido");
    return;
  }

  try {
    const file = await stat(filePath);

    if (!file.isFile()) {
      response.writeHead(404).end("Archivo no encontrado");
      return;
    }

    response.writeHead(200, {
      "Content-Type":
        contentTypes[extname(filePath).toLowerCase()] ||
        "application/octet-stream",
    });
    createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404).end("Archivo no encontrado");
  }
}).listen(port, () => {
  console.log(`Neckington está disponible en http://localhost:${port}`);
});
