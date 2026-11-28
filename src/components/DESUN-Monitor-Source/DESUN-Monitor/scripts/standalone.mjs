import { readFileSync, writeFileSync } from "node:fs";
const notices = readFileSync("THIRD-PARTY-NOTICES.txt", "utf8");
let html = readFileSync("dist/index.html", "utf8");
html = html
  .replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    () => "<!-- Bundled dependency licenses\n" + notices + "\n-->",
  )
  .replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
    (_, src) =>
      "<style>" +
      readFileSync("dist/" + src.replace(/^\//, ""), "utf8") +
      "</style>",
  );
const src = readFileSync("dist/index.html", "utf8").match(
  /<script type="module"[^>]*src="([^"]+)"/,
)[1];
const script = readFileSync("dist/" + src.replace(/^\//, ""), "utf8").replace(
  /<\/script/gi,
  "<\\/script",
);
writeFileSync(
  "DESUN-Monitor.html",
  html.replace(
    "</body>",
    () => '<script type="module">' + script + "</script></body>",
  ),
);
