import { createServerFn } from "@tanstack/react-start";
import { randomUUID, pbkdf2Sync, timingSafeEqual } from "node:crypto";
import { execSync } from "node:child_process";

// ---- Helpers ----

function db(sql: string): unknown {
  const escaped = sql.replace(/"/g, '\\"');
  const result = execSync(`team-db "${escaped}"`, {
    encoding: "utf-8",
    timeout: 10000,
  });
  return JSON.parse(result);
}

function dbQuery<T = Record<string, unknown>>(sql: string): T[] {
  const result = db(sql);
  if (Array.isArray(result)) return result as T[];
  return [];
}

// ---- Password Hashing (Node.js built-in crypto) ----

function hashPassword(password: string): string {
  const salt = randomUUID().replace(/-/g, "").slice(0, 32);
  const hash = pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const computed = pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  try {
    return timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
  } catch {
    return false;
  }
}

// ---- Auth Server Functions ----

export const signup = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string; name?: string }) => data)
  .handler(async ({ data }) => {
    const { email, password, name } = data;

    if (!email || !password || password.length < 6) {
      return { error: "Email required and password must be at least 6 characters" };
    }

    const existing = dbQuery<{ id: string }>(
      `SELECT id FROM users WHERE email = '${email.replace(/'/g, "''")}'`
    );
    if (existing.length > 0) {
      return { error: "An account with this email already exists" };
    }

    const passwordHash = hashPassword(password);
    const id = randomUUID();
    const now = new Date().toISOString();

    try {
      db(
        `INSERT INTO users (id, email, password_hash, name, created_at) VALUES ('${id}', '${email.replace(/'/g, "''")}', '${passwordHash.replace(/'/g, "''")}', '${(name || "").replace(/'/g, "''")}', '${now}')`
      );
      return { success: true, userId: id };
    } catch (err) {
      return { error: "Failed to create account. Please try again." };
    }
  });

export const login = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { email, password } = data;

    if (!email || !password) {
      return { error: "Email and password are required" };
    }

    const users = dbQuery<{ id: string; email: string; password_hash: string; name: string }>(
      `SELECT id, email, password_hash, name FROM users WHERE email = '${email.replace(/'/g, "''")}'`
    );

    if (users.length === 0) {
      return { error: "Invalid email or password" };
    }

    const user = users[0];

    if (!verifyPassword(password, user.password_hash)) {
      return { error: "Invalid email or password" };
    }

    // Create a session
    const sessionId = randomUUID();
    db(
      `INSERT INTO sessions (id, user_id, created_at) VALUES ('${sessionId}', '${user.id}', '${new Date().toISOString()}')`
    );

    return {
      success: true,
      sessionId,
      user: { id: user.id, email: user.email, name: user.name },
    };
  });

export const getSession = createServerFn({ method: "GET" })
  .validator((data: { sessionId: string }) => data)
  .handler(async ({ data }) => {
    const { sessionId } = data;
    if (!sessionId) return { user: null };

    const sessions = dbQuery<{ user_id: string; created_at: string }>(
      `SELECT user_id, created_at FROM sessions WHERE id = '${sessionId.replace(/'/g, "''")}'`
    );
    if (sessions.length === 0) return { user: null };

    const session = sessions[0];

    const users = dbQuery<{ id: string; email: string; name: string }>(
      `SELECT id, email, name FROM users WHERE id = '${session.user_id}'`
    );
    if (users.length === 0) return { user: null };

    const user = users[0];
    return { user: { id: user.id, email: user.email, name: user.name } };
  });

export const logout = createServerFn({ method: "POST" })
  .validator((data: { sessionId: string }) => data)
  .handler(async ({ data }) => {
    const { sessionId } = data;
    if (sessionId) {
      db(`DELETE FROM sessions WHERE id = '${sessionId.replace(/'/g, "''")}'`);
    }
    return { success: true };
  });