/**
 * File access to a 20i hosting package over FTPS, for the client-area file
 * manager (20i's API has no file endpoints). Server-only.
 *
 * - Credentials come from GET /package/{id}/web and never leave this module.
 * - TLS is fully verified (see ftp-ca.ts for the missing chain certificates).
 * - FTP is IP-locked on 20i: the server's IP must be on the account's FTP
 *   allow-list (Admin → Infrastructure → Overview → "Enable file manager").
 */
import tls from "tls";
import path from "path";
import { Readable, PassThrough } from "stream";
import { Client, type FileInfo } from "basic-ftp";
import { LETSENCRYPT_ROOT_YR_CROSS, LETSENCRYPT_YR2 } from "./ftp-ca";

const BASE_URL = (process.env.TWENTYI_API_BASE_URL || "https://api.20i.com").replace(/\/$/, "");

function bearer(): string {
  const key = process.env.TWENTYI_BEARER_TOKEN || Buffer.from((process.env.TWENTYI_API_KEY || process.env.RESELLER_API_KEY || "").trim()).toString("base64");
  return `Bearer ${key}`;
}

export class FtpLockedError extends Error {}

type Access = { host: string; user: string; password: string };

async function access(packageId: string): Promise<Access> {
  const res = await fetch(`${BASE_URL}/package/${encodeURIComponent(packageId)}/web`, {
    headers: { Authorization: bearer(), Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Couldn't load hosting details (${res.status}).`);
  const web = (await res.json()) as { info?: { ftpserver?: string }; ftp_credentials?: { username?: string; password?: string }[] };
  const cred = web.ftp_credentials?.[0];
  if (!web.info?.ftpserver || !cred?.username || !cred.password) throw new Error("This hosting has no file access account yet.");
  return { host: web.info.ftpserver, user: cred.username, password: cred.password };
}

/** Normalise a user-supplied path to an absolute path inside the hosting account. */
export function safePath(input: string | null | undefined): string {
  const raw = `/${String(input ?? "/")}`.replace(/\\/g, "/");
  const norm = path.posix.normalize(raw);
  // normalize() resolves "..", so the result can't climb above "/" (FTP is also jailed to the account).
  return norm.length > 1 && norm.endsWith("/") ? norm.slice(0, -1) : norm;
}

async function withFtp<T>(packageId: string, fn: (c: Client) => Promise<T>): Promise<T> {
  const a = await access(packageId);
  const client = new Client(30_000);
  try {
    try {
      await client.access({
        host: a.host,
        user: a.user,
        password: a.password,
        secure: true,
        secureOptions: { servername: a.host, ca: [...tls.rootCertificates, LETSENCRYPT_YR2, LETSENCRYPT_ROOT_YR_CROSS] },
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (/530|locking|Login failed/i.test(msg)) throw new FtpLockedError("File access is locked for this server.");
      throw e;
    }
    return await fn(client);
  } finally {
    client.close();
  }
}

export type Entry = { name: string; path: string; isDir: boolean; size: number; modified: string | null };

export async function listDir(packageId: string, dir: string): Promise<Entry[]> {
  const at = safePath(dir);
  return withFtp(packageId, async (c) => {
    const list: FileInfo[] = await c.list(at);
    return list
      .filter((f) => f.name !== "." && f.name !== "..")
      .map((f) => ({
        name: f.name,
        path: safePath(`${at}/${f.name}`),
        isDir: f.isDirectory,
        size: f.size,
        modified: f.modifiedAt ? f.modifiedAt.toISOString() : f.rawModifiedAt || null,
      }))
      .sort((x, y) => Number(y.isDir) - Number(x.isDir) || x.name.localeCompare(y.name));
  });
}

export async function uploadFile(packageId: string, dir: string, name: string, data: Buffer): Promise<void> {
  const target = safePath(`${safePath(dir)}/${path.posix.basename(name)}`);
  await withFtp(packageId, (c) => c.uploadFrom(Readable.from(data), target));
}

export async function makeDir(packageId: string, dir: string, name: string): Promise<void> {
  const target = safePath(`${safePath(dir)}/${path.posix.basename(name)}`);
  await withFtp(packageId, async (c) => {
    await c.send(`MKD ${target}`);
  });
}

export async function removePath(packageId: string, target: string, isDir: boolean): Promise<void> {
  const p = safePath(target);
  if (p === "/" || p === "/public_html") throw new Error("That folder can't be deleted.");
  await withFtp(packageId, async (c) => {
    if (isDir) await c.removeDir(p);
    else await c.remove(p);
  });
}

/** Stream a file's contents (for downloads). */
export async function downloadFile(packageId: string, file: string): Promise<Readable> {
  const p = safePath(file);
  const out = new PassThrough();
  // Run the transfer in the background; errors end the stream.
  void withFtp(packageId, (c) => c.downloadTo(out, p))
    .then(() => {
      if (!out.writableEnded) out.end();
    })
    .catch((e) => out.destroy(e instanceof Error ? e : new Error(String(e))));
  return out;
}
