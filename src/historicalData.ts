export interface HistoricalRainfallRecord {
  date: string; // YYYY-MM-DD
  gaganbawda: number;
  radhanagari: number;
  shahuwadi: number;
  chandgad: number;
  ajara: number;
  panhala: number;
  bhudargad: number;
  karveer: number;
  kagal: number;
  gadhinglaj: number;
  hatkanangle: number;
  shirol: number;
}

export interface HistoricalRiverRecord {
  date: string;
  panchganga: number; // feet
  warna: number; // feet
  dudhganga: number; // feet
}

export interface HistoricalRoadRecord {
  date: string;
  closed: number; // count
  restricted: number; // count
  open: number; // count
}

export const HISTORICAL_RAINFALL: HistoricalRainfallRecord[] = [
  { date: '2026-06-01', gaganbawda: 45, radhanagari: 30, shahuwadi: 22, chandgad: 28, ajara: 15, panhala: 12, bhudargad: 18, karveer: 10, kagal: 8, gadhinglaj: 5, hatkanangle: 2, shirol: 1 },
  { date: '2026-06-02', gaganbawda: 58, radhanagari: 42, shahuwadi: 35, chandgad: 35, ajara: 24, panhala: 18, bhudargad: 28, karveer: 15, kagal: 12, gadhinglaj: 10, hatkanangle: 5, shirol: 4 },
  { date: '2026-06-03', gaganbawda: 85, radhanagari: 65, shahuwadi: 50, chandgad: 52, ajara: 38, panhala: 30, bhudargad: 42, karveer: 24, kagal: 20, gadhinglaj: 18, hatkanangle: 8, shirol: 6 },
  { date: '2026-06-04', gaganbawda: 110, radhanagari: 92, shahuwadi: 75, chandgad: 80, ajara: 54, panhala: 45, bhudargad: 60, karveer: 35, kagal: 28, gadhinglaj: 25, hatkanangle: 12, shirol: 10 },
  { date: '2026-06-05', gaganbawda: 145, radhanagari: 112, shahuwadi: 88, chandgad: 95, ajara: 68, panhala: 50, bhudargad: 72, karveer: 42, kagal: 32, gadhinglaj: 30, hatkanangle: 15, shirol: 11 },
  { date: '2026-06-06', gaganbawda: 210, radhanagari: 155, shahuwadi: 110, chandgad: 130, ajara: 92, panhala: 72, bhudargad: 98, karveer: 58, kagal: 45, gadhinglaj: 42, hatkanangle: 18, shirol: 14 },
  { date: '2026-06-07', gaganbawda: 240, radhanagari: 178, shahuwadi: 125, chandgad: 154, ajara: 112, panhala: 85, bhudargad: 115, karveer: 68, kagal: 52, gadhinglaj: 45, hatkanangle: 22, shirol: 16 },
  { date: '2026-06-08', gaganbawda: 195, radhanagari: 140, shahuwadi: 105, chandgad: 122, ajara: 85, panhala: 68, bhudargad: 96, karveer: 55, kagal: 42, gadhinglaj: 40, hatkanangle: 16, shirol: 13 },
  { date: '2026-06-09', gaganbawda: 184, radhanagari: 128, shahuwadi: 96, chandgad: 110, ajara: 75, panhala: 62, bhudargad: 88, karveer: 52, kagal: 41, gadhinglaj: 38, hatkanangle: 15, shirol: 12 },
  { date: '2026-06-10', gaganbawda: 160, radhanagari: 115, shahuwadi: 80, chandgad: 98, ajara: 65, panhala: 55, bhudargad: 78, karveer: 45, kagal: 35, gadhinglaj: 32, hatkanangle: 12, shirol: 10 },
  { date: '2026-06-11', gaganbawda: 130, radhanagari: 95, shahuwadi: 68, chandgad: 82, ajara: 50, panhala: 42, bhudargad: 65, karveer: 38, kagal: 30, gadhinglaj: 25, hatkanangle: 10, shirol: 8 },
  { date: '2026-06-12', gaganbawda: 98, radhanagari: 75, shahuwadi: 52, chandgad: 60, ajara: 38, panhala: 32, bhudargad: 48, karveer: 28, kagal: 22, gadhinglaj: 18, hatkanangle: 6, shirol: 5 },
  { date: '2026-06-13', gaganbawda: 72, radhanagari: 50, shahuwadi: 38, chandgad: 45, ajara: 25, panhala: 22, bhudargad: 32, karveer: 20, kagal: 15, gadhinglaj: 12, hatkanangle: 4, shirol: 3 },
  { date: '2026-06-14', gaganbawda: 50, radhanagari: 35, shahuwadi: 25, chandgad: 30, ajara: 18, panhala: 15, bhudargad: 22, karveer: 12, kagal: 10, gadhinglaj: 8, hatkanangle: 2, shirol: 2 },
  { date: '2026-06-15', gaganbawda: 35, radhanagari: 22, shahuwadi: 15, chandgad: 20, ajara: 12, panhala: 10, bhudargad: 15, karveer: 8, kagal: 5, gadhinglaj: 4, hatkanangle: 1, shirol: 1 }
];

export const HISTORICAL_RIVER_LEVELS: HistoricalRiverRecord[] = [
  { date: '2026-06-01', panchganga: 24.5, warna: 16.2, dudhganga: 14.1 },
  { date: '2026-06-02', panchganga: 26.8, warna: 18.0, dudhganga: 15.5 },
  { date: '2026-06-03', panchganga: 29.4, warna: 20.3, dudhganga: 17.2 },
  { date: '2026-06-04', panchganga: 32.5, warna: 22.8, dudhganga: 19.0 },
  { date: '2026-06-05', panchganga: 35.1, warna: 25.1, dudhganga: 20.5 },
  { date: '2026-06-06', panchganga: 38.8, warna: 28.6, dudhganga: 22.8 },
  { date: '2026-06-07', panchganga: 42.1, warna: 31.4, dudhganga: 24.9 }, // Panchganga crosses warning (39) and gets near danger (43)
  { date: '2026-06-08', panchganga: 40.5, warna: 29.8, dudhganga: 23.6 },
  { date: '2026-06-09', panchganga: 38.5, warna: 28.2, dudhganga: 22.4 }, // Current levels
  { date: '2026-06-10', panchganga: 36.2, warna: 26.5, dudhganga: 21.0 },
  { date: '2026-06-11', panchganga: 33.8, warna: 24.8, dudhganga: 19.5 },
  { date: '2026-06-12', panchganga: 31.0, warna: 22.4, dudhganga: 18.0 },
  { date: '2026-06-13', panchganga: 28.4, warna: 20.1, dudhganga: 16.5 },
  { date: '2026-06-14', panchganga: 26.1, warna: 18.3, dudhganga: 15.1 },
  { date: '2026-06-15', panchganga: 23.8, warna: 16.7, dudhganga: 13.9 }
];

export const HISTORICAL_ROADS: HistoricalRoadRecord[] = [
  { date: '2026-06-01', closed: 0, restricted: 0, open: 4 },
  { date: '2026-06-02', closed: 0, restricted: 0, open: 4 },
  { date: '2026-06-03', closed: 0, restricted: 1, open: 3 },
  { date: '2026-06-04', closed: 1, restricted: 1, open: 2 },
  { date: '2026-06-05', closed: 1, restricted: 1, open: 2 },
  { date: '2026-06-06', closed: 2, restricted: 1, open: 1 },
  { date: '2026-06-07', closed: 2, restricted: 2, open: 0 },
  { date: '2026-06-08', closed: 1, restricted: 2, open: 1 },
  { date: '2026-06-09', closed: 1, restricted: 1, open: 2 }, // Current
  { date: '2026-06-10', closed: 1, restricted: 1, open: 2 },
  { date: '2026-06-11', closed: 0, restricted: 1, open: 3 },
  { date: '2026-06-12', closed: 0, restricted: 0, open: 4 },
  { date: '2026-06-13', closed: 0, restricted: 0, open: 4 },
  { date: '2026-06-14', closed: 0, restricted: 0, open: 4 },
  { date: '2026-06-15', closed: 0, restricted: 0, open: 4 }
];
