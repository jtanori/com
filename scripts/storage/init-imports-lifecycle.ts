import { PutBucketLifecycleConfigurationCommand, S3Client } from "@aws-sdk/client-s3";
import { storageService } from "../../src/modules/storage/service";

async function main(): Promise<void> {
  const endpoint = process.env.S3_ENDPOINT || "http://localhost:9002";
  const region = process.env.S3_REGION || "us-east-1";
  const accessKeyId = process.env.S3_ACCESS_KEY_ID || "commerce";
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || "commerce-dev";
  const forcePathStyle = process.env.S3_FORCE_PATH_STYLE !== "false";
  const bucket = process.env.S3_BUCKET_NAME || storageService.defaultBucket;

  await storageService.ensureBucketExists(bucket);

  const client = new S3Client({
    endpoint,
    region,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle,
  });

  await client.send(
    new PutBucketLifecycleConfigurationCommand({
      Bucket: bucket,
      LifecycleConfiguration: {
        Rules: [
          {
            ID: "expire-catalog-imports-24h",
            Status: "Enabled",
            Filter: { Prefix: "imports/" },
            Expiration: { Days: 1 },
          },
        ],
      },
    }),
  );

  console.log(`[storage] ensured bucket '${bucket}' and 24h imports/ lifecycle rule`);
}

main().catch((err) => {
  console.error("[storage] failed to initialize bucket lifecycle:", err);
  process.exit(1);
});
