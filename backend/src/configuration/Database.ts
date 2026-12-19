import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { Environment } from "./Environment.ts";

const adapter = new PrismaPg({ connectionString: Environment.databaseUrl });

export const prisma = new PrismaClient({ adapter });
