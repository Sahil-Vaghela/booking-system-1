
import React, { useState, useEffect } from 'react';
import { Table, BookingStatus, AuthUser } from '../types';
import { db } from '../services/dbService';
import { Users, CheckCircle, XCircle, Clock, HandHelping, Check, X, Star, UserCheck } from 'lucide-react';

interface TableCardProps {
  table: Table;
  currentUser: AuthUser;
  onUpdateStatus: (id: number, updates: Partial<Table>) => void;
}

export const TableCard: React.FC<TableCardProps> = ({ table, currentUser, onUpdateStatus }) => {
  const [requesterEmail, setRequesterEmail] = useState<string>('');

  const isAdmin = currentUser.role === 'ADMIN';
  const isMine = table.bookedByUserId === currentUser.id || table.requestedByUserId === currentUser.id;
  
  const isBooked = table.status === BookingStatus.BOOKED;
  const isPending = table.status === BookingStatus.PENDING_APPROVAL;
  const isAvailable = table.status === BookingStatus.AVAILABLE;

  useEffect(() => {
    if (isAdmin && (table.requestedByUserId || table.bookedByUserId)) {
      db.getEmailById(table.requestedByUserId || table.bookedByUserId || '').then(setRequesterEmail);
    }
  }, [table, isAdmin]);

  const getStatusStyles = () => {
    if (isBooked) {
      return isMine ? 'bg-indigo-50 border-indigo-500 text-indigo-900 shadow-indigo-100' : 'bg-red-50 border-red-500 text-red-900';
    }
    if (isPending) return 'bg-amber-50 border-amber-500 text-amber-900';
    return 'bg-green-50 border-green-500 text-green-900';
  };

  const getIconStyles = () => {
    if (isBooked) return isMine ? 'bg-indigo-100 text-indigo-600' : 'bg-red-100 text-red-600';
    if (isPending) return 'bg-amber-100 text-amber-600';
    return 'bg-green-100 text-green-600';
  };

  return (
    <div className={`relative flex flex-col items-center justify-center p-6 rounded-[2rem] border-2 transition-all duration-500 transform hover:scale-[1.03] shadow-lg ${getStatusStyles()} ${isMine && isBooked ? 'ring-4 ring-indigo-500/10 animate-pulse-gentle' : ''}`}>
      
      {/* Personalized Badges */}
      <div className="absolute top-4 right-4">
        {isBooked && (isMine ? <Star className="w-6 h-6 text-indigo-600 fill-indigo-600" /> : <XCircle className="w-6 h-6 text-red-600" />)}
        {isPending && <Clock className="w-6 h-6 text-amber-600 animate-spin-slow" />}
        {isAvailable && <CheckCircle className="w-6 h-6 text-green-600" />}
      </div>

      {isMine && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-black uppercase px-4 py-1.5 rounded-full shadow-lg z-10">
          Your Reservation
        </div>
      )}

      {isAdmin && isPending && requesterEmail && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-[9px] font-black uppercase px-3 py-1.5 rounded-full shadow-md z-10 animate-bounce max-w-[140px] truncate">
          Req: {requesterEmail}
        </div>
      )}

      <div className={`mb-4 p-5 rounded-[1.5rem] transition-colors duration-500 ${getIconStyles()}`}>
        {isMine && isBooked ? <UserCheck className="w-10 h-10" /> : <Users className="w-10 h-10" />}
      </div>

      <h3 className="text-xl font-black mb-1">{table.name}</h3>
      <p className="text-xs font-bold opacity-60 mb-6 uppercase tracking-widest">Capacity: {table.capacity} Persons</p>

      {isAdmin ? (
        <div className="flex flex-col gap-2 w-full mt-auto">
          {isPending ? (
            <div className="flex gap-2 w-full">
              <button
                onClick={() => onUpdateStatus(table.id, { status: BookingStatus.BOOKED, bookedByUserId: table.requestedByUserId, requestedByUserId: undefined })}
                className="flex-1 flex items-center justify-center gap-1 py-2.5 px-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-md active:scale-95"
              >
                <Check className="w-4 h-4" /> Accept
              </button>
              <button
                onClick={() => onUpdateStatus(table.id, { status: BookingStatus.AVAILABLE, requestedByUserId: undefined })}
                className="flex-1 flex items-center justify-center gap-1 py-2.5 px-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-md active:scale-95"
              >
                <X className="w-4 h-4" /> Decline
              </button>
            </div>
          ) : (
            <div className="flex gap-2 w-full">
              <button
                onClick={() => onUpdateStatus(table.id, { status: BookingStatus.BOOKED, bookedByUserId: currentUser.id })}
                disabled={isBooked}
                className={`flex-1 py-2.5 rounded-xl font-bold transition-all shadow-md ${
                  isBooked 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
                }`}
              >
                Book
              </button>
              <button
                onClick={() => onUpdateStatus(table.id, { status: BookingStatus.AVAILABLE, bookedByUserId: undefined, requestedByUserId: undefined })}
                disabled={!isBooked}
                className={`flex-1 py-2.5 rounded-xl font-bold transition-all shadow-md ${
                  !isBooked 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-green-600 text-white hover:bg-green-700 active:scale-95'
                }`}
              >
                Clear
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => isAvailable && onUpdateStatus(table.id, { status: BookingStatus.PENDING_APPROVAL, requestedByUserId: currentUser.id })}
          disabled={!isAvailable && !isMine}
          className={`w-full py-4 px-6 rounded-2xl font-black text-sm uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 ${
            isBooked 
              ? isMine 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:translate-y-1' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed' 
              : isPending 
                ? 'bg-amber-100 text-amber-600 border border-amber-300 cursor-wait'
                : 'bg-green-600 text-white hover:bg-green-700 active:translate-y-1'
          }`}
        >
          {isBooked ? (isMine ? 'Cancel My Table' : 'Occupied') : isPending ? (
            <>
              <Clock className="w-4 h-4 animate-spin-slow" />
              {isMine ? 'Awaiting Approval' : 'Under Review'}
            </>
          ) : 'Request Reservation'}
        </button>
      )}

      <style>{`
        @keyframes pulse-gentle {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.015); }
        }
        .animate-pulse-gentle {
          animation: pulse-gentle 4s infinite ease-in-out;
        }
        .animate-spin-slow {
          animation: spin 4s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
