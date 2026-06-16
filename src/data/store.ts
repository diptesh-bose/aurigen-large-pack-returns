import type { ReturnCase } from '../types';
import { MOCK_RETURNS } from './mockData';

// Browser-local database: cases persist across reloads via localStorage.
// Versioned key so future schema changes can reseed cleanly.
const STORAGE_KEY = 'pe-returns-db-v1';

export function loadCases(): ReturnCase[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as ReturnCase[];
    }
  } catch {
    // corrupted storage — fall through to seed data
  }
  return MOCK_RETURNS;
}

export function saveCases(cases: ReturnCase[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // storage full or unavailable — app keeps working in-memory
  }
}

export function resetDatabase(): ReturnCase[] {
  localStorage.removeItem(STORAGE_KEY);
  return MOCK_RETURNS;
}
