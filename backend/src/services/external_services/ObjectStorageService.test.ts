import assert from "node:assert/strict";
import { test } from "node:test";
import { ObjectStorageService } from "./ObjectStorageService.ts";

test("public thumbnail URLs use the public endpoint and encode each key segment", () => {
  const storage = new ObjectStorageService({
    endpoint: "http://seaweedfs:8333",
    publicEndpoint: "http://localhost:8333",
    publicHost: "192.168.1.105",
    region: "us-east-1",
    accessKeyId: "test",
    secretAccessKey: "test",
    bucket: "ricedit-images",
  });

  assert.equal(
    storage.getPublicUrl("setups/my thumbnail.webp"),
    "http://192.168.1.105:8333/ricedit-images/setups/my%20thumbnail.webp",
  );
});
