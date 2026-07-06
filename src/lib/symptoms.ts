import { createServerFn } from "@tanstack/react-start";
import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";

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

export interface Symptom {
  id: number;
  name: string;
  category: string;
}

export const getSymptoms = createServerFn({ method: "GET" })
  .handler(async () => {
    const rows = dbQuery<Symptom>("SELECT id, name, COALESCE(category, 'Other') as category FROM symptoms ORDER BY id");
    return { symptoms: rows };
  });

export const saveDailyLog = createServerFn({ method: "POST" })
  .validator((data: { 
    sessionId: string; 
    logDate: string; 
    notes: string; 
    symptomIds: number[] 
  }) => data)
  .handler(async ({ data }) => {
    const { sessionId, logDate, notes, symptomIds } = data;

    // Validate session
    const sessions = dbQuery<{ user_id: string }>(
      `SELECT user_id FROM sessions WHERE id = '${sessionId.replace(/'/g, "''")}'`
    );
    if (sessions.length === 0) return { error: "Not authenticated" };
    const userId = sessions[0].user_id;

    // Upsert daily log
    const logId = randomUUID();
    const now = new Date().toISOString();
    const notesEscaped = (notes || "").replace(/'/g, "''");

    // Delete existing log for this date (if any)
    db(`DELETE FROM daily_logs WHERE user_id = '${userId}' AND log_date = '${logDate}'`);

    // Insert new log
    db(
      `INSERT INTO daily_logs (id, user_id, log_date, notes, created_at) VALUES ('${logId}', '${userId}', '${logDate}', '${notesEscaped}', '${now}')`
    );

    // Insert symptom entries
    for (const symId of symptomIds) {
      db(
        `INSERT INTO symptom_logs (daily_log_id, symptom_id, severity) VALUES ('${logId}', ${symId}, 1)`
      );
    }

    return { success: true, logId };
  });

export const getDailyLog = createServerFn({ method: "GET" })
  .validator((data: { sessionId: string; logDate: string }) => data)
  .handler(async ({ data }) => {
    const { sessionId, logDate } = data;

    const sessions = dbQuery<{ user_id: string }>(
      `SELECT user_id FROM sessions WHERE id = '${sessionId.replace(/'/g, "''")}'`
    );
    if (sessions.length === 0) return { error: "Not authenticated", log: null };
    const userId = sessions[0].user_id;

    const logs = dbQuery<{ id: string; notes: string }>(
      `SELECT id, notes FROM daily_logs WHERE user_id = '${userId}' AND log_date = '${logDate}'`
    );
    if (logs.length === 0) return { log: null };

    const log = logs[0];
    const symptomRows = dbQuery<{ symptom_id: number }>(
      `SELECT symptom_id FROM symptom_logs WHERE daily_log_id = '${log.id}'`
    );

    return {
      log: {
        id: log.id,
        notes: log.notes,
        symptomIds: symptomRows.map(r => r.symptom_id),
      }
    };
  });

export const getWeekRecap = createServerFn({ method: "GET" })
  .validator((data: { sessionId: string; endDate: string }) => data)
  .handler(async ({ data }) => {
    const { sessionId, endDate } = data;

    const sessions = dbQuery<{ user_id: string }>(
      `SELECT user_id FROM sessions WHERE id = '${sessionId.replace(/'/g, "''")}'`
    );
    if (sessions.length === 0) return { error: "Not authenticated" };
    const userId = sessions[0].user_id;

    // Calculate start date (6 days before endDate)
    const end = new Date(endDate);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    const startDate = start.toISOString().split('T')[0];

    // Get symptoms with frequency for the week
    const rows = dbQuery<{ symptom_id: number; name: string; category: string; count: number }>(
      `SELECT sl.symptom_id, s.name, COALESCE(s.category, 'Other') as category, COUNT(*) as count
       FROM symptom_logs sl
       JOIN daily_logs dl ON sl.daily_log_id = dl.id
       JOIN symptoms s ON sl.symptom_id = s.id
       WHERE dl.user_id = '${userId}'
         AND dl.log_date >= '${startDate}'
         AND dl.log_date <= '${endDate}'
       GROUP BY sl.symptom_id
       ORDER BY count DESC`
    );

    // Get note summary
    const notes = dbQuery<{ log_date: string; notes: string }>(
      `SELECT log_date, notes FROM daily_logs 
       WHERE user_id = '${userId}' 
         AND log_date >= '${startDate}' 
         AND log_date <= '${endDate}'
         AND notes != ''
       ORDER BY log_date`
    );

    return {
      weekStart: startDate,
      weekEnd: endDate,
      symptoms: rows,
      notes,
      totalDays: 7,
    };
  });

export const getMonthRecap = createServerFn({ method: "GET" })
  .validator((data: { sessionId: string; month: string }) => data)
  .handler(async ({ data }) => {
    const { sessionId, month } = data;

    const sessions = dbQuery<{ user_id: string }>(
      `SELECT user_id FROM sessions WHERE id = '${sessionId.replace(/'/g, "''")}'`
    );
    if (sessions.length === 0) return { error: "Not authenticated" };
    const userId = sessions[0].user_id;

    // month format: YYYY-MM
    const startDate = month + "-01";
    const end = new Date(new Date(startDate).getTime());
    end.setMonth(end.getMonth() + 1);
    end.setDate(end.getDate() - 1);
    const endDate = end.toISOString().split('T')[0];

    // Get symptom frequencies for the month
    const symptoms = dbQuery<{ symptom_id: number; name: string; category: string; count: number }>(
      `SELECT sl.symptom_id, s.name, COALESCE(s.category, 'Other') as category, COUNT(*) as count
       FROM symptom_logs sl
       JOIN daily_logs dl ON sl.daily_log_id = dl.id
       JOIN symptoms s ON sl.symptom_id = s.id
       WHERE dl.user_id = '${userId}'
         AND dl.log_date >= '${startDate}'
         AND dl.log_date <= '${endDate}'
       GROUP BY sl.symptom_id
       ORDER BY count DESC`
    );

    // Get daily symptom counts for trends
    const dailyCounts = dbQuery<{ log_date: string; count: number }>(
      `SELECT dl.log_date, COUNT(sl.id) as count
       FROM daily_logs dl
       LEFT JOIN symptom_logs sl ON sl.daily_log_id = dl.id
       WHERE dl.user_id = '${userId}'
         AND dl.log_date >= '${startDate}'
         AND dl.log_date <= '${endDate}'
       GROUP BY dl.log_date
       ORDER BY dl.log_date`
    );

    // Get notes
    const notes = dbQuery<{ log_date: string; notes: string }>(
      `SELECT log_date, notes FROM daily_logs 
       WHERE user_id = '${userId}' 
         AND log_date >= '${startDate}' 
         AND log_date <= '${endDate}'
         AND notes != ''
       ORDER BY log_date`
    );

    // Get logged days count
    const loggedDays = dbQuery<{ d: string }>(
      `SELECT DISTINCT log_date as d FROM daily_logs 
       WHERE user_id = '${userId}' 
         AND log_date >= '${startDate}' 
         AND log_date <= '${endDate}'
       ORDER BY log_date`
    );

    return {
      month,
      startDate,
      endDate,
      symptoms,
      dailyCounts,
      notes,
      loggedDays: loggedDays.map(r => r.d),
      totalLoggedDays: loggedDays.length,
    };
  });