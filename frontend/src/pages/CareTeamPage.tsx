import React, { useState, useEffect } from 'react';
import {
  Users,
  CheckCircle,
  Clock,
  Phone,
  Mail,
  ShieldCheck,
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
    <div className="space-y-5">
      {/* Top Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight">Care team roster</h2>
        <p className="text-xs text-slate-500">
          Caregiver capacity, active workload distribution, and non-clinical specialties
        </p>
      </div>

      {/* Workload Highlights Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/90 p-4">
          <p className="text-xs font-medium text-slate-500">Total team roster</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums">{members.length}</span>
            <span className="text-xs text-slate-500">Members active</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4">
          <p className="text-xs font-medium text-slate-500">Available capacity</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-royal-700 tabular-nums">
              {members.filter((m) => m.workload?.hasAvailability).length}
            </span>
            <span className="text-xs text-slate-500">Open for new duties</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 p-4">
          <p className="text-xs font-medium text-slate-500">Unassigned duties</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className={`text-2xl font-semibold tabular-nums ${unassignedTasksCount > 0 ? 'text-amber-600' : 'text-slate-900'}`}>
              {unassignedTasksCount}
            </span>
            <span className="text-xs text-slate-500">Awaiting assignment</span>
          </div>
        </div>
      </div>

      {/* Caregiver Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMembers.map((member) => {
          const wl = member.workload;
          const isAvailable = wl?.hasAvailability;

          return (
            <div
              key={member.id}
              className="bg-white rounded-xl border border-slate-200/90 p-4 hover:border-slate-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <img
                      src={member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=128'}
                      alt={member.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                    />
                    <div>
                      <h3 className="text-sm font-medium text-slate-900">{member.name}</h3>
                      <div className="mt-0.5 flex items-center gap-2">
                        <RoleBadge role={member.role} />
                        <span className="text-[11px] text-slate-400 capitalize">{member.status}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                      isAvailable
                        ? 'bg-royal-50 text-royal-800 border-royal-200/80'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {isAvailable ? 'Available' : 'At capacity'}
                  </span>
                </div>

                {/* Workload Stats Bar */}
                {wl && (
                  <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs space-y-2">
                    <div className="flex items-center justify-between text-slate-600 tabular-nums">
                      <span>Active tasks assigned:</span>
                      <strong className="text-slate-900">{wl.activeTasksCount}</strong>
                    </div>

                    <div className="flex items-center justify-between text-slate-600 tabular-nums">
                      <span>Scheduled duty time:</span>
                      <strong className="text-slate-900">{Math.round(((wl.estimatedActiveMinutes || 0) / 60) * 10) / 10} hrs</strong>
                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          (wl.estimatedActiveMinutes || 0) > 360 ? 'bg-amber-500' : 'bg-royal-500'
                        }`}
                        style={{ width: `${Math.min(100, ((wl.estimatedActiveMinutes || 0) / 480) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Specialties */}
                {member.specialties && member.specialties.length > 0 && (
                  <div className="mt-3">
                    <span className="text-[11px] text-slate-400 block mb-1">Focus areas:</span>
                    <div className="flex flex-wrap gap-1">
                      {member.specialties.map((spec, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[11px] bg-slate-100 text-slate-600 border border-slate-200/80"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Contact Footer */}
              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate max-w-[180px]">{member.email}</span>
                </div>
                {member.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{member.phone}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
