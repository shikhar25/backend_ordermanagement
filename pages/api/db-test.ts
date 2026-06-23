import type { NextApiRequest, NextApiResponse } from "next";
import { ensureDataSourceInitialized, AppDataSource } from "../../src/lib/data-source";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await ensureDataSourceInitialized();

    // simple query to verify connection
    const result = await AppDataSource.query("SELECT 1 as ok");

    res.status(200).json({ success: true, result });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("DB test error", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}
