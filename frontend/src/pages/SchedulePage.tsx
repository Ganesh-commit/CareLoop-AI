import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  MapPin,
  User,
  Car,
  AlertTriangle,
  ShieldAlert,
  Trash2,
  Edit,
} from 'lucide-react';
import { Appointment, TeamMemberWithWorkload } from '../types';
import { AppointmentModal } from '../components/schedule/AppointmentModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { api } from '../services/api';

export const SchedulePage: React.FC<{ searchTerm: string }> = ({ searchTerm }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberWithWorkload[]>([]);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'agenda' | 'day' | 'week'>('agenda');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [cancellingAptId, setCancellingAptId] = useState<string | null>(null);

  const fetchSchedule = async () => {
    try {
      const [aptsRes, teamRes]: any = await Promise.all([
        api.get('/appointments'),
        api.get('/team'),
      ]);

      if (aptsRes.data) setAppointments(aptsRes.data);
      if (aptsRes.conflicts) setConflicts(aptsRes.conflicts);
      if (teamRes.data?.members) setTeamMembers(teamRes.data.members);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const handleSaveAppointment = async (data: any) => {
    if (editingApt) {
      await api.put(`/appointments/${editingApt.id}`, data);
    } else {
      await api.post('/appointments', data);
    }
    fetchSchedule();
  };

  const handleCancelAppointment = async () => {
    if (!cancellingAptId) return;
    try {
      await api.delete(`/appointments/${cancellingAptId}`);
      setCancellingAptId(null);
      fetchSchedule();
    } catch (err) {
      console.error('Failed to cancel appointment:', err);
    }
  };

  // Filter with search
  const filteredAppointments = appointments.filter((a) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      a.title.toLowerCase().includes(q) ||
      a.location.toLowerCase().includes(q) ||
      (a.providerName && a.providerName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Schedule & agenda</h2>
          <p className="text-xs text-slate-500">
            Appointments, therapy visits, and caregiver escort coordination
          </p>
        </div>

        <button
          onClick={() => {
            setEditingApt(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-royal-600 hover:bg-royal-700 text-white transition-all flex items-center gap-1.5 shadow-sm shadow-royal-600/20"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New appointment</span>
        </button>
      </div>

      {/* Conflict Warnings */}
      {conflicts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 text-xs text-rose-900 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-semibold text-rose-950">Scheduling conflict detected ({conflicts.length})</h4>
            <p className="mt-0.5 text-rose-800 leading-relaxed">
              CareLoop detected overlapping appointments for assigned caregivers:
            </p>
            <ul className="list-disc list-inside mt-1 space-y-0.5 text-rose-900">
              {conflicts.map((c, idx) => (
                <li key={idx}>{c.message}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* View Switcher Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
          <button
            onClick={() => setViewMode('agenda')}
            className={`px-2.5 py-1 rounded text-xs transition-colors ${
              viewMode === 'agenda' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Agenda
          </button>
          <button
            onClick={() => setViewMode('day')}
            className={`px-2.5 py-1 rounded text-xs transition-colors ${
              viewMode === 'day' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`px-2.5 py-1 rounded text-xs transition-colors ${
              viewMode === 'week' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            7-day view
          </button>
        </div>

        <div className="text-xs text-slate-500 tabular-nums">
          Showing {filteredAppointments.length} upcoming appointments
        </div>
      </div>

      {/* Appointment Cards Timeline */}
      <div className="space-y-3">
        {filteredAppointments.map((apt) => {
          const startDate = new Date(apt.startTime);
          const endDate = new Date(apt.endTime);
          const isToday = startDate.toDateString() === new Date().toDateString();

          return (
            <div
              key={apt.id}
              className={`bg-white rounded-xl border p-4 transition-all ${
                isToday ? 'border-royal-300 ring-2 ring-royal-100/80 shadow-sm' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-lg flex flex-col items-center justify-center flex-shrink-0 font-medium leading-tight ${
                    isToday ? 'bg-royal-50 text-royal-700 border border-royal-200/80' : 'bg-slate-100 text-slate-700'
                  }`}>
                    <span className="text-[10px] uppercase text-slate-500">
                      {startDate.toLocaleDateString([], { month: 'short' })}
                    </span>
                    <span className="text-sm font-semibold tabular-nums">{startDate.getDate()}</span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{apt.title}</h3>
                    {apt.providerName && (
                      <p className="text-xs text-slate-500">Provider: {apt.providerName}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingApt(apt);
                      setIsModalOpen(true);
                    }}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setCancellingAptId(apt.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                    title="Cancel appointment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-1.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>
                    {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                    {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{apt.location}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>Escort: <strong className="text-slate-800">{apt.assignedCaregiverName || 'Unassigned'}</strong></span>
                </div>
              </div>

              {apt.transportationRequired && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-royal-800 bg-royal-50 px-2.5 py-0.5 rounded-md border border-royal-200 font-medium">
                  <Car className="w-3 h-3 text-royal-600" />
                  <span>Caregiver vehicle transport required</span>
                </div>
              )}

              {apt.notes && (
                <div className="mt-2.5 text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-200/80">
                  <span className="font-medium text-slate-800">Notes:</span> {apt.notes}
                </div>
              )}
            </div>
          );
        })}

        {filteredAppointments.length === 0 && (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-slate-400 text-xs">
            No appointments scheduled for this period.
          </div>
        )}
      </div>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveAppointment}
        initialAppointment={editingApt}
        teamMembers={teamMembers}
      />

      <ConfirmModal
        isOpen={Boolean(cancellingAptId)}
        onClose={() => setCancellingAptId(null)}
        onConfirm={handleCancelAppointment}
        title="Cancel appointment"
        message="Are you sure you want to cancel and remove this appointment from the schedule?"
        confirmLabel="Cancel appointment"
        variant="danger"
      />
    </div>
  );
};
