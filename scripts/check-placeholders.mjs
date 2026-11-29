import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const sourceDirectory = path.resolve(scriptDirectory, "../src");
const matches = [];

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
        });
      }
    });
  }
}

await scanDirectory(sourceDirectory);

if (matches.length === 0) {
  console.log("Verificação de placeholders concluída: nenhum placeholder encontrado em src/.");
  process.exit(0);
}

console.warn(
  `Encontrados ${matches.length} placeholder(s) em src/:\n${matches
    .map(({ file, line }) => `  ${file}:${line}`)
    .join("\n")}`,
);

if (process.env.VERCEL_ENV === "production") {
  console.error("Build de produção bloqueado: substitua todos os placeholders antes da publicação.");
  process.exit(1);
}

console.warn("Aviso: placeholders são permitidos em desenvolvimento e preview.");
