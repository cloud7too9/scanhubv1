import type { ScanImage, ScanResult } from '../models/scanModels';

const DB_NAME = 'ScanHubDB';
const DB_VER = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('images'))
        db.createObjectStore('images', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('results'))
        db.createObjectStore('results', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// ─── Images ───

export async function saveImage(image: ScanImage): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('images', 'readwrite');
  tx.objectStore('images').put(image);
}

export async function getAllImages(): Promise<ScanImage[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', 'readonly');
    const req = tx.objectStore('images').getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getImage(id: string): Promise<ScanImage | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', 'readonly');
    const req = tx.objectStore('images').get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteImage(id: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('images', 'readwrite');
  tx.objectStore('images').delete(id);
}

// ─── Results ───

export async function saveResult(result: ScanResult): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('results', 'readwrite');
  tx.objectStore('results').put(result);
}

export async function getAllResults(): Promise<ScanResult[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('results', 'readonly');
    const req = tx.objectStore('results').getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteResult(id: string): Promise<void> {
  const db = await openDB();
  const tx = db.transaction('results', 'readwrite');
  tx.objectStore('results').delete(id);
}
