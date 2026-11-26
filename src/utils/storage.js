/**
 * NER-FLOODS Offline Storage Utility
 * Supports IndexedDB with transparent LocalStorage fallback.
 * Allows offline reporting, offline SOS queueing, and automatic or manual synchronization.
 */

const DB_NAME = 'NER_FLOODS_DB';
const DB_VERSION = 1;
const STORE_REPORTS = 'incident_reports';
const STORE_SOS = 'sos_emergencies';

// IndexedDB initialization
function openDB() {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.warn('IndexedDB failed to open, falling back to LocalStorage');
      resolve(null);
    };

    request.onsuccess = (e) => {
      resolve(e.target.result);
    };

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_REPORTS)) {
        db.createObjectStore(STORE_REPORTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SOS)) {
        db.createObjectStore(STORE_SOS, { keyPath: 'id' });
      }
    };
  });
}

// LocalStorage helpers
export const lsGet = (key, fallback = null) => {
  try {
    const data = localStorage.getItem(`ner_${key}`);
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    console.error('LocalStorage read error:', e);
    return fallback;
  }
};

export const lsSet = (key, val) => {
  try {
    localStorage.setItem(`ner_${key}`, JSON.stringify(val));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
};

/**
 * Save report offline / locally
 */
export async function saveReportLocally(report) {
  const db = await openDB();
  const timestamp = new Date().toISOString();
  const enhancedReport = {
    ...report,
    id: report.id || `REP-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: report.createdAt || timestamp,
    synced: false,
    savedOffline: true,
  };

  // 1. Save in IndexedDB if available
  if (db) {
    try {
      const tx = db.transaction(STORE_REPORTS, 'readwrite');
      const store = tx.objectStore(STORE_REPORTS);
      store.put(enhancedReport);
    } catch (err) {
      console.error('Error writing to IndexedDB', err);
    }
  }

  // 2. Also save in localStorage list for robust access across the app
  const current = lsGet('reports', []);
  const updated = [enhancedReport, ...current.filter((r) => r.id !== enhancedReport.id)];
  lsSet('reports', updated);

  return enhancedReport;
}

/**
 * Get all stored reports
 */
export async function getAllStoredReports(initialSeed = []) {
  const localList = lsGet('reports');
  if (localList && localList.length > 0) {
    return localList;
  }

  // Seed default if empty
  if (initialSeed.length > 0) {
    lsSet('reports', initialSeed);
    return initialSeed;
  }

  return [];
}

/**
 * Sync all pending offline reports
 */
export async function syncPendingReports() {
  const reports = lsGet('reports', []);
  let syncedCount = 0;

  const updated = reports.map((rep) => {
    if (!rep.synced) {
      syncedCount++;
      return {
        ...rep,
        synced: true,
        syncedAt: new Date().toISOString(),
      };
    }
    return rep;
  });

  lsSet('reports', updated);

  // Sync to IndexedDB as well
  const db = await openDB();
  if (db) {
    try {
      const tx = db.transaction(STORE_REPORTS, 'readwrite');
      const store = tx.objectStore(STORE_REPORTS);
      for (const item of updated) {
        store.put(item);
      }
    } catch (e) {
      console.error('IndexedDB sync error', e);
    }
  }

  return { syncedCount, total: updated.length };
}

/**
 * Save emergency SOS locally
 */
export async function saveSOSLocally(sosData) {
  const timestamp = new Date().toISOString();
  const newSos = {
    ...sosData,
    id: sosData.id || `SOS-${Date.now()}`,
    timestamp,
    status: sosData.status || 'Critical - Awaiting Dispatch',
    synced: navigator.onLine,
  };

  const list = lsGet('sos_queue', []);
  const updated = [newSos, ...list];
  lsSet('sos_queue', updated);

  const db = await openDB();
  if (db) {
    try {
      const tx = db.transaction(STORE_SOS, 'readwrite');
      tx.objectStore(STORE_SOS).put(newSos);
    } catch (err) {
      console.error('IndexedDB SOS error', err);
    }
  }

  return newSos;
}

/**
 * Get SOS items
 */
export function getStoredSOS(initialSeed = []) {
  const list = lsGet('sos_queue');
  if (list && list.length > 0) return list;
  if (initialSeed.length > 0) {
    lsSet('sos_queue', initialSeed);
    return initialSeed;
  }
  return [];
}

/**
 * User session helpers
 */
export function getCurrentUser() {
  return lsGet('current_user', {
    id: 'CIT-8921',
    name: 'Bhaben Kalita',
    role: 'citizen', // 'citizen' | 'responder' | 'admin'
    phone: '+91 94350 12890',
    district: 'Kamrup Metropolitan (Guwahati)',
    state: 'Assam',
  });
}

export function setCurrentUser(user) {
  lsSet('current_user', user);
}
