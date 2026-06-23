import type { NextApiRequest, NextApiResponse } from "next";
import redis from "../../src/lib/redis";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const key = "health:redis:test";
    await redis.set(key, new Date().toISOString(), "EX", 10);
    const value = await redis.get(key);

    res.status(200).json({ success: true, value });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Redis test error", err);
    res.status(500).json({ success: false, error: String(err) });
  }
}
