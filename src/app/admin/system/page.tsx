import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getSystemStatus, updateSystemStatus } from '@/lib/admin';
import { Settings, Server, Activity, RefreshCw, Cpu, Database, HardDrive, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import type { SystemStatus } from '@/types';

export default function AdminSystemPage() {
  const [services, setServices] = useState<SystemStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const data = await getSystemStatus();
        setServices(data);
      } catch (error) {
        console.error('Failed to fetch system status:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const handleStatusChange = async (service: string, status: 'operational' | 'degraded' | 'down') => {
    try {
      const updated = await updateSystemStatus(service, { status });
      setServices(services.map(s => s.service === service ? updated : s));
    } catch (error) {
      console.error('Failed to update system status:', error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="System Configuration"
        subtitle="Monitor system health, service availability, and hardware status"
        icon={Settings}
        actions={
          <Button className="bg-iaf-cyan text-iaf-navy hover:bg-iaf-cyan-light">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Services
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
             <Card key={i} className="bg-iaf-navy/60 border-iaf-navy-light/30 animate-pulse">
                <CardContent className="h-40" />
             </Card>
          ))
        ) : (
          services.map((service) => (
             <Card key={service.service} className="bg-iaf-navy/60 border-iaf-navy-light/30 hover:border-iaf-cyan/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        service.status === 'operational' ? 'bg-iaf-success/10 text-iaf-success' : 
                        service.status === 'degraded' ? 'bg-iaf-warning/10 text-iaf-warning' : 
                        'bg-iaf-alert/10 text-iaf-alert'
                      }`}>
                         <Server className="w-5 h-5" />
                      </div>
                      <div>
                         <CardTitle className="text-sm font-bold text-iaf-sky">{service.service}</CardTitle>
                         <p className="text-xs text-iaf-sky/50 mt-1 uppercase tracking-tighter">Uptime: {service.uptime}</p>
                      </div>
                   </div>
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`h-7 w-7 p-0 ${service.status === 'operational' ? 'text-iaf-success' : 'text-iaf-sky/30'}`}
                        onClick={() => handleStatusChange(service.service, 'operational')}
                      >
                         <CheckCircle className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`h-7 w-7 p-0 ${service.status === 'degraded' ? 'text-iaf-warning' : 'text-iaf-sky/30'}`}
                         onClick={() => handleStatusChange(service.service, 'degraded')}
                      >
                         <AlertTriangle className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`h-7 w-7 p-0 ${service.status === 'down' ? 'text-iaf-alert' : 'text-iaf-sky/30'}`}
                         onClick={() => handleStatusChange(service.service, 'down')}
                      >
                         <XCircle className="w-4 h-4" />
                      </Button>
                   </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between bg-iaf-navy-dark/40 py-3 px-4 rounded-lg border border-iaf-navy-light/10">
                        <span className="text-xs text-iaf-sky/40 font-mono">SIGNAL STRENGTH</span>
                        <div className="flex gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className={`w-1 h-3 rounded-full ${i < 4 ? 'bg-iaf-cyan' : 'bg-iaf-cyan/20'}`} />
                          ))}
                        </div>
                    </div>
                </CardContent>
             </Card>
          ))
        )}
      </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4">
          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="flex flex-row items-center gap-2">
                <Cpu className="w-5 h-5 text-iaf-gold" />
                <CardTitle className="text-lg text-iaf-sky uppercase tracking-widest font-mono">Hardware Load</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-iaf-sky uppercase font-mono tracking-tighter">
                        <span>CPU Core Optimization</span>
                        <span className="text-iaf-cyan">42.8%</span>
                    </div>
                    <div className="h-1.5 bg-iaf-navy-dark rounded-full overflow-hidden border border-iaf-navy-light/20">
                        <div className="h-full bg-iaf-cyan shadow-[0_0_10px_rgba(6,182,212,0.5)]" style={{ width: '42.8%' }} />
                    </div>
                </div>
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-iaf-sky uppercase font-mono tracking-tighter">
                        <span>RAM Memory Allocation</span>
                        <span className="text-iaf-gold">68.2%</span>
                    </div>
                    <div className="h-1.5 bg-iaf-navy-dark rounded-full overflow-hidden border border-iaf-navy-light/20">
                        <div className="h-full bg-iaf-gold shadow-[0_0_10px_rgba(234,179,8,0.5)]" style={{ width: '68.2%' }} />
                    </div>
                </div>
            </CardContent>
          </Card>

          <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
            <CardHeader className="flex flex-row items-center gap-2">
                <Database className="w-5 h-5 text-iaf-success" />
                <CardTitle className="text-lg text-iaf-sky uppercase tracking-widest font-mono">Infrastructure Hub</CardTitle>
            </CardHeader>
             <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-iaf-navy-light/20 border border-iaf-navy-light/30 flex flex-col items-center justify-center gap-2 text-center">
                        <HardDrive className="w-6 h-6 text-iaf-sky/60" />
                        <p className="text-[10px] text-iaf-sky/40 uppercase tracking-widest">Storage Status</p>
                        <p className="text-sm font-bold text-iaf-sky">8.2 TB / 12 TB</p>
                    </div>
                     <div className="p-4 rounded-lg bg-iaf-navy-light/20 border border-iaf-navy-light/30 flex flex-col items-center justify-center gap-2 text-center">
                        <Activity className="w-6 h-6 text-iaf-success" />
                        <p className="text-[10px] text-iaf-sky/40 uppercase tracking-widest">Network Latency</p>
                        <p className="text-sm font-bold text-iaf-sky">12ms (HQ Link)</p>
                    </div>
                </div>
             </CardContent>
          </Card>
       </div>
    </div>
  );
}
