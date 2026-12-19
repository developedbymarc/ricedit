import assert from "node:assert/strict";
import { test } from "node:test";
import { getDistroId } from "./LookupService.ts";

test("lookup rejects values that are not seeded options", async () => {
  const lookups: string[] = [];
  const table = {
    async findUnique({ where }: { where: { normalizedName: string } }) {
      lookups.push(where.normalizedName);
      return null;
    },
  };
  const client = {
    distro: table,
    dEWM: table,
    shell: table,
    terminal: table,
    queueStatus: table,
    verdict: table,
  };

  await assert.rejects(getDistroId(client, "Custom Distro"), {
    message: "Unknown distro option: Custom Distro",
    status: 400,
  });
  assert.deepEqual(lookups, ["custom distro"]);
});
