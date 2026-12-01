import { access } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const candidate = path.join(PROJECT_ROOT, "src", specifier.slice(2));
    if (await exists(`${candidate}.ts`)) {
      return nextResolve(pathToFileURL(`${candidate}.ts`).href, context);
    }
    if (await exists(path.join(candidate, "index.ts"))) {
      return nextResolve(pathToFileURL(path.join(candidate, "index.ts")).href, context);
    }
  }

  if ((specifier.startsWith("./") || specifier.startsWith("../")) && !path.extname(specifier)) {
    const parentPath = context.parentURL ? fileURLToPath(context.parentURL) : PROJECT_ROOT;
    const candidate = path.resolve(path.dirname(parentPath), `${specifier}.ts`);
    if (await exists(candidate)) {
      return nextResolve(pathToFileURL(candidate).href, context);
    }
  }

  return nextResolve(specifier, context);
}

