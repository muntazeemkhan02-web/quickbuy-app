import { createClient } from '@libsql/client';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

// Use environment variables for Turso connection (required for Vercel/Public deployment)
const url = process.env.TEAM_DB_URL || '';
const authToken = process.env.TEAM_DB_AUTH_TOKEN || '';

export async function query<T>(sql: string): Promise<T[]> {
  // 1. Try using the @libsql/client library if credentials are provided
  // This is the preferred method for production/Vercel.
  if (url && authToken) {
    const client = createClient({ url, authToken });
    try {
      const rs = await client.execute(sql);
      
      // rs.rows is an array of Row objects. We cast to T[].
      // Note: rs.rows already contains objects with column names as keys.
      return rs.rows as unknown as T[];
    } catch (error) {
      console.error('Database library error:', error);
      throw error;
    } finally {
      client.close();
    }
  }

  // 2. Fallback to team-db CLI (works only in the local sandbox environment)
  try {
    const command = `team-db "${sql.replace(/"/g, '\\"')}"`;
    const { stdout, stderr } = await execPromise(command);
    
    if (stderr && !stderr.includes('Warning')) {
      console.error('Database CLI error:', stderr);
      throw new Error(stderr);
    }
    
    return JSON.parse(stdout);
  } catch (error) {
    console.error('Failed to execute query via CLI:', sql, error);
    throw error;
  }
}
