import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Express } from "express";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { authenticateRequest } from "./_core/auth";

type StorageDriver = "local" | "s3";

const getDriver = (): StorageDriver =>
  process.env.STORAGE_DRIVER?.toLowerCase() === "s3" ? "s3" : "local";

const getUploadRoot = () =>
  path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads"));

function normalizeKey(relKey: string) {
  const segments = relKey
    .replaceAll("\\", "/")
    .split("/")
    .filter(Boolean);
  if (segments.length === 0 || segments.some((segment) => segment === "..")) {
    throw new Error("Invalid storage key");
  }
  return segments
    .map((segment) => segment.replace(/[^a-zA-Z0-9._\-\u0600-\u06FF]/g, "_"))
    .join("/");
}

function appendRandomSuffix(relKey: string) {
  const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 12);
  const extension = path.extname(relKey);
  const basename = extension ? relKey.slice(0, -extension.length) : relKey;
  return `${basename}_${suffix}${extension}`;
}

function getS3Config() {
  const bucket = process.env.S3_BUCKET;
  if (!bucket) throw new Error("S3_BUCKET is required when STORAGE_DRIVER=s3");

  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  const client = new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials:
      accessKeyId && secretAccessKey
        ? { accessKeyId, secretAccessKey }
        : undefined,
  });

  return { bucket, client };
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const key = appendRandomSuffix(normalizeKey(relKey));
  const body = typeof data === "string" ? Buffer.from(data) : Buffer.from(data);

  if (getDriver() === "s3") {
    const { bucket, client } = getS3Config();
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );
  } else {
    const absolutePath = path.join(getUploadRoot(), key);
    const root = getUploadRoot();
    if (!absolutePath.startsWith(`${root}${path.sep}`)) {
      throw new Error("Invalid storage path");
    }
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, body);
  }

  return { key, url: `/uploads/${key}` };
}

export async function storageGet(relKey: string) {
  const key = normalizeKey(relKey);
  return { key, url: `/uploads/${key}` };
}

export async function storageGetSignedUrl(relKey: string) {
  const key = normalizeKey(relKey);
  if (getDriver() === "local") return `/uploads/${key}`;

  const { bucket, client } = getS3Config();
  return getSignedUrl(
    client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn: 10 * 60 }
  );
}

export function registerStorageRoutes(app: Express) {
  app.get("/uploads/*", async (req, res) => {
    try {
      const user = await authenticateRequest(req);
      if (!user) {
        res.status(401).send("Authentication required");
        return;
      }

      const key = normalizeKey((req.params as Record<string, string>)[0]);
      if (!key.startsWith(`${user.id}/`)) {
        res.status(403).send("Access denied");
        return;
      }

      if (getDriver() === "local") {
        const root = getUploadRoot();
        const absolutePath = path.join(root, key);
        if (!absolutePath.startsWith(`${root}${path.sep}`)) {
          res.status(400).send("Invalid path");
          return;
        }
        res.setHeader("Cache-Control", "private, max-age=3600");
        res.sendFile(absolutePath);
        return;
      }

      const url = await storageGetSignedUrl(key);
      res.redirect(307, url);
    } catch {
      res.status(404).send("File not found");
    }
  });
}
