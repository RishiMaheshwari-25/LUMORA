import "dotenv/config"
import { readFile, writeFile, mkdir, readdir, rm, access } from "node:fs/promises"
import path from "node:path"
import chokidar from "chokidar"
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand, paginateListObjectsV2 } from "@aws-sdk/client-s3"

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
});
const projectId=  process.env.PROJECT_ID
const buckerName= "lumora--bucket"
const localDirector="/workspace"

// Without this every file would be uploaded under "undefined/" in the shared bucket
if (!projectId) {
    console.error("PROJECT_ID is not set");
    process.exit(1);
}

// Folders that are never synced
const ignoredFolders = new Set(["node_modules", ".git", "dist", ".aws", ".ssh"]);

// Files that hold credentials and must never reach S3
const secretFiles = new Set([".envrc", ".npmrc", ".netrc", "credentials.json", "serviceAccountKey.json"]);
const isSecretFile = (name) =>
    secretFiles.has(name) ||
    name === ".env" || name.startsWith(".env.") || name.endsWith(".env") ||
    name.endsWith(".pem") || name.endsWith(".key");

// Local file: this workspace is already set up. It survives an agent restart, but not a new pod
const readyFile = ".sync-ready";
// S3 object: S3 holds a complete copy of the project
const completeFile = ".sync-complete";
const stateFiles = new Set([readyFile, completeFile]);

// Takes a path relative to the workspace
const isIgnored = (relativePath) =>
    relativePath.split(path.sep).some((part) => ignoredFolders.has(part) || stateFiles.has(part) || isSecretFile(part));

// /workspace/src/App.jsx -> <projectId>/src/App.jsx
function toS3Key(filePath) {
    const relativePath = path.relative(localDirector, filePath).split(path.sep).join("/");
    return `${projectId}/${relativePath}`;
}

async function uploadFile(filePath) {
    const key = toS3Key(filePath);
    await s3Client.send(new PutObjectCommand({
        Bucket: buckerName,
        Key: key,
        Body: await readFile(filePath)
    }));
    console.log(`Uploaded ${key}`);
}

async function deleteFile(filePath) {
    const key = toS3Key(filePath);
    await s3Client.send(new DeleteObjectCommand({
        Bucket: buckerName,
        Key: key
    }));
    console.log(`Deleted ${key}`);
}

// All keys of this project. The trailing "/" stops project "p1" from matching "p10"
async function listProjectKeys() {
    const keys = [];
    const pages = paginateListObjectsV2(
        { client: s3Client },
        { Bucket: buckerName, Prefix: `${projectId}/` }
    );
    for await (const page of pages) {
        for (const object of page.Contents ?? []) keys.push(object.Key);
    }
    return keys;
}

// <projectId>/src/App.jsx -> /workspace/src/App.jsx
// Returns undefined for folder markers, ignored files and keys that point outside the workspace
function toLocalPath(key) {
    const relativePath = path.normalize(key.slice(projectId.length + 1));
    if (
        key.endsWith("/") ||
        path.isAbsolute(relativePath) ||
        relativePath.split(path.sep)[0] === ".." ||
        isIgnored(relativePath)
    ) return;
    return path.join(localDirector, relativePath);
}

// All files in the workspace that should be synced
async function listLocalFiles(directory = localDirector) {
    const files = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const entryPath = path.join(directory, entry.name);
        if (isIgnored(path.relative(localDirector, entryPath))) continue;
        if (entry.isDirectory()) files.push(...await listLocalFiles(entryPath));
        else if (entry.isFile()) files.push(entryPath);
    }
    return files;
}

async function downloadFile(key) {
    const filePath = toLocalPath(key);
    if (!filePath) return;

    const { Body } = await s3Client.send(new GetObjectCommand({ Bucket: buckerName, Key: key }));
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, await Body.transformToByteArray());
    console.log(`Downloaded ${key}`);
}

// Runs once in a new pod: brings the saved project from S3 into the workspace
async function restoreFromS3() {
    const keys = await listProjectKeys();
    // A few at a time, so large projects do not open hundreds of connections
    for (let i = 0; i < keys.length; i += 20) {
        await Promise.all(keys.slice(i, i + 20).map(downloadFile));
    }

    // Only a complete copy may remove local files (template files deleted earlier)
    if (keys.includes(`${projectId}/${completeFile}`)) {
        const saved = new Set(keys.map(toLocalPath));
        for (const filePath of await listLocalFiles()) {
            if (saved.has(filePath)) continue;
            await rm(filePath);
            console.log(`Removed local ${path.relative(localDirector, filePath)}`);
        }
    }
}

// Operations on the same file run one after another, so an older upload
// can never finish after a newer upload or delete
const pending = new Map();

// Resolves to false if the operation failed
function enqueue(operation, filePath) {
    const next = (pending.get(filePath) ?? Promise.resolve())
        .then(() => operation(filePath))
        .then(() => true)
        .catch((error) => {
            // The file was removed before we could read it; the unlink event handles it
            if (error.code === "ENOENT") return true;
            console.error(`Failed to sync ${toS3Key(filePath)}:`, error.message);
            return false;
        })
        .finally(() => {
            if (pending.get(filePath) === next) pending.delete(filePath);
        });
    pending.set(filePath, next);
    return next;
}

// Makes S3 match the workspace. Covers changes made while the agent was not running
async function pushToS3() {
    // S3 is listed first, so a file created in between is never mistaken for a deleted one
    const keys = await listProjectKeys();
    const localFiles = await listLocalFiles();
    const local = new Set(localFiles);
    const deleted = keys.map(toLocalPath).filter((filePath) => filePath && !local.has(filePath));

    const results = await Promise.all([
        ...localFiles.map((filePath) => enqueue(uploadFile, filePath)),
        ...deleted.map((filePath) => enqueue(deleteFile, filePath))
    ]);
    if (results.includes(false)) throw new Error("some files were not synced, restart to retry");

    await s3Client.send(new PutObjectCommand({
        Bucket: buckerName,
        Key: `${projectId}/${completeFile}`,
        Body: ""
    }));
}

const readyPath = path.join(localDirector, readyFile);

// The restore must finish before watching starts. If it fails we stop here,
// otherwise the template files could overwrite the saved project in S3
try {
    const isReady = await access(readyPath).then(() => true, () => false);
    if (!isReady) {
        await restoreFromS3();
        await writeFile(readyPath, "");
    }
} catch (error) {
    console.error("Restore failed:", error.message);
    process.exit(1);
}

// From here on the workspace is the source of truth
const watcher = chokidar.watch(localDirector, {
    ignored: (filePath) => isIgnored(path.relative(localDirector, filePath)),
    // Existing files are handled by pushToS3
    ignoreInitial: true,
    followSymlinks: false,
    // Wait until a file has stopped growing before uploading it
    awaitWriteFinish: { stabilityThreshold: 500, pollInterval: 100 }
});

watcher
    .on("add", (filePath) => enqueue(uploadFile, filePath))
    .on("change", (filePath) => enqueue(uploadFile, filePath))
    .on("unlink", (filePath) => enqueue(deleteFile, filePath))
    .on("error", (error) => console.error("Watcher error:", error))
    .on("ready", async () => {
        console.log(`Watching ${localDirector} for project ${projectId}`);
        try {
            await pushToS3();
            console.log("Initial sync complete");
        } catch (error) {
            console.error("Initial sync failed:", error.message);
        }
    });
