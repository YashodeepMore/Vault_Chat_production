// jsonStorage.js
import fs from "fs";
import path from "path";

const isNode = typeof process !== "undefined" && process.versions?.node;

// Lazy loader for Expo
let FileSystemCache = null;
async function getFileSystem() {
  if (isNode) return null;
  if (FileSystemCache) return FileSystemCache;

  const expoFS = await import("expo-file-system");
  FileSystemCache = expoFS.default || expoFS;
  return FileSystemCache;
}

const BASE_DIR = isNode
  ? path.join(process.cwd(), "src/storage/n_data/")
  : null;

async function ensureDir() {
  if (isNode) {
    if (!fs.existsSync(BASE_DIR)) {
      fs.mkdirSync(BASE_DIR, { recursive: true });
    }
  } else {
    const FileSystem = await getFileSystem();
    const baseDir = FileSystem.documentDirectory + "app_data/";
    const info = await FileSystem.getInfoAsync(baseDir);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(baseDir, { intermediates: true });
    }
  }
}

// ---------- METADATA ONLY ----------

export async function saveMetadataMap(metadataMap) {
  await ensureDir();

  if (isNode) {
    const filePath = path.join(BASE_DIR, "metadata.json");
    fs.writeFileSync(
      filePath,
      JSON.stringify(metadataMap, null, 2),
      "utf-8"
    );
    return filePath;
  } else {
    const FileSystem = await getFileSystem();
    const filePath =
      FileSystem.documentDirectory + "app_data/metadata.json";
    await FileSystem.writeAsStringAsync(
      filePath,
      JSON.stringify(metadataMap, null, 2)
    );
    return filePath;
  }
}

export async function loadMetadataMap() {
  if (isNode) {
    const filePath = path.join(BASE_DIR, "metadata.json");
    if (!fs.existsSync(filePath)) return {};
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } else {
    const FileSystem = await getFileSystem();
    const filePath =
      FileSystem.documentDirectory + "app_data/metadata.json";
    const info = await FileSystem.getInfoAsync(filePath);
    if (!info.exists) return {};
    const data = await FileSystem.readAsStringAsync(filePath);
    return JSON.parse(data);
  }
}
