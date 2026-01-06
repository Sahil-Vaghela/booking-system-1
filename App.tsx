
import React, { useState, useEffect, useCallback } from 'react';
import { UserRole, Table, BookingStatus, AuthUser } from './types';
import { db } from './services/dbService';
import { TableCard } from './components/TableCard';
import { Login } from './components/Login';
import { getSmartAdvice } from './services/geminiService';
import { LogOut, ShieldCheck, Sparkles, LayoutDashboard, Utensils, Info, User as UserIcon, RefreshCw } from 'lucide-react';

const AUTH_KEY = 'dinereserve_auth_session';

const App: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedAuth = localStorage.getItem(AUTH_KEY);
    return savedAuth ? JSON.parse(savedAuth) : null;
  });

  const [advice, setAdvice] = useState<string>('Initializing floor plan...');
  const [isRefreshingAdvice, setIsRefreshingAdvice] = useState(false);
  const [isLoadingTables, setIsLoadingTables] = useState(true);

  // Sync session
  useEffect(() => {
    if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    else localStorage.removeItem(AUTH_KEY);
  }, [user]);

  // Initial Data Load
  const loadData = useCallback(async () => {
    setIsLoadingTables(true);
    const tbls = await db.getTables();
    setTables(tbls);
    setIsLoadingTables(false);
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user, loadData]);

  const refreshAdvice = useCallback(async () => {
    if (!user || tables.length === 0) return;
    setIsRefreshingAdvice(true);
    const result = await getSmartAdvice(tables, user.role);
    setAdvice(result || "Ready to assist you today.");
    setIsRefreshingAdvice(false);
  }, [tables, user]);

  useEffect(() => {
    if (user && tables.length > 0) refreshAdvice();
  }, [user?.role, refreshAdvice]);

  const updateTable = async (id: number, updates: Partial<Table>) => {
    const newTables = await db.updateTable(id, updates);
    setTables([...newTables]);
  };

  const handleLogout = () => setUser(null);

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const role = user.role;
  const stats = {
    available: tables.filter(t => t.status === BookingStatus.AVAILABLE).length,
    pending: tables.filter(t => t.status === BookingStatus.PENDING_APPROVAL).length,
    booked: tables.filter(t => t.status === BookingStatus.BOOKED).length,
    mine: tables.filter(t => t.bookedByUserId === user.id || t.requestedByUserId === user.id).length,
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans animate-in fade-in duration-700">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-100">
                <Utensils className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-black text-slate-800 tracking-tight">
                DineReserve <span className="text-indigo-600">Pro</span>
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-50 border border-slate-200 rounded-2xl">
                <div className={`p-1.5 rounded-full ${role === 'ADMIN' ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
                  {role === 'ADMIN' ? <ShieldCheck className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-slate-400 uppercase leading-none mb-0.5">Session: {user.role}</span>
                  <span className="text-sm font-bold text-slate-700 leading-none max-w-[120px] truncate">{user.email}</span>
                </div>
              </div>
              
              <button onClick={handleLogout} className="group p-2.5 text-slate-400 hover:text-red-600 transition-colors">
                <LogOut className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-[0.2em]">
              <LayoutDashboard className="w-4 h-4" />
              {role === 'ADMIN' ? 'Control Dashboard' : 'Floor Map'}
            </div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter">
              {role === 'ADMIN' ? 'Live Table Status' : 'Secure a Table'}
            </h1>
            <p className="text-slate-500 font-medium max-w-lg leading-relaxed">
              {role === 'ADMIN' 
                ? 'Manage active MongoDB Atlas data connections and guest requests.' 
                : 'Authenticated as ' + user.email + '. Request your preferred table below.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            {role === 'USER' && stats.mine > 0 && (
              <div className="bg-indigo-600 text-white px-5 py-3 rounded-2xl flex flex-col items-center min-w-[120px] shadow-xl shadow-indigo-200 border border-indigo-500">
                <span className="text-2xl font-black">{stats.mine}</span>
                <span className="text-[10px] font-black uppercase tracking-wider">Your Tables</span>
              </div>
            )}
            <div className="bg-white text-green-600 px-5 py-3 rounded-2xl flex flex-col items-center min-w-[120px] shadow-sm border border-slate-200">
              <span className="text-2xl font-black">{stats.available}</span>
              <span className="text-[10px] font-black uppercase tracking-wider">Available</span>
            </div>
            <div className="bg-white text-amber-600 px-5 py-3 rounded-2xl flex flex-col items-center min-w-[120px] shadow-sm border border-slate-200">
              <span className="text-2xl font-black">{stats.pending}</span>
              <span className="text-[10px] font-black uppercase tracking-wider">Pending</span>
            </div>
          </div>
        </div>

        {/* Smart Advice Banner */}
        <div className="mb-12 bg-slate-900 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 opacity-10">
            <Sparkles className="w-32 h-32 text-white" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
            <div className="bg-indigo-600 p-4 rounded-3xl shadow-xl shadow-indigo-500/20">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <div className="flex-grow text-center md:text-left">
              <h2 className="text-white/60 font-black text-xs uppercase tracking-[0.3em] mb-1">AI Smart Concierge</h2>
              <p className="text-white text-xl font-medium italic leading-relaxed">"{advice}"</p>
            </div>
            <button onClick={refreshAdvice} className="p-4 bg-white/5 hover:bg-white/10 rounded-2xl text-white transition-all">
              <RefreshCw className={`w-6 h-6 ${isRefreshingAdvice ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoadingTables ? (
          <div className="h-64 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Accessing Cloud Database...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-10">
            {tables.map(table => (
              <TableCard
                key={table.id}
                table={table}
                currentUser={user}
                onUpdateStatus={updateTable}
              />
            ))}
          </div>
        )}

        {/* Personalized Legend */}
        <div className="mt-20 bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm">
          <div className="flex items-center gap-3 font-black text-slate-800 mb-8 uppercase tracking-widest text-sm">
            <Info className="w-5 h-5 text-indigo-500" />
            Personalized Viewing Guide
          </div>
          <div className="grid md:grid-cols-4 gap-10">
            <div className="space-y-3">
              <div className="w-10 h-1.5 rounded-full bg-indigo-600"></div>
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">Your Table</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">Tables highlighted in Blue are reserved by you or awaiting your confirmation.</p>
            </div>
            <div className="space-y-3">
              <div className="w-10 h-1.5 rounded-full bg-green-500"></div>
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">Available</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">Open for everyone. Click "Request" to claim a table for your group.</p>
            </div>
            <div className="space-y-3">
              <div className="w-10 h-1.5 rounded-full bg-red-500"></div>
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">Others</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">Red tables are already booked by other guests or active walk-ins.</p>
            </div>
            <div className="space-y-3">
              <div className="w-10 h-1.5 rounded-full bg-amber-500"></div>
              <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">Requests</h4>
              <p className="text-sm text-slate-500 leading-relaxed font-medium">Pending verification by our restaurant manager via Atlas DB.</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-10 text-center">
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">
          &copy; 2024 DineReserve Pro • Virtual MongoDB Atlas Environment • User: {user.email}
        </p>
      </footer>
    </div>
  );
};

export default App;
