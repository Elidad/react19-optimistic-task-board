import { readFile } from "node:fs/promises";
import { createServer, type ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";
import { createStore } from "./tasks.ts";

const files: Record<string, [string, string]> = {
  "/": ["./index.html", "text/html"],
  "/app.js": ["../dist/app.js", "text/javascript"],
};

export function createApp(store = createStore()) {
  return createServer(async (request, response) => {
    try {
      const url = request.url ?? "/";
      const file = files[url];
      const advance = url.match(/^\/api\/tasks\/(\w+)\/advance$/);

      if (request.method === "GET" && file) {
        const content = await readFile(new URL(file[0], import.meta.url));
        response.writeHead(200, { "content-type": file[1] }).end(content);
      } else if (request.method === "GET" && url === "/api/tasks") {
        send(response, 200, store.list());
      } else if (request.method === "POST" && advance) {
        let body = "";
        for await (const chunk of request) {
          body += chunk;
          if (body.length > 1000) return send(response, 413, { error: "body too large" });
        }
        const version = readVersion(body);
        if (version === null) return send(response, 400, { error: "version is required" });

        const result = store.advance(advance[1]!, version);
        if (result.ok) return send(response, 200, { task: result.task });
        send(response, result.reason === "missing" ? 404 : 409, result);
      } else {
        send(response, 404, { error: "not found" });
      }
    } catch {
      send(response, 500, { error: "request failed" });
    }
  });
}

function readVersion(body: string): number | null {
  try {
    const version = JSON.parse(body)?.version;
    return Number.isInteger(version) ? version : null;
  } catch {
    return null;
  }
}

function send(response: ServerResponse, status: number, data: unknown) {
  response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(data));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createApp().listen(3000, "127.0.0.1", () => console.log("http://127.0.0.1:3000"));
}
