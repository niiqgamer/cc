import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const types = {
  html: "text/html; charset=utf-8",
  css: "text/css",
  js: "text/javascript",
  webp: "image/webp",
  wav: "audio/wav",
  woff2: "font/woff2",
};
createServer(async (req, res) => {
  let path = req.url.split("?")[0].slice(1) || "index.html";
  try {
    if (!/^(index\.html|style\.css|icons\.js|paper\.js|fortune\.js|game\.js|assets\/[\w.-]+)$/.test(path))
      throw Error();
    const data = await readFile(new URL(path, import.meta.url));
    res.writeHead(200, { "Content-Type": types[path.split(".").pop()] });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(Number(process.env.PORT) || 5173, "0.0.0.0");
