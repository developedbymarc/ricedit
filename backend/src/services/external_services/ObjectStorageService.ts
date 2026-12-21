import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from "@aws-sdk/client-s3";

export type ObjectStorageConfiguration = {
  endpoint: string;
  publicEndpoint: string;
  publicHost: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
};

export class ObjectStorageService {
  private readonly client: S3Client;
  private readonly configuration: ObjectStorageConfiguration;

  constructor(configuration: ObjectStorageConfiguration) {
    this.configuration = configuration;
    this.client = new S3Client({
      endpoint: configuration.endpoint,
      region: configuration.region,
      forcePathStyle: true,
      credentials: {
        accessKeyId: configuration.accessKeyId,
        secretAccessKey: configuration.secretAccessKey,
      },
    });
  }

  async ensurePublicBucket(): Promise<void> {
    try {
      await this.client.send(
        new HeadBucketCommand({ Bucket: this.configuration.bucket }),
      );
    } catch (error) {
      if (!this.isMissingBucket(error)) {
        throw error;
      }

      try {
        await this.client.send(
          new CreateBucketCommand({ Bucket: this.configuration.bucket }),
        );
      } catch (createError) {
        if (!this.isAlreadyOwnedBucket(createError)) {
          throw createError;
        }
      }
    }

    await this.client.send(
      new PutBucketPolicyCommand({
        Bucket: this.configuration.bucket,
        Policy: JSON.stringify({
          Version: "2012-10-17",
          Statement: [
            {
              Sid: "PublicReadObjects",
              Effect: "Allow",
              Principal: "*",
              Action: "s3:GetObject",
              Resource: [`arn:aws:s3:::${this.configuration.bucket}/*`],
            },
          ],
        }),
      }),
    );
  }

  async putObject(key: string, body: Buffer, contentType: string): Promise<void> {
    if (!key) {
      throw new TypeError("Object key must not be empty");
    }

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.configuration.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

  async deleteObject(key: string): Promise<void> {
    if (!key) {
      throw new TypeError("Object key must not be empty");
    }

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.configuration.bucket,
        Key: key,
      }),
    );
  }

  getPublicUrl(key: string): string {
    const publicEndpoint = new URL(this.configuration.publicEndpoint);
    publicEndpoint.hostname = this.configuration.publicHost;
    const endpoint = `${publicEndpoint.origin}${publicEndpoint.pathname}`.replace(
      /\/+$/,
      "",
    );
    const encodedKey = key.split("/").map(encodeURIComponent).join("/");
    return `${endpoint}/${encodeURIComponent(this.configuration.bucket)}/${encodedKey}`;
  }

  private isMissingBucket(error: unknown): boolean {
    return (
      error instanceof S3ServiceException &&
      (error.$metadata.httpStatusCode === 404 ||
        error.name === "NoSuchBucket" ||
        error.name === "NotFound")
    );
  }

  private isAlreadyOwnedBucket(error: unknown): boolean {
    return error instanceof S3ServiceException && error.name === "BucketAlreadyOwnedByYou";
  }
}
