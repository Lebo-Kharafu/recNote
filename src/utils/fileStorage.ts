
/**
 * Saves MP3 file to OPFS (Origin Private File System) on web
 * @param mp3Bytes - MP3 audio data
 * @param filename - Name for the file
 * @returns File path
 */
export async function saveMp3ToOPFS(
  mp3Bytes: Uint8Array,
  filename: string
): Promise<string> {
  
  const root = await navigator.storage.getDirectory();
  const recordingsDir = await root.getDirectoryHandle('recordings', { create: true });
  const fileHandle = await recordingsDir.getFileHandle(`${filename}.mp3`, { create: true });
  const writable = await fileHandle.createWritable();
  
  await writable.write(mp3Bytes.buffer as ArrayBuffer);
  await writable.close();
  
  return `recordings/${filename}.mp3`;
}

/**
 * Reads MP3 file from OPFS
 * @param filePath - Path like "recordings/filename.mp3"
 * @returns MP3 bytes
 */
export async function readMp3FromOPFS(filePath: string): Promise<Uint8Array> {
  
  const root = await navigator.storage.getDirectory();
  
  // Parse path (e.g., "recordings/filename.mp3")
  const parts = filePath.split('/');
  const dirName = parts[0];
  const fileName = parts[1];
  
  // Get directory and file
  const dir = await root.getDirectoryHandle(dirName);
  const fileHandle = await dir.getFileHandle(fileName);
  
  // Read file
  const file = await fileHandle.getFile();
  const arrayBuffer = await file.arrayBuffer();
  
  return new Uint8Array(arrayBuffer);
}