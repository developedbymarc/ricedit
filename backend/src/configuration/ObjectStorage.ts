import { Environment } from "./Environment.ts";
import { ObjectStorageService } from "../services/external_services/ObjectStorageService.ts";

export const objectStorage = new ObjectStorageService({
  endpoint: Environment.s3Endpoint,
  publicEndpoint: Environment.s3PublicEndpoint,
  publicHost: Environment.s3PublicHost,
  region: Environment.s3Region,
  accessKeyId: Environment.s3AccessKeyId,
  secretAccessKey: Environment.s3SecretAccessKey,
  bucket: Environment.s3Bucket,
});
