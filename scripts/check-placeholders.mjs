import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const sourceDirectory = path.resolve(scriptDirectory, "../src");
const appDirectory = path.join(sourceDirectory, "app");
const matches = [];
const publicContentPatterns = [
  ["Antes da publicação", /antes da publicação/i],
  ["TODO", /\bTODO\b/],
  ["FIXME", /\bFIXME\b/],
  ["lorem", /\blorem\b/i],
];

async function scanDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await scanDirectory(absolutePath);
      continue;
    }

    const contents = await readFile(absolutePath, "utf8");
    const lines = contents.split(/\r?\n/);
    lines.forEach((line, index) => {
      if (line.includes("{{PREENCHER")) {
        matches.push({
          file: path.relative(path.dirname(sourceDirectory), absolutePath),
          line: index + 1,
          reason: "{{PREENCHER",
        });
        return;
      }

      const isPublicAppFile = absolutePath.startsWith(`${appDirectory}${path.sep}`) &&
        !path.relative(appDirectory, absolutePath).startsWith(`api${path.sep}`);
      if (isPublicAppFile) {
        const patternMatch = publicContentPatterns.find(([, pattern]) => pattern.test(line));
        if (patternMatch) {
          matches.push({
            file: path.relative(path.dirname(sourceDirectory), absolutePath),
            line: index + 1,
            reason: patternMatch[0],
          });
        }
      }
    });
  }
}

await scanDirectory(sourceDirectory);

if (matches.length === 0) {
  console.log("Verificação concluída: nenhum placeholder ou marcador editorial encontrado em src/.");
  process.exit(0);
}

console.warn(
  `Encontrados ${matches.length} marcador(es) por rever:\n${matches
    .map(({ file, line, reason }) => `  ${file}:${line} (${reason})`)
    .join("\n")}`,
);

if (process.env.VERCEL_ENV === "production") {
  console.error("Build de produção bloqueado: substitua todos os placeholders antes da publicação.");
  process.exit(1);
}

console.warn("Aviso: placeholders são permitidos em desenvolvimento e preview.");
