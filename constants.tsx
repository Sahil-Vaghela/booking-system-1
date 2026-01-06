
import { Table, BookingStatus } from './types';

export const INITIAL_TABLES: Table[] = [
  { id: 1, name: "Table 01", capacity: 2, status: BookingStatus.AVAILABLE },
  { id: 2, name: "Table 02", capacity: 4, status: BookingStatus.AVAILABLE },
  { id: 3, name: "Table 03", capacity: 4, status: BookingStatus.AVAILABLE },
  { id: 4, name: "Table 04", capacity: 6, status: BookingStatus.AVAILABLE },
  { id: 5, name: "Table 05", capacity: 2, status: BookingStatus.AVAILABLE },
];

export const STORAGE_KEY = 'dinereserve_state_v1';
