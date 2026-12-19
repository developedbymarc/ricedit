import sharp from "sharp";

export class InvalidImageError extends Error {
  readonly status = 400;

  constructor(options?: ErrorOptions) {
    super("Uploaded file is not a supported image", options);
  }
}

export class ImageProcessingService {
  private readonly webpQuality: number;

  constructor(webpQuality: number) {
    this.webpQuality = webpQuality;
  }

  async toWebp(input: Buffer): Promise<Buffer> {
    if (input.length === 0) {
      throw new InvalidImageError();
    }

    try {
      return await sharp(input, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({
          width: 1920,
          height: 1080,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: this.webpQuality })
        .toBuffer();
    } catch (error) {
      throw new InvalidImageError({ cause: error });
    }
  }
}
