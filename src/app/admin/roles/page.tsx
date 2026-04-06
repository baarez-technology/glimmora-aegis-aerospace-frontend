import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getRoles, createRole, updateRole, deleteRole } from '@/lib/admin';
import { 
  Shield, 
  Users, 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  AlertTriangle, 
  Loader2,
  X,
  Lock,
  ChevronRight
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter, 
  DialogDescription 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import type { Role, Permission } from '@/types';

// Mock available permissions based on system modules
const ALL_AVAILABLE_PERMISSIONS: Permission[] = [
  { id: 'p1', name: 'view_courses', description: 'View training courses', module: 'Training' },
  { id: 'p2', name: 'take_modules', description: 'Access training modules', module: 'Training' },
  { id: 'p3', name: 'view_progress', description: 'View own progress', module: 'Analytics' },
  { id: 'p4', name: 'run_simulations', description: 'Run simulations', module: 'Simulation' },
  { id: 'p5', name: 'manage_trainees', description: 'Manage trainee progress', module: 'Training' },
  { id: 'p6', name: 'create_content', description: 'Create training content', module: 'Content' },
  { id: 'p7', name: 'view_analytics', description: 'View training analytics', module: 'Analytics' },
  { id: 'p8', name: 'manage_sessions', description: 'Schedule training sessions', module: 'Training' },
  { id: 'p9', name: 'manage_users', description: 'Manage system users', module: 'Admin' },
  { id: 'p10', name: 'manage_roles', description: 'Configure roles', module: 'Admin' },
  { id: 'p11', name: 'view_audit_logs', description: 'View audit logs', module: 'Security' },
  { id: 'p12', name: 'system_config', description: 'Configure system settings', module: 'System' },
];

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    selectedPermissionIds: [] as string[]
  });

  const fetchRoles = async () => {
    setIsLoading(true);
    try {
      const data = await getRoles();
      setRoles(data);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      toast.error('Failed to link with Authorization Database.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleOpenModal = (role: Role | null = null) => {
    setSelectedRole(role);
    if (role) {
      setFormData({
        name: role.name,
        selectedPermissionIds: role.permissions.map(p => p.id)
      });
    } else {
      setFormData({
        name: '',
        selectedPermissionIds: []
      });
    }
    setIsModalOpen(true);
  };

  const handleTogglePermission = (permId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedPermissionIds: prev.selectedPermissionIds.includes(permId)
        ? prev.selectedPermissionIds.filter(id => id !== permId)
        : [...prev.selectedPermissionIds, permId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Role Identification Name is required.');
      return;
    }

    setIsSubmitting(true);
    const permissions = ALL_AVAILABLE_PERMISSIONS.filter(p => formData.selectedPermissionIds.includes(p.id));
    
    try {
      if (selectedRole) {
        await updateRole(selectedRole.id, { name: formData.name, permissions });
        toast.success('Access Authorization Revised.');
      } else {
        await createRole({ name: formData.name, permissions });
        toast.success('New Authorization Role Deployed.');
      }
      setIsModalOpen(false);
      fetchRoles();
    } catch (error: any) {
      toast.error(error.message || 'Operation synchronization failure.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedRole) return;
    setIsSubmitting(true);
    try {
      await deleteRole(selectedRole.id);
      toast.success('Authorization Role Nullified.');
      setIsDeleteModalOpen(false);
      fetchRoles();
    } catch (error: any) {
      toast.error(error.message || 'Failed to purge role record.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group permissions by module for the UI
  const groupedPermissions = ALL_AVAILABLE_PERMISSIONS.reduce((acc, perm) => {
    if (!acc[perm.module]) acc[perm.module] = [];
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Access Control Matrix"
        subtitle="Define tactical authorization levels and module-specific operational permissions"
        icon={Shield}
        actions={
          <Button 
            className="bg-iaf-cyan text-iaf-navy hover:bg-iaf-cyan-light shadow-[0_0_15px_rgba(34,211,238,0.2)]"
            onClick={() => handleOpenModal()}
          >
            <Plus className="w-4 h-4 mr-2" />
            Initialize Role
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="bg-iaf-navy/60 border-iaf-navy-light/30 animate-pulse h-64" />
          ))
        ) : (
          roles.map((role) => (
            <Card key={role.id} className="bg-iaf-navy/60 border-iaf-navy-light/30 hover:shadow-lg hover:shadow-iaf-cyan/10 transition-all duration-300 group overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 text-iaf-sky hover:text-iaf-cyan hover:bg-iaf-cyan/10 backdrop-blur-sm"
                  onClick={() => handleOpenModal(role)}
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0 text-iaf-sky hover:text-iaf-alert hover:bg-iaf-alert/10 backdrop-blur-sm"
                  onClick={() => {
                    setSelectedRole(role);
                    setIsDeleteModalOpen(true);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 ${
                  role.name === 'Administrator' ? 'bg-iaf-gold/10 border-iaf-gold/30 text-iaf-gold' : 
                  role.name === 'Instructor' ? 'bg-iaf-cyan/10 border-iaf-cyan/30 text-iaf-cyan' : 
                  'bg-iaf-success/10 border-iaf-success/30 text-iaf-success'
                }`}>
                  <Shield className="w-7 h-7" />
                </div>
                <div>
                  <CardTitle className="text-xl text-iaf-sky font-bold tracking-tight">{role.name}</CardTitle>
                  <p className="text-xs text-iaf-sky/40 flex items-center gap-1.5 mt-1 font-mono uppercase tracking-widest">
                    <Users className="w-3 h-3 text-iaf-gold" />
                    {role.userCount} Assigned
                  </p>
                </div>
              </CardHeader>
              
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-iaf-sky/30">Privilege Matrix</p>
                    <span className="text-[10px] bg-iaf-navy-light/40 border border-iaf-navy-light/20 px-1.5 py-0.5 rounded text-iaf-sky/60">
                      {role.permissions.length} Enabled
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-iaf-navy-light">
                    {role.permissions.map((perm: any) => (
                      <span key={perm.id} className="text-[9px] px-2 py-0.5 rounded-full bg-iaf-sky/5 text-iaf-sky/80 border border-iaf-sky/10 backdrop-blur-sm hover:border-iaf-gold/40 transition-colors">
                        {perm.name}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
              
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-iaf-cyan/20 to-transparent" />
            </Card>
          ))
        )}
      </div>

      {/* Initialize/Modify Role Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-iaf-navy-dark border-iaf-navy-light/30 text-iaf-sky max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="p-6 border-b border-iaf-navy-light/10">
            <DialogTitle className="flex items-center gap-3 text-2xl font-bold tracking-tight text-iaf-cyan">
              {selectedRole ? <Edit2 className="w-6 h-6" /> : <Plus className="w-6 h-6 text-iaf-gold" />}
              {selectedRole ? 'Modify Authorization Level' : 'Initialize Command Role'}
            </DialogTitle>
            <DialogDescription className="text-iaf-sky/40 italic font-mono text-[10px] uppercase tracking-[0.1em]">
              Establishing security protocols for system operational access
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-iaf-navy-light">
            <div className="space-y-4 bg-iaf-navy/40 p-4 rounded-lg border border-iaf-navy-light/10">
              <Label htmlFor="roleName" className="text-xs uppercase tracking-[0.2em] text-iaf-sky/60 font-bold">Role Intelligence ID (Name)</Label>
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-iaf-gold/50" />
                <Input 
                  id="roleName" 
                  value={formData.name} 
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required 
                  className="bg-iaf-navy border-iaf-navy-light/30 pl-10 focus:border-iaf-cyan/50 transition-all font-bold tracking-wide"
                  placeholder="e.g. MISSION_CONTROL_DIRECTOR"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-iaf-navy-light/10 pb-2">
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-iaf-gold flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5" />
                  Privilege Allocation
                </h4>
                <p className="text-[10px] text-iaf-sky/40 italic">Select individual module authorizations</p>
              </div>
              
              <div className="space-y-8">
                {Object.entries(groupedPermissions).map(([module, perms]) => (
                  <div key={module} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <ChevronRight className="w-3 h-3 text-iaf-cyan" />
                      <h5 className="text-[10px] font-bold uppercase tracking-widest text-iaf-sky/80">{module} Module</h5>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-5">
                      {perms.map((perm) => (
                        <div 
                          key={perm.id} 
                          className={`flex items-center space-x-3 p-3 rounded-lg border transition-all cursor-pointer hover:border-iaf-gold/30 ${
                            formData.selectedPermissionIds.includes(perm.id) 
                              ? 'bg-iaf-cyan/10 border-iaf-cyan/40 shadow-[inset_0_0_10px_rgba(34,211,238,0.1)]' 
                              : 'bg-iaf-navy-dark/40 border-iaf-navy-light/20 grayscale hover:grayscale-0'
                          }`}
                          onClick={() => handleTogglePermission(perm.id)}
                        >
                          <Checkbox 
                            id={perm.id} 
                            checked={formData.selectedPermissionIds.includes(perm.id)}
                            className="border-iaf-sky/30 data-[state=checked]:bg-iaf-gold data-[state=checked]:border-iaf-gold"
                            onCheckedChange={() => handleTogglePermission(perm.id)}
                          />
                          <div className="flex flex-col">
                            <Label 
                              htmlFor={perm.id} 
                              className="text-[11px] font-bold cursor-pointer text-iaf-sky leading-none"
                            >
                              {perm.name}
                            </Label>
                            <span className="text-[9px] text-iaf-sky/40 mt-1 leading-tight">{perm.description}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 border-t border-iaf-navy-light/20 bg-iaf-navy-dark/80 backdrop-blur-md">
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => setIsModalOpen(false)}
              className="text-iaf-sky/60 hover:text-iaf-sky hover:bg-iaf-navy-light/20"
            >
              Abort Mission
            </Button>
            <Button 
              onClick={handleSubmit}
              className="bg-iaf-cyan text-iaf-navy hover:bg-iaf-cyan-light font-bold px-8 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Shield className="w-4 h-4 mr-2" />}
              Deploy Protocol
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Nullification Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="bg-iaf-navy-dark border-iaf-alert/30 text-iaf-sky max-w-md p-6">
          <DialogHeader className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-iaf-alert/10 border border-iaf-alert/30 flex items-center justify-center mx-auto mb-2 animate-pulse">
              <AlertTriangle className="w-8 h-8 text-iaf-alert" />
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight text-center text-iaf-alert">
              TERMINAL ACTION: Nullify Role
            </DialogTitle>
            <DialogDescription className="text-iaf-sky/70 text-center leading-relaxed">
              Are you certain you wish to purge authorization role <span className="text-iaf-gold font-black uppercase">{selectedRole?.name}</span>? 
              This will immediately revoke access for all <span className="text-iaf-cyan font-bold">{selectedRole?.userCount}</span> assigned personnel.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Button 
              variant="ghost" 
              onClick={() => setIsDeleteModalOpen(false)}
              className="flex-1 text-iaf-sky/60 hover:text-iaf-sky hover:bg-iaf-navy-light/10"
            >
              Cancel Operation
            </Button>
            <Button 
              className="flex-1 bg-iaf-alert text-white hover:bg-iaf-alert/80 shadow-[0_0_15px_rgba(239,68,68,0.3)] font-bold tracking-wider"
              disabled={isSubmitting}
              onClick={handleDelete}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Trash2 className="w-4 h-4 mr-2" />}
              Confirm Purge
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
