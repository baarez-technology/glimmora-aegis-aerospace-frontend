'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getAircraftSystems } from '@/lib/digitalTwin';
import type { AircraftSystem, Component } from '@/types';
import { cn } from '@/lib/utils';
import { PageTransition } from '@/components/ui/PageTransition';
import { DashboardSkeleton } from '@/components/ui/DashboardSkeleton';
import { CountUp } from '@/components/ui/CountUp';
import {
  Cpu,
  Settings,
  AlertTriangle,
  CheckCircle,
  Info,
  Wrench,
  FileText,
  RotateCcw,
  Eye,
} from 'lucide-react';

const systemCategories = [
  { id: 'all', label: 'All Systems', icon: Cpu },
  { id: 'engine', label: 'Engine', icon: Settings },
  { id: 'hydraulics', label: 'Hydraulics', icon: Settings },
  { id: 'electrical', label: 'Electrical', icon: Settings },
  { id: 'avionics', label: 'Avionics', icon: Cpu },
  { id: 'landing-gear', label: 'Landing Gear', icon: Settings },
  { id: 'fuel-system', label: 'Fuel System', icon: Settings },
  { id: 'weapons-integration', label: 'Weapons', icon: Settings },
];

export default function DigitalTwinPage() {
  const [aircraftSystems, setAircraftSystems] = useState<AircraftSystem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSystem, setSelectedSystem] = useState<AircraftSystem | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'schematic'>('3d');

  useEffect(() => {
    getAircraftSystems().then(data => {
      setAircraftSystems(Array.isArray(data) ? data : []);
      if (data && data.length > 0) {
        setSelectedSystem(data[0]);
        if (data[0].components && data[0].components.length > 0) {
          setSelectedComponent(data[0].components[0]);
        }
      }
      // Smooth skeleton transition
      setTimeout(() => setIsLoading(false), 800);
    }).catch(err => {
      console.error(err);
      setIsLoading(false);
    });
  }, []);

  const filteredSystems = selectedCategory === 'all'
    ? aircraftSystems
    : aircraftSystems.filter(s => s.category === selectedCategory);

  // Keep selectedSystem in sync when category filter changes
  useEffect(() => {
    if (filteredSystems.length > 0 && !filteredSystems.find(s => s.id === selectedSystem?.id)) {
      setSelectedSystem(filteredSystems[0]);
      setSelectedComponent(filteredSystems[0].components[0] ?? null);
    }
  }, [filteredSystems]);

  const overallHealth = aircraftSystems.length > 0
    ? Math.round(aircraftSystems.reduce((acc, sys) => acc + sys.health, 0) / aircraftSystems.length)
    : 0;

  const operationalCount = aircraftSystems.filter(s => s.status === 'operational').length;
  const maintenanceCount = aircraftSystems.filter(s => s.status === 'maintenance').length;
  const faultyCount = aircraftSystems.filter(s => s.status === 'faulty').length;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (aircraftSystems.length === 0) {
    return (
      <PageTransition>
        <div className="p-6 space-y-6">
          <PageHeader
            title="Digital Twin Explorer"
            subtitle="Interactive aircraft systems visualization and component analysis"
            icon={Cpu}
          />
          <div className="flex flex-col items-center justify-center min-h-[40vh] bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <Cpu className="w-16 h-16 text-slate-200 mb-4" />
            <h3 className="text-xl font-bold text-slate-900">No Systems Available</h3>
            <p className="text-slate-500 max-w-sm text-center">There are currently no aircraft systems registered in the digital twin library.</p>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (!selectedSystem) return null;

  return (
    <PageTransition>
      <div className="p-6 space-y-6">
        <PageHeader
          title="Digital Twin Explorer"
          subtitle="Interactive aircraft systems visualization and component analysis"
          icon={Cpu}
        />

        {/* System Health Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Overall Health</p>
                  <p className={cn(
                    'text-3xl font-black',
                    overallHealth >= 80 ? 'text-af-green' :
                    overallHealth >= 60 ? 'text-af-orange' : 'text-red-500'
                  )}>
                    <CountUp value={overallHealth} suffix="%" />
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-af-green" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Operational</p>
                  <p className="text-3xl font-black text-af-green"><CountUp value={operationalCount} /></p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-af-green/5 border border-af-green/20 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-af-green" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Maintenance</p>
                  <p className="text-3xl font-black text-af-orange"><CountUp value={maintenanceCount} /></p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-af-orange/5 border border-af-orange/20 flex items-center justify-center">
                  <Wrench className="w-6 h-6 text-af-orange" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Faulty</p>
                  <p className="text-3xl font-black text-red-500"><CountUp value={faultyCount} /></p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* System Navigation */}
          <div className="space-y-4">
            <Card className="bg-white border-slate-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-slate-900 font-bold uppercase tracking-widest text-af-navy">System Filter</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {systemCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-left group',
                      selectedCategory === category.id
                        ? 'bg-af-blue text-white shadow-md'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-af-blue'
                    )}
                  >
                    <category.icon className={cn("w-4 h-4 transition-colors", selectedCategory === category.id ? "text-white" : "text-slate-400 group-hover:text-af-blue")} />
                    <span className="text-sm font-bold uppercase tracking-tighter">{category.label}</span>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* System List */}
            <Card className="bg-white border-slate-200 shadow-sm overflow-hidden">
              <CardHeader className="pb-2 border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-sm font-bold text-af-navy uppercase tracking-widest">
                  {selectedCategory === 'all' ? 'All Systems' : systemCategories.find(c => c.id === selectedCategory)?.label}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                <div className="p-2 space-y-2">
                  {filteredSystems.map((system) => (
                    <button
                      key={system.id}
                      onClick={() => {
                        setSelectedSystem(system);
                        setSelectedComponent(system.components[0]);
                      }}
                      className={cn(
                        'w-full p-3 rounded-xl border transition-all text-left group',
                        selectedSystem.id === system.id
                          ? 'bg-af-blue/5 border-af-blue/40 shadow-[inset_0_0_10px_rgba(0,48,143,0.05)]'
                          : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                      )}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-black text-slate-900 group-hover:text-af-blue transition-colors uppercase tracking-tight">{system.name}</span>
                        <StatusBadge status={system.status} size="sm" showDot={false} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{system.components.length} components</span>
                        <span className={cn(
                          'text-xs font-black font-mono',
                          system.health >= 80 ? 'text-af-green' :
                          system.health >= 60 ? 'text-af-orange' : 'text-red-500'
                        )}>
                          {system.health}%
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 3D Viewer Placeholder */}
          <div className="lg:col-span-2">
            <Card className="bg-white border-slate-200 h-full shadow-sm overflow-hidden flex flex-col">
              <div className="h-1.5 bg-gradient-to-r from-af-blue via-iaf-cyan to-af-blue" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 bg-slate-50/50 border-b border-slate-100">
                <CardTitle className="text-lg text-slate-900 flex items-center gap-2 font-black uppercase tracking-tight">
                  <Eye className="w-5 h-5 text-af-blue" />
                  {selectedSystem.name} <span className="text-slate-400 font-light font-mono text-sm ml-2">Digital-V1.0</span>
                </CardTitle>
                <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-inner">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewMode('3d')}
                    className={cn(
                      'h-7 text-[10px] font-black uppercase tracking-widest px-3',
                      viewMode === '3d' ? 'bg-af-blue text-white shadow-sm' : 'text-slate-500'
                    )}
                  >
                    3D View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewMode('schematic')}
                    className={cn(
                      'h-7 text-[10px] font-black uppercase tracking-widest px-3',
                      viewMode === 'schematic' ? 'bg-af-blue text-white shadow-sm' : 'text-slate-500'
                    )}
                  >
                    Schematic
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 relative min-h-[400px] p-0">
                <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center p-6">
                  {/* Grid overlay */}
                  <div className="absolute inset-0 iaf-grid-pattern opacity-10 pointer-events-none" />

                  <div className="relative">
                    <div className="w-48 h-48 rounded-full bg-af-blue/5 border border-af-blue/10 flex items-center justify-center mb-6 relative animate-pulse">
                      <Cpu className="w-24 h-24 text-af-blue/20" />
                      {/* Scanning line effect */}
                      <div className="absolute inset-x-0 h-0.5 bg-af-blue/30 top-1/2 -translate-y-1/2 animate-scan" />
                    </div>
                  </div>

                  <p className="text-slate-600 text-center font-bold uppercase tracking-widest text-sm">
                    Interactive {viewMode === '3d' ? '3D Spatial' : 'Functional Schematic'} Model<br />
                    <span className="text-af-blue font-mono font-medium lowercase tracking-normal opacity-70">linked to {selectedSystem.name}</span>
                  </p>

                  <div className="mt-8 flex items-center gap-4">
                    <Button variant="outline" size="sm" className="bg-white border-slate-200 text-slate-900 font-bold uppercase tracking-widest text-[10px] h-9 px-4 hover:border-af-blue/50">
                      <RotateCcw className="w-3.5 h-3.5 mr-2 text-af-orange" />
                      Reset Orientation
                    </Button>
                    <Button variant="outline" size="sm" className="bg-white border-slate-200 text-slate-900 font-bold uppercase tracking-widest text-[10px] h-9 px-4 hover:border-af-blue/50">
                      <Eye className="w-3.5 h-3.5 mr-2 text-af-blue" />
                      Exploded View
                    </Button>
                  </div>

                  {/* Telemetry HUD Elements */}
                  <div className="absolute bottom-4 left-4 p-3 rounded-lg bg-white/80 border border-slate-200 backdrop-blur-sm text-[10px] font-mono space-y-1 shadow-sm">
                    <p className="text-af-blue font-bold">LATENCY: 12ms</p>
                    <p className="text-slate-500">PKT_LOSS: 0.00%</p>
                    <p className="text-slate-500">SYNC: 100.0%</p>
                  </div>

                  <div className="absolute bottom-4 right-4 p-3 rounded-lg bg-white/80 border border-slate-200 backdrop-blur-sm text-[10px] font-mono space-y-1 text-right shadow-sm">
                    <p className="text-af-orange font-bold">MODE: {viewMode.toUpperCase()}</p>
                    <p className="text-slate-500">ZOOM: 1.2X</p>
                    <p className="text-slate-500">ROT: 45.0°</p>
                  </div>
                </div>

                {/* Component Hotspots */}
                {selectedSystem.components.map((comp, index) => (
                  <button
                    key={comp.id}
                    onClick={() => setSelectedComponent(comp)}
                    className={cn(
                      'absolute w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center shadow-lg',
                      selectedComponent?.id === comp.id
                        ? 'bg-af-blue border-white scale-125 z-20'
                        : 'bg-white border-af-blue/50 hover:bg-af-blue/10 hover:scale-110 z-10'
                    )}
                    style={{
                      top: `${25 + (index * 12)}%`,
                      left: `${35 + (index % 2) * 30}%`,
                    }}
                  >
                    <div className={cn("w-1.5 h-1.5 rounded-full", selectedComponent?.id === comp.id ? "bg-white" : "bg-af-blue")} />
                    {selectedComponent?.id === comp.id && (
                       <div className="absolute -top-8 bg-slate-900 text-white text-[9px] px-2 py-1 rounded font-bold uppercase tracking-widest whitespace-nowrap">
                         {comp.name}
                       </div>
                    )}
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Component Details */}
          <div className="space-y-4">
            <Card className="bg-white border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
              <CardHeader className="pb-2 border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-sm font-bold text-af-navy uppercase tracking-widest">Component Analysis</CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-6 flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                {selectedComponent ? (
                  <>
                    <div>
                      <h4 className="text-xl font-black text-slate-900 tracking-tight leading-tight">{selectedComponent.name}</h4>
                      <p className="text-[10px] font-mono text-slate-500 mt-1 uppercase tracking-widest">SERIAL: {selectedComponent.partNumber}</p>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 shadow-inner">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</span>
                      <StatusBadge status={selectedComponent.status} />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Integrity Index</span>
                        <span className={cn(
                          'text-sm font-black font-mono',
                          selectedComponent.health >= 80 ? 'text-af-green' :
                          selectedComponent.health >= 60 ? 'text-af-orange' : 'text-red-500'
                        )}>
                          {selectedComponent.health}%
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-1000 ease-out shadow-sm',
                            selectedComponent.health >= 80 ? 'bg-af-green' :
                            selectedComponent.health >= 60 ? 'bg-af-orange' : 'bg-red-500'
                          )}
                          style={{ width: `${selectedComponent.health}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5">
                          <Info className="w-3 h-3" />
                          Functional Intelligence
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium italic">{selectedComponent.description}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Last Inspection</p>
                          <p className="text-[11px] font-bold text-slate-900">{selectedComponent.lastMaintenance}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50/50 border border-slate-100">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Next Service</p>
                          <p className="text-[11px] font-bold text-af-orange">{selectedComponent.nextMaintenance}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-3">Technical Specifications</p>
                      <div className="space-y-2">
                        {Object.entries(selectedComponent.specifications).map(([key, value]) => (
                          <div key={key} className="flex justify-between text-[11px] p-2 bg-slate-50 rounded-lg border border-slate-100/50">
                            <span className="text-slate-500 font-medium uppercase tracking-tighter">{key}</span>
                            <span className="text-slate-900 font-bold font-mono">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col gap-2">
                      <Button variant="outline" className="w-full border-slate-200 text-slate-700 font-bold uppercase tracking-widest text-[10px] hover:bg-af-blue/5 hover:text-af-blue hover:border-af-blue/30 transition-all">
                        <FileText className="w-3.5 h-3.5 mr-2" />
                        Access Manuals
                      </Button>
                      <Button variant="outline" className="w-full border-slate-200 text-slate-700 font-bold uppercase tracking-widest text-[10px] hover:bg-af-orange/5 hover:text-af-orange hover:border-af-orange/30 transition-all">
                        <Wrench className="w-3.5 h-3.5 mr-2" />
                        Service Logs
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-20">
                    <Info className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Select a component to view intelligence</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
