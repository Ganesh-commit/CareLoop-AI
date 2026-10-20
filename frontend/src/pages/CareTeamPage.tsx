import React, { useState, useEffect } from 'react';
import {
  Users,
  CheckCircle,
  Clock,
  Phone,
  Mail,
  ShieldCheck,
  AlertCircle,
  Award,
  Calendar,
} from 'lucide-react';
import { TeamMemberWithWorkload } from '../types';
import { RoleBadge } from '../components/common/Badge';
import { api } from '../services/api';

export const CareTeamPage: React.FC<{ searchTerm: string }> = ({ searchTerm }) => {
  const [members, setMembers] = useState<TeamMemberWithWorkload[]>([]);
  const [unassignedTasksCount, setUnassignedTasksCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTeam = async () => {
    try {
      setIsLoading(true);
      const res: any = await api.get('/team');
      if (res.data?.members) {
        setMembers(res.data.members);
        setUnassignedTasksCount(res.data.unassignedTasksCount || 0);
      }
    } catch (err) {
      console.error('Failed to load team data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const filteredMembers = members.filter((m) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      (m.specialties && m.specialties.some((s) => s.toLowerCase().includes(q)))
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Care Team & Workload</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Monitor caregiver capacity, active task distributions, and non-clinical shift assignments.
        </p>
      </div>

      {/* Workload Highlights Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Team Roster</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{members.length}</span>
            <span className="text-xs text-slate-500">Coordinators & Caregivers</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Available For Tasks</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">
              {members.filter((m) => m.workload?.hasAvailability).length}
            </span>
            <span className="text-xs text-slate-500">Caregivers with open capacity</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unassigned Responsibilities</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-amber-600">{unassignedTasksCount}</span>
            <span className="text-xs text-slate-500">Tasks awaiting caregiver assignment</span>
          </div>
        </div>
      </div>

      {/* Caregiver Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMembers.map((member) => {
          const wl = member.workload;
          const isAvailable = wl?.hasAvailability;

          return (
            <div
              key={member.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=128'}
                      alt={member.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm"
                    />
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{member.name}</h3>
                      <div className="mt-1 flex items-center gap-2">
                        <RoleBadge role={member.role} />
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isAvailable
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {isAvailable ? '✅ Available' : '⏳ Heavy Workload'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact info */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{member.email}</span>
                  </div>
                  {member.phone && (
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{member.phone}</span>
                    </div>
                  )}
                </div>

                {/* Specialties / Core focus */}
                {member.specialties && member.specialties.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {member.specialties.map((s, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200/60"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Workload Stats Meter */}
              <div className="mt-6 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                  <span>Current Shift Workload</span>
                  <span className="capitalize text-slate-900 font-extrabold">{wl?.level || 'Moderate'}</span>
                </div>

                {/* Workload progress bar */}
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      wl?.level === 'overloaded'
                        ? 'bg-rose-500'
                        : wl?.level === 'high'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{
                      width: `${Math.min(100, ((wl?.activeTasksCount || 0) / 5) * 100)}%`,
                    }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-slate-900 text-sm">{wl?.activeTasksCount || 0}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Active Tasks</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-rose-600 text-sm">{wl?.urgentTasksCount || 0}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Urgent Tasks</p>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-bold text-emerald-600 text-sm">{wl?.completedTodayCount || 0}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Done Today</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
