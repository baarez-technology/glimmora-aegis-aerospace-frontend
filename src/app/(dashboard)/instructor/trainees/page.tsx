'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { traineeOverviews } from '@/data/mockData';
import {
  Users,
  Search,
  Filter,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  Activity,
  Eye,
} from 'lucide-react';

type SortKey = 'name' | 'readinessScore' | 'progress' | 'simulationHours';

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

export default function InstructorTraineesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('readinessScore');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = traineeOverviews
    .filter((t) => {
      const matchesSearch =
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.rank.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortAsc ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const selected = traineeOverviews.find((t) => t.id === selectedId);

  const avgReadiness = Math.round(
    traineeOverviews.reduce((acc, t) => acc + t.readinessScore, 0) / traineeOverviews.length
  );
  const activeCount = traineeOverviews.filter((t) => t.status === 'active').length;
  const atRisk = traineeOverviews.filter((t) => t.readinessScore < 60).length;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Trainee Management"
        subtitle="Monitor and manage individual trainee progress and readiness"
        icon={Users}
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-af-orange/10">
                <Users className="w-5 h-5 text-af-orange" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Total Trainees</p>
                <p className="text-2xl font-bold text-slate-900">{traineeOverviews.length}</p>
                <p className="text-xs text-af-green mt-0.5">{activeCount} active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-af-blue/10">
                <Target className="w-5 h-5 text-af-blue" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Avg. Readiness</p>
                <p className="text-2xl font-bold text-slate-900">{avgReadiness}</p>
                <p className="text-xs text-slate-400 mt-0.5">Squadron score</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100">
                <TrendingDown className="w-5 h-5 text-af-orange" />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">At Risk</p>
                <p className="text-2xl font-bold text-slate-900">{atRisk}</p>
                <p className="text-xs text-af-orange mt-0.5">Below 60 readiness</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Table */}
        <div className="flex-1 space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name or rank..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-af-orange/30"
              />
            </div>
            <div className="flex gap-2">
              {(['all', 'active', 'inactive'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    'px-3 py-2 rounded-lg text-xs font-medium border capitalize transition-colors',
                    statusFilter === s
                      ? 'bg-af-orange/10 border-af-orange/50 text-af-orange'
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <Card className="bg-white border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Trainee
                    </th>
                    {(
                      [
                        { key: 'readinessScore', label: 'Readiness' },
                        { key: 'progress', label: 'Progress' },
                        { key: 'simulationHours', label: 'Sim Hours' },
                      ] as { key: SortKey; label: string }[]
                    ).map(({ key, label }) => (
                      <th
                        key={key}
                        className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-af-orange transition-colors"
                        onClick={() => handleSort(key)}
                      >
                        <span className="flex items-center gap-1">
                          {label}
                          <ChevronDown
                            className={cn(
                              'w-3 h-3 transition-transform',
                              sortKey === key && sortAsc ? 'rotate-180' : '',
                              sortKey === key ? 'text-af-orange' : 'text-slate-300'
                            )}
                          />
                        </span>
                      </th>
                    ))}
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((trainee) => (
                    <tr
                      key={trainee.id}
                      className={cn(
                        'hover:bg-af-orange/5 transition-colors cursor-pointer',
                        selectedId === trainee.id ? 'bg-af-orange/5' : ''
                      )}
                      onClick={() => setSelectedId(selectedId === trainee.id ? null : trainee.id)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={trainee.avatar}
                            alt={trainee.name}
                            className="w-9 h-9 rounded-full bg-slate-100"
                          />
                          <div>
                            <p className="text-sm font-medium text-slate-900">{trainee.name}</p>
                            <p className="text-xs text-slate-400">{trainee.rank}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'text-sm font-bold',
                            trainee.readinessScore >= 80
                              ? 'text-af-green'
                              : trainee.readinessScore >= 60
                              ? 'text-af-yellow'
                              : 'text-af-orange'
                          )}
                        >
                          {trainee.readinessScore}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-24">
                          <ProgressBar value={trainee.progress} size="sm" showLabel={false} />
                          <p className="text-xs text-slate-500 mt-1">{trainee.progress}%</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Activity className="w-3 h-3 text-slate-400" />
                          <span className="text-sm text-slate-700">{trainee.simulationHours}h</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={trainee.status} size="sm" showDot />
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-slate-400 hover:text-af-orange"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(selectedId === trainee.id ? null : trainee.id);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400 text-sm">
                        No trainees match your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="w-full lg:w-72 space-y-4">
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-col items-center text-center gap-2">
                  <img
                    src={selected.avatar}
                    alt={selected.name}
                    className="w-16 h-16 rounded-full bg-slate-100"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900">{selected.name}</h3>
                    <p className="text-xs text-slate-400">{selected.rank}</p>
                  </div>
                  <StatusBadge status={selected.status} size="sm" showDot />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <p className="text-xs text-slate-400">Readiness</p>
                    <p
                      className={cn(
                        'text-lg font-bold',
                        selected.readinessScore >= 80
                          ? 'text-af-green'
                          : selected.readinessScore >= 60
                          ? 'text-af-yellow'
                          : 'text-af-orange'
                      )}
                    >
                      {selected.readinessScore}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <p className="text-xs text-slate-400">Sim Hours</p>
                    <p className="text-lg font-bold text-slate-900">{selected.simulationHours}h</p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-xs text-slate-500">Course Progress</p>
                    <p className="text-xs font-medium text-slate-700">{selected.progress}%</p>
                  </div>
                  <ProgressBar value={selected.progress} size="sm" showLabel={false} />
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock className="w-3 h-3" />
                  Last active:{' '}
                  {new Date(selected.lastActive).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </div>

                {selected.readinessScore < 60 && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-100">
                    <div className="flex items-center gap-2">
                      <TrendingDown className="w-4 h-4 text-af-orange" />
                      <p className="text-xs font-semibold text-af-orange">Intervention Needed</p>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Readiness below threshold. Consider additional session assignment.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
