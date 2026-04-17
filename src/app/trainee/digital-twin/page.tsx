import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getAircraftSystems } from '@/lib/digitalTwin';
import type { AircraftSystem, Component } from '@/types';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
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
      setIsLoading(false);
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
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <Loader2 className="w-12 h-12 animate-spin text-af-blue mb-4" />
        <p className="text-lg font-bold text-slate-400">Initializing Digital Twin Interface...</p>
      </div>
    );
  }

  if (aircraftSystems.length === 0) {
    return (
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
    );
  }

  if (!selectedSystem) return null;

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Digital Twin Explorer"
        subtitle="Interactive aircraft systems visualization and component analysis"
        icon={Cpu}
      />

      {/* System Health Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Overall Health</p>
                <p className={cn(
                  'text-3xl font-bold',
                  overallHealth >= 80 ? 'text-af-green' :
                  overallHealth >= 60 ? 'text-af-orange' : 'text-red-500'
                )}>
                  {overallHealth}%
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-af-green" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Operational</p>
                <p className="text-3xl font-bold text-af-green">{operationalCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-af-green/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-af-green" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Maintenance</p>
                <p className="text-3xl font-bold text-af-orange">{maintenanceCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-af-orange/10 flex items-center justify-center">
                <Wrench className="w-6 h-6 text-af-orange" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Faulty</p>
                <p className="text-3xl font-bold text-red-500">{faultyCount}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center">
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
          <Card className="bg-white border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-slate-900">Systems</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {systemCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left',
                    selectedCategory === category.id
                      ? 'bg-af-blue/10 text-af-blue'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  )}
                >
                  <category.icon className="w-4 h-4" />
                  <span className="text-sm">{category.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* System List */}
          <Card className="bg-white border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-slate-900">
                {selectedCategory === 'all' ? 'All Systems' : systemCategories.find(c => c.id === selectedCategory)?.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {filteredSystems.map((system) => (
                <button
                  key={system.id}
                  onClick={() => {
                    setSelectedSystem(system);
                    setSelectedComponent(system.components[0]);
                  }}
                  className={cn(
                    'w-full p-3 rounded-lg border transition-all text-left',
                    selectedSystem.id === system.id
                      ? 'bg-af-blue/10 border-af-blue/50'
                      : 'bg-slate-50 border-transparent hover:border-slate-200'
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-slate-900">{system.name}</span>
                    <StatusBadge status={system.status} size="sm" showDot={false} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">{system.components.length} components</span>
                    <span className={cn(
                      'text-xs font-medium',
                      system.health >= 80 ? 'text-af-green' :
                      system.health >= 60 ? 'text-af-orange' : 'text-red-500'
                    )}>
                      {system.health}%
                    </span>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* 3D Viewer Placeholder */}
        <div className="lg:col-span-2">
          <Card className="bg-white border-slate-200 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg text-slate-900 flex items-center gap-2">
                <Eye className="w-5 h-5 text-af-blue" />
                {selectedSystem.name} - 3D Viewer
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode('3d')}
                  className={cn(
                    'border-slate-200',
                    viewMode === '3d' && 'bg-af-blue/10 border-af-blue text-af-blue'
                  )}
                >
                  3D View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode('schematic')}
                  className={cn(
                    'border-slate-200',
                    viewMode === 'schematic' && 'bg-af-blue/10 border-af-blue text-af-blue'
                  )}
                >
                  Schematic
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative aspect-square bg-slate-50 rounded-lg overflow-hidden border border-slate-200">
                {/* Placeholder for 3D viewer */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-af-blue/10 flex items-center justify-center mb-4">
                    <Cpu className="w-16 h-16 text-af-blue/50" />
                  </div>
                  <p className="text-slate-600 text-center">
                    3D Interactive Model<br />
                    <span className="text-sm text-slate-500">{selectedSystem.name}</span>
                  </p>
                  <div className="mt-4 flex items-center gap-4">
                    <Button variant="outline" size="sm" className="border-slate-200 text-slate-900">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Rotate
                    </Button>
                    <Button variant="outline" size="sm" className="border-slate-200 text-slate-900">
                      <Eye className="w-4 h-4 mr-2" />
                      Explode View
                    </Button>
                  </div>
                </div>
                
                {/* Grid overlay */}
                <div className="absolute inset-0 iaf-grid-pattern opacity-30 pointer-events-none" />
                
                {/* Hotspots */}
                {selectedSystem.components.map((comp, index) => (
                  <button
                    key={comp.id}
                    onClick={() => setSelectedComponent(comp)}
                    className={cn(
                      'absolute w-4 h-4 rounded-full border-2 transition-all',
                      selectedComponent?.id === comp.id
                        ? 'bg-af-blue border-af-blue scale-125'
                        : 'bg-iaf-cyan/50 border-iaf-cyan hover:scale-110'
                    )}
                    style={{
                      top: `${20 + (index * 15)}%`,
                      left: `${30 + (index % 2) * 40}%`,
                    }}
                    title={comp.name}
                  >
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-slate-900 whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity">
                      {comp.name}
                    </span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Component Details */}
        <div>
          <Card className="bg-white border-slate-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-slate-900">Component Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedComponent ? (
                <>
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900">{selectedComponent.name}</h4>
                    <p className="text-sm text-slate-500">{selectedComponent.partNumber}</p>
                  </div>

                  <StatusBadge status={selectedComponent.status} />

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-slate-600">Health</span>
                      <span className={cn(
                        'text-sm font-medium',
                        selectedComponent.health >= 80 ? 'text-af-green' :
                        selectedComponent.health >= 60 ? 'text-af-orange' : 'text-red-500'
                      )}>
                        {selectedComponent.health}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          selectedComponent.health >= 80 ? 'bg-af-green' :
                          selectedComponent.health >= 60 ? 'bg-af-orange' : 'bg-red-500'
                        )}
                        style={{ width: `${selectedComponent.health}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Description</p>
                      <p className="text-sm text-slate-700">{selectedComponent.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Last Maintenance</p>
                        <p className="text-sm text-slate-900">{selectedComponent.lastMaintenance}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Next Maintenance</p>
                        <p className="text-sm text-slate-900">{selectedComponent.nextMaintenance}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-xs text-slate-500 mb-2">Specifications</p>
                    <div className="space-y-1">
                      {Object.entries(selectedComponent.specifications).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-sm">
                          <span className="text-slate-600">{key}</span>
                          <span className="text-slate-900">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 space-y-2">
                    <Button variant="outline" className="w-full border-slate-200 text-slate-900">
                      <FileText className="w-4 h-4 mr-2" />
                      View Documentation
                    </Button>
                    <Button variant="outline" className="w-full border-slate-200 text-slate-900">
                      <Wrench className="w-4 h-4 mr-2" />
                      Maintenance History
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Info className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Select a component to view details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
