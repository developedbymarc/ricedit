import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import {
  ImageProcessingService,
  InvalidImageError,
} from "./ImageProcessingService.ts";

test("ImageProcessingService normalizes images to WebP", async () => {
  const source = await sharp({
    create: {
      width: 40,
      height: 20,
      channels: 3,
      background: { r: 20, g: 40, b: 60 },
    },
  })
    .png()
    .toBuffer();

  const result = await new ImageProcessingService(80).toWebp(source);
  const metadata = await sharp(result).metadata();

  assert.equal(metadata.format, "webp");
  assert.equal(metadata.width, 40);
  assert.equal(metadata.height, 20);
});

test("ImageProcessingService rejects invalid image data as a client error", async () => {
  await assert.rejects(
    new ImageProcessingService(80).toWebp(Buffer.from("not an image")),
    InvalidImageError,
  );
});
