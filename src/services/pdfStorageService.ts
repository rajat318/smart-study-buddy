import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';

export type PdfBucketName = 'academic_pdfs' | 'quarantine_pdfs' | 'support_attachments';

const getGridFsBucket = (bucketName: PdfBucketName) => {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error('MongoDB connection is not ready for GridFS storage.');
  }
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName });
};

const normalizeStorageKey = (key: string): string =>
  String(key || '')
    .replace(/^\/+/, '')
    .replace(/\\/g, '/')
    .replace(/^uploads\//, '')
    .trim();

export interface GridFsFileMeta {
  id: any;
  filename: string;
  length: number;
  uploadDate: Date;
  metadata?: Record<string, any>;
}

export const listGridFsFilenames = async (bucketName: PdfBucketName): Promise<Set<string>> => {
  const result = new Set<string>();
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) return result;
  const bucket = getGridFsBucket(bucketName);
  const docs = await bucket.find({}, { projection: { filename: 1, length: 1 } }).toArray();
  for (const d of docs) {
    if (d?.filename && (Number(d.length) || 0) > 64) {
      result.add(String(d.filename));
    }
  }
  return result;
};

export const findGridFsFile = async (
  bucketName: PdfBucketName,
  rawKey: string
): Promise<GridFsFileMeta | null> => {
  const filename = normalizeStorageKey(rawKey);
  if (!filename || mongoose.connection.readyState !== 1 || !mongoose.connection.db) return null;
  const bucket = getGridFsBucket(bucketName);
  const files = await bucket.find({ filename }).sort({ uploadDate: -1 }).limit(1).toArray();
  if (!files || files.length === 0) return null;
  const f = files[0];
  return {
    id: f._id,
    filename: f.filename,
    length: Number(f.length) || 0,
    uploadDate: f.uploadDate,
    metadata: f.metadata as Record<string, any> | undefined
  };
};

export const deleteGridFsFile = async (bucketName: PdfBucketName, rawKey: string): Promise<void> => {
  const filename = normalizeStorageKey(rawKey);
  if (!filename || mongoose.connection.readyState !== 1 || !mongoose.connection.db) return;
  const bucket = getGridFsBucket(bucketName);
  const files = await bucket.find({ filename }).toArray();
  for (const f of files) {
    try {
      await bucket.delete(f._id);
    } catch {
      // ignore if concurrently deleted
    }
  }
};

export const saveBinaryBufferToGridFs = async (
  bucketName: PdfBucketName,
  rawKey: string,
  buffer: Buffer,
  contentType = 'application/octet-stream',
  metadata: Record<string, any> = {}
): Promise<string> => {
  const filename = normalizeStorageKey(rawKey);
  if (!filename) {
    throw new Error('Storage key is required for GridFS upload.');
  }
  const bucket = getGridFsBucket(bucketName);

  // Remove stale copies with same logical path key so lookups remain unambiguous
  await deleteGridFsFile(bucketName, filename);

  return new Promise((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(filename, {
      metadata: {
        contentType,
        ...metadata,
        storedAt: new Date().toISOString()
      }
    });
    uploadStream.on('error', reject);
    uploadStream.on('finish', () => {
      resolve(String(uploadStream.id));
    });
    uploadStream.end(buffer);
  });
};

export const savePdfBufferToGridFs = async (
  bucketName: PdfBucketName,
  rawKey: string,
  buffer: Buffer,
  metadata: Record<string, any> = {}
): Promise<string> => saveBinaryBufferToGridFs(bucketName, rawKey, buffer, 'application/pdf', metadata);

export const readPdfBufferFromGridFs = async (
  bucketName: PdfBucketName,
  rawKey: string
): Promise<Buffer | null> => {
  const found = await findGridFsFile(bucketName, rawKey);
  if (!found) return null;
  const bucket = getGridFsBucket(bucketName);
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const downloadStream = bucket.openDownloadStream(found.id);
    downloadStream.on('data', (chunk: Buffer) => chunks.push(chunk));
    downloadStream.on('error', reject);
    downloadStream.on('end', () => resolve(Buffer.concat(chunks)));
  });
};

export const moveGridFsFile = async (
  fromBucket: PdfBucketName,
  fromRawKey: string,
  toBucket: PdfBucketName,
  toRawKey: string,
  metadata: Record<string, any> = {}
): Promise<string | null> => {
  const buf = await readPdfBufferFromGridFs(fromBucket, fromRawKey);
  if (!buf) return null;
  const newId = await savePdfBufferToGridFs(toBucket, toRawKey, buf, metadata);
  await deleteGridFsFile(fromBucket, fromRawKey);
  return newId;
};

export const streamGridFsFileToResponse = async (
  req: Request,
  res: Response,
  bucketName: PdfBucketName,
  rawKey: string,
  options: {
    downloadName?: string;
    forceDownload?: boolean;
    isPrivate?: boolean;
    contentType?: string;
  } = {}
): Promise<boolean> => {
  const fileMeta = await findGridFsFile(bucketName, rawKey);
  if (!fileMeta) return false;

  const bucket = getGridFsBucket(bucketName);
  const total = fileMeta.length;
  const resolvedContentType =
    options.contentType ||
    (typeof fileMeta.metadata?.contentType === 'string' && fileMeta.metadata.contentType) ||
    'application/pdf';
  const cleanName = path
    .basename(options.downloadName || fileMeta.filename || 'document.pdf')
    .replace(/["\r\n]/g, '');
  const disposition = `${options.forceDownload ? 'attachment' : 'inline'}; filename="${cleanName}"`;

  res.setHeader('Content-Type', resolvedContentType);
  res.setHeader('Content-Disposition', disposition);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader(
    'Cache-Control',
    options.isPrivate ? 'private, no-store' : 'public, max-age=3600'
  );

  const rangeHeader = req.headers.range;
  if (rangeHeader && total > 0) {
    const match = /bytes=(\d+)-(\d*)/.exec(String(rangeHeader));
    if (match) {
      const start = Math.min(total - 1, Math.max(0, parseInt(match[1], 10)));
      const end = match[2] ? Math.min(total - 1, parseInt(match[2], 10)) : total - 1;
      if (start <= end) {
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Content-Length', String(end - start + 1));
        await new Promise<void>((resolve, reject) => {
          const stream = bucket.openDownloadStream(fileMeta.id, {
            start,
            end: end + 1 // GridFS end offset is exclusive
          });
          stream.on('error', reject);
          res.on('close', resolve);
          stream.on('end', resolve);
          stream.pipe(res);
        });
        return true;
      }
    }
  }

  if (total > 0) {
    res.setHeader('Content-Length', String(total));
  }
  await new Promise<void>((resolve, reject) => {
    const stream = bucket.openDownloadStream(fileMeta.id);
    stream.on('error', reject);
    res.on('close', resolve);
    stream.on('end', resolve);
    stream.pipe(res);
  });
  return true;
};

export const migrateLocalFileToGridFsIfNeeded = async (
  bucketName: PdfBucketName,
  rawKey: string,
  localFilePath: string,
  metadata: Record<string, any> = {}
): Promise<boolean> => {
  if (!localFilePath || !fs.existsSync(localFilePath)) return false;
  const existing = await findGridFsFile(bucketName, rawKey);
  if (existing && existing.length > 64) return false;
  const buffer = fs.readFileSync(localFilePath);
  if (buffer.length < 64 || buffer.subarray(0, 5).toString('utf8') !== '%PDF-') {
    return false;
  }
  await savePdfBufferToGridFs(bucketName, rawKey, buffer, metadata);
  return true;
};
