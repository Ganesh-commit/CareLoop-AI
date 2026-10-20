import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  MapPin,
  User,
  Car,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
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
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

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
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Schedule & Agenda</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Appointments, specialist consultations, and caregiver transportation coordination.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingApt(null);
            setIsModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl text-sm font-bold bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/20 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Appointment</span>
        </button>
      </div>

      {/* Conflict Warnings */}
      {conflicts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 sm:p-5 text-rose-900 shadow-sm flex items-start gap-4">
          <div className="p-2 bg-rose-100 rounded-xl text-rose-600 flex-shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="flex-1 text-xs">
            <h4 className="text-sm font-bold text-rose-950">Scheduling Conflicts Detected ({conflicts.length})</h4>
            <p className="mt-1 text-rose-800 leading-relaxed">
              CareLoop detected overlapping appointments for assigned caregivers. Review assignments to prevent double-booking:
            </p>
            <ul className="list-disc list-inside mt-2 space-y-1 font-medium text-rose-900">
              {conflicts.map((c, idx) => (
                <li key={idx}>{c.message}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* View Switcher Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('agenda')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'agenda' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Agenda View
          </button>
          <button
            onClick={() => setViewMode('day')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'day' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Today's View
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'week' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            7-Day View
          </button>
        </div>

        <div className="text-xs font-medium text-slate-500">
          Showing <strong>{filteredAppointments.length}</strong> upcoming appointments
        </div>
      </div>

      {/* Appointment Cards Timeline */}
      <div className="space-y-4">
        {filteredAppointments.map((apt) => {
          const startDate = new Date(apt.startTime);
          const endDate = new Date(apt.endTime);
          const isToday = startDate.toDateString() === new Date().toDateString();

          return (
            <div
              key={apt.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md ${
                isToday ? 'border-brand-300 ring-1 ring-brand-200' : 'border-slate-200/80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex flex-col items-center justify-center flex-shrink-0 font-bold leading-tight">
                    <span className="text-[10px] uppercase font-semibold text-blue-500">
                      {startDate.toLocaleDateString([], { month: 'short' })}
                    </span>
                    <span className="text-base">{startDate.getDate()}</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{apt.title}</h3>
                    {apt.providerName && (
                      <p className="text-xs text-slate-500 font-medium">Provider: {apt.providerName}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingApt(apt);
                      setIsModalOpen(true);
                    }}
                    className="p-1.5 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-100"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCancellingAptId(apt.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                    title="Cancel appointment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>
                    {startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                    {endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{apt.location}</span>
                </div>

                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>Escort: <strong>{apt.assignedCaregiverName || 'Unassigned'}</strong></span>
                </div>
              </div>

              {apt.transportationRequired && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-brand-800 bg-brand-50 px-2.5 py-1 rounded-md border border-brand-200">
                  <Car className="w-3.5 h-3.5 text-brand-600" />
                  <span>Caregiver Vehicle Transport Scheduled</span>
                </div>
              )}

              {apt.notes && (
                <div className="mt-3 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                  <strong>Notes:</strong> {apt.notes}
                </div>
              )}
            </div>
          );
        })}

        {filteredAppointments.length === 0 && (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No appointments scheduled</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No appointments scheduled for this period. Click above to schedule a visit or checkup.
            </p>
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
        title="Cancel Appointment"
        message="Are you sure you want to cancel and remove this appointment from the schedule?"
        confirmLabel="Cancel Appointment"
        variant="danger"
      />
    </div>
  );
};
