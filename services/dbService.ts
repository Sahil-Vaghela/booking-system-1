
import { Table, BookingStatus, AuthUser, UserRole } from '../types';
import { INITIAL_TABLES } from '../constants';

const DB_KEY = 'dinereserve_mock_mongodb_atlas';

interface StorageSchema {
  users: Array<{ id: string; email: string; password: string; role: UserRole }>;
  tables: Table[];
}

class MockDB {
  private getData(): StorageSchema {
    const data = localStorage.getItem(DB_KEY);
    if (!data) {
      const initial: StorageSchema = {
        users: [
          { id: 'admin-1', email: 'admin@res.com', password: 'admin123', role: 'ADMIN' },
          { id: 'user-1', email: 'user1@res.com', password: 'user123', role: 'USER' }
        ],
        tables: INITIAL_TABLES
      };
      localStorage.setItem(DB_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(data);
  }

  private setData(data: StorageSchema) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }

  async signUp(email: string, pass: string): Promise<AuthUser> {
    const data = this.getData();
    if (data.users.find(u => u.email === email)) throw new Error("Email already exists");
    
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      password: pass,
      role: 'USER' as UserRole
    };
    data.users.push(newUser);
    this.setData(data);
    return { id: newUser.id, email: newUser.email, role: newUser.role };
  }

  async signIn(email: string, pass: string): Promise<AuthUser> {
    const data = this.getData();
    const user = data.users.find(u => u.email === email && u.password === pass);
    if (!user) throw new Error("Invalid credentials");
    return { id: user.id, email: user.email, role: user.role };
  }

  async getTables(): Promise<Table[]> {
    return this.getData().tables;
  }

  async updateTable(id: number, updates: Partial<Table>): Promise<Table[]> {
    const data = this.getData();
    data.tables = data.tables.map(t => t.id === id ? { ...t, ...updates } : t);
    this.setData(data);
    return data.tables;
  }

  async getEmailById(id: string): Promise<string> {
    const data = this.getData();
    const user = data.users.find(u => u.id === id);
    return user ? user.email : 'Unknown Guest';
  }
}

export const db = new MockDB();
