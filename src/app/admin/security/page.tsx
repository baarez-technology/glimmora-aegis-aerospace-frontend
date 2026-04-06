import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getSecuritySettings, updateSecuritySettings } from '@/lib/admin';
import { Lock, ShieldCheck, Fingerprint, Save, RefreshCw, Key, ShieldAlert } from 'lucide-react';

export default function AdminSecurityPage() {
  const [settings, setSettings] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getSecuritySettings();
        setSettings(data);
      } catch (error) {
        console.error('Failed to fetch security settings:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateSecuritySettings(settings);
      // Show success toast or notification
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-iaf-sky">
        <RefreshCw className="w-12 h-12 animate-spin text-iaf-gold mb-4" />
        <p className="text-lg font-medium tracking-wide">Secure Link Establishing...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Security Protocol"
        subtitle="Configure platform encryption, authentication, and security policies"
        icon={Lock}
        actions={
          <Button 
            className="bg-iaf-gold text-iaf-navy hover:bg-iaf-gold-light"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? <RefreshCw className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Enforce Changes
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Authentication Settings */}
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
          <CardHeader className="flex flex-row items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-iaf-success" />
            <CardTitle className="text-lg text-iaf-sky">Authentication Protocol</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-lg bg-iaf-navy-light/20 flex items-center justify-between border border-iaf-navy-light/30">
              <div className="flex items-center gap-3">
                <Fingerprint className="w-5 h-5 text-iaf-cyan" />
                <div>
                  <p className="text-sm font-medium text-iaf-sky font-mono uppercase tracking-wider">Multi-Factor Authentication</p>
                  <p className="text-xs text-iaf-sky/50 mt-1">Requires biometric or hardware-based token</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className={`w-20 font-bold tracking-tighter ${settings?.mfaEnabled ? 'bg-iaf-success/10 border-iaf-success/50 text-iaf-success' : 'bg-iaf-alert/10 border-iaf-alert/50 text-iaf-alert'}`}
                onClick={() => setSettings({ ...settings, mfaEnabled: !settings?.mfaEnabled })}
              >
                {settings?.mfaEnabled ? 'ACTIVE' : 'DISABLED'}
              </Button>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-iaf-sky/40 border-b border-iaf-navy-light/20 pb-2">Password Policy Override</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-iaf-sky font-medium uppercase opacity-60">Min. Length (chars)</label>
                  <input
                    type="number"
                    value={settings?.passwordPolicy?.minLength}
                    onChange={(e) => setSettings({ ...settings, passwordPolicy: { ...settings.passwordPolicy, minLength: Number(e.target.value) } })}
                    className="w-full bg-iaf-navy-dark border border-iaf-navy-light/40 rounded px-3 py-2 text-iaf-sky focus:outline-none focus:ring-1 focus:ring-iaf-gold/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-iaf-sky font-medium uppercase opacity-60">History Limit (past pws)</label>
                  <input
                    type="number"
                    value={settings?.passwordPolicy?.passwordHistory}
                    onChange={(e) => setSettings({ ...settings, passwordPolicy: { ...settings.passwordPolicy, passwordHistory: Number(e.target.value) } })}
                    className="w-full bg-iaf-navy-dark border border-iaf-navy-light/40 rounded px-3 py-2 text-iaf-sky focus:outline-none focus:ring-1 focus:ring-iaf-gold/50"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Global Security Status */}
        <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
          <CardHeader className="flex flex-row items-center gap-3">
             <ShieldAlert className="w-6 h-6 text-iaf-gold" />
            <CardTitle className="text-lg text-iaf-sky">System Perimeter Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4 bg-iaf-gold/10 border border-iaf-gold/30 p-4 rounded-lg">
                <ShieldCheck className="w-10 h-10 text-iaf-gold animate-pulse mb-1" />
                <div>
                   <h3 className="text-iaf-gold font-bold uppercase tracking-tighter">Encrypted Link Established</h3>
                   <p className="text-xs text-iaf-sky/60 mt-0.5">AES-256-GCM Hardware Encryption Active</p>
                </div>
            </div>

            <div className="space-y-4 pt-4">
               <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-iaf-sky uppercase font-mono">Session Expiry (Min)</p>
                    <p className="text-xs text-iaf-sky/50 mt-1">Automatic logout after inactivity</p>
                  </div>
                  <input
                    type="number"
                    value={settings?.sessionTimeout}
                    onChange={(e) => setSettings({ ...settings, sessionTimeout: Number(e.target.value) })}
                    className="w-24 bg-iaf-navy-dark border border-iaf-navy-light/40 rounded px-3 py-2 text-iaf-sky text-center focus:outline-none focus:ring-1 focus:ring-iaf-cyan/50"
                  />
               </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-iaf-navy-light/10 border border-iaf-navy-light/20">
                  <div className="flex items-center gap-3">
                    <Key className="w-5 h-5 text-iaf-warning" />
                     <p className="text-sm font-medium text-iaf-sky uppercase font-mono">Last Protocol Update</p>
                  </div>
                  <span className="text-xs text-iaf-sky/60 font-mono italic">{new Date(settings?.lastUpdated).toLocaleString()}</span>
               </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
