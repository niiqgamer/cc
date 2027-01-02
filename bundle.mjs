import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const files = readdirSync("assets");
const data = Object.fromEntries(
  files
    .filter((f) => !f.endsWith(".txt"))
    .map((f) => {
      const type = f.endsWith(".wav") ? "audio/wav" : f.endsWith("woff2") ? "font/woff2" : "image/webp";
      return [
        "assets/" + f,
        "data:" +
          type +
          ";base64," +
          readFileSync("assets/" + f).toString("base64"),
      ];
    }),
);
const css = read("style.css").replace(/assets\/[\w.-]+/g, (path) => data[path]);
const html = read("index.html")
  .replace(/<link[^>]+style.css[^>]*>/, () => "<style>" + css + "</style>")
  .replace(
    /<script src="(\w+.js)"><\/script>/g,
    (_, path) => "<script>" + read(path) + "</script>",
  );
const licenses = files
  .filter((f) => f.endsWith(".txt"))
  .map((f) => read("assets/" + f))
  .join("\n");
writeFileSync(
  process.argv[2] || "Craft-and-Conflict.html",
  html.replace(
    "<body>",
    () => "<body><script>window.embedded=" + JSON.stringify(data) + "</script>",
  ) +
    "\n<!--\n" +
    licenses +
    "\n-->",
);
