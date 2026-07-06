import { execSync } from "node:child_process";

/**
 * Execute a SQL statement via the team-db CLI and parse the JSON result.
 * Only use this in server-side code (createServerFn or API routes).
 */
export function db(sql: string): unknown {
  // Escape double quotes inside the SQL for the shell
  const escaped = sql.replace(/"/g, '\\"');
  const result = execSync(`team-db "${escaped}"`, {
    encoding: "utf-8",
    timeout: 10000,
  });
  try {
    return JSON.parse(result);
  } catch {
    return result;
  }
}

/**
 * Convenience: run a SELECT and return rows.
 */
export function dbQuery<T = Record<string, unknown>>(sql: string): T[] {
  const result = db(sql);
  if (Array.isArray(result)) return result as T[];
  return [];
}

/**
 * Run a write statement (INSERT/UPDATE/DELETE/CREATE) and return the raw
 * result object.
 */
export function dbExec(sql: string): { changes: number; lastInsertRowid?: number } {
  const result = db(sql);
  if (result && typeof result === "object" && "changes" in (result as object)) {
    return result as { changes: number; lastInsertRowid?: number };
  }
  return { changes: 0 };
}