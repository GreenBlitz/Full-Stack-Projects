import fs from "fs";
import path from "path";

const ROOT_MARKER = "turbo.json";

let cachedRoot: string | null = null;

export function getMonorepoRoot(currentDir: string = process.cwd()): string {
  if (cachedRoot) return cachedRoot;

  const resolvedDir = path.resolve(currentDir);

  if (fs.existsSync(path.join(resolvedDir, ROOT_MARKER))) {
    cachedRoot = resolvedDir;
    return resolvedDir;
  }

  const parentDir = path.dirname(resolvedDir);

  if (parentDir === resolvedDir) {
    throw new Error(`Could not find monorepo root containing ${ROOT_MARKER}`);
  }

  return getMonorepoRoot(parentDir);
}

export function resolveFromRoot(...segments: string[]): string {
  return path.join(getMonorepoRoot(), ...segments);
}
