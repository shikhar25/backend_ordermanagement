import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";

const host = process.env.MYSQL_HOST || "127.0.0.1";
const port = Number(process.env.MYSQL_PORT || "3306");
const username = process.env.MYSQL_USER || "root";
const password = process.env.MYSQL_PASSWORD || "";
const database = process.env.MYSQL_DATABASE || "order_management";

export const AppDataSource = new DataSource({
  type: "mysql",
  host,
  port,
  username,
  password,
  database,
  synchronize: true,
  logging: false,
  entities: [User],
  migrations: [],
  subscribers: []
});

// Provide a helper to initialize once (used by API routes)
export async function ensureDataSourceInitialized() {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  return AppDataSource;
}
