import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, MapPin, User, Car, AlertCircle } from 'lucide-react';
import { Appointment, TeamMemberWithWorkload } from '../../types';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialAppointment?: Appointment | null;
  teamMembers: TeamMemberWithWorkload[];
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialAppointment,
  teamMembers,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [providerName, setProviderName] = useState('');
  const [providerPhone, setProviderPhone] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [assignedCaregiverId, setAssignedCaregiverId] = useState('');
  const [transportationRequired, setTransportationRequired] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialAppointment) {
      setTitle(initialAppointment.title);
      setDescription(initialAppointment.description || '');
      setLocation(initialAppointment.location);
      setProviderName(initialAppointment.providerName || '');
      setProviderPhone(initialAppointment.providerPhone || '');
      const s = new Date(initialAppointment.startTime);
      const e = new Date(initialAppointment.endTime);
      setStartDate(s.toISOString().split('T')[0]);
      setStartTime(s.toTimeString().substring(0, 5));
      setEndDate(e.toISOString().split('T')[0]);
      setEndTime(e.toTimeString().substring(0, 5));
      setAssignedCaregiverId(initialAppointment.assignedCaregiverId || '');
      setTransportationRequired(initialAppointment.transportationRequired);
      setNotes(initialAppointment.notes || '');
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);

      const endHour = new Date(tomorrow);
      endHour.setHours(11, 15, 0, 0);

      setTitle('');
      setDescription('');
      setLocation('Metro Health Pavilion');
      setProviderName('');
      setProviderPhone('');
      setStartDate(tomorrow.toISOString().split('T')[0]);
      setStartTime('10:00');
      setEndDate(tomorrow.toISOString().split('T')[0]);
      setEndTime('11:15');
      setAssignedCaregiverId('');
      setTransportationRequired(true);
      setNotes('');
    }
    setError('');
  }, [initialAppointment, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      setError('Title and location are required.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const combinedStart = new Date(`${startDate}T${startTime}:00`);
      const combinedEnd = new Date(`${endDate}T${endTime}:00`);

      if (combinedEnd <= combinedStart) {
        setError('Appointment end time must be after start time.');
        setIsSubmitting(false);
        return;
      }

      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        providerName: providerName.trim() || undefined,
        providerPhone: providerPhone.trim() || undefined,
        startTime: combinedStart.toISOString(),
        endTime: combinedEnd.toISOString(),
        assignedCaregiverId: assignedCaregiverId || null,
        transportationRequired,
        notes: notes.trim() || undefined,
      });

      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to schedule appointment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {initialAppointment ? 'Edit Appointment' : 'Schedule New Appointment'}
            </h2>
            <p className="text-xs text-slate-500">Medical or logistical visit coordination</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Appointment title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Miller - Geriatric wellness check"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-500 text-slate-900 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Clinic name, suite or address"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-500 text-slate-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Healthcare provider
              </label>
              <input
                type="text"
                placeholder="Dr. Arthur Miller, MD"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-500 text-slate-900 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setEndDate(e.target.value);
                }}
                className="w-full px-2.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 tabular-nums transition-colors"
              />
            </div>

            <div className="col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Start time
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-2.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 tabular-nums transition-colors"
              />
            </div>

            <div className="col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                End time
              </label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-2.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 tabular-nums transition-colors"
              />
            </div>

            <div className="col-span-1">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Phone
              </label>
              <input
                type="text"
                placeholder="(555) 123-4567"
                value={providerPhone}
                onChange={(e) => setProviderPhone(e.target.value)}
                className="w-full px-2.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 tabular-nums transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Assigned escort caregiver
              </label>
              <select
                value={assignedCaregiverId}
                onChange={(e) => setAssignedCaregiverId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-500 text-slate-900 transition-colors"
              >
                <option value="">(Unassigned)</option>
                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={transportationRequired}
                  onChange={(e) => setTransportationRequired(e.target.checked)}
                  className="w-4 h-4 text-royal-600 rounded border-slate-300 focus:ring-royal-500"
                />
                <span className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-slate-500" />
                  Vehicle transportation required
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Preparation & logistics notes
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Bring vitals logbook, walker, arrive 15 minutes early..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-royal-500/20 focus:border-royal-500 text-slate-900 transition-colors"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-royal-600 hover:bg-royal-700 shadow-sm shadow-royal-600/20 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Scheduling...' : initialAppointment ? 'Save changes' : 'Schedule appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
