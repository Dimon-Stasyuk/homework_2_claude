import { fileURLToPath } from "node:url";
import { Router } from "express";

const pagePath = fileURLToPath(new URL("./docs.html", import.meta.url));
const descriptionPath = fileURLToPath(
  new URL("../../docs/openapi.yaml", import.meta.url),
);

// Only the files the page loads: the package folder also holds a demo
// index.html that must not be served.
const swaggerUiFiles = ["swagger-ui.css", "swagger-ui-bundle.js"];

// The paths are constants, not request data. Without "allow", sendFile answers
// 404 when any folder in the absolute path starts with a dot.
const sendOptions = { dotfiles: "allow" } as const;

export const docsRouter = Router();

docsRouter.get("/", (_req, res) => {
  res.sendFile(pagePath, sendOptions);
});

docsRouter.get("/openapi.yaml", (_req, res) => {
  res.sendFile(descriptionPath, sendOptions);
});

for (const file of swaggerUiFiles) {
  const filePath = fileURLToPath(
    import.meta.resolve(`swagger-ui-dist/${file}`),
  );
  docsRouter.get(`/${file}`, (_req, res) => {
    res.sendFile(filePath, sendOptions);
  });
}
