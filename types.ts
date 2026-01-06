
export enum BookingStatus {
  AVAILABLE = 'AVAILABLE',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  BOOKED = 'BOOKED'
}

export interface Table {
  id: number;
  name: string;
  capacity: number;
  status: BookingStatus;
  requestedByUserId?: string;
  bookedByUserId?: string;
}

export type UserRole = 'USER' | 'ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AppState {
  tables: Table[];
  currentUser: AuthUser | null;
}
