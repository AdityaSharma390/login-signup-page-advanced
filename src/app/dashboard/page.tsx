'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Shield, LogOut, User, Mail, Calendar, Compass, 
  Monitor, Activity, CheckCircle, AlertTriangle, ArrowRight 
} from 'lucide-react';
import { useToast } from '@/components/ui/ToastContext';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import ThemeToggle from '@/components/ThemeToggle';
import Loader from '@/components/ui/Loader';

interface LoginHistoryItem {
  id: string;
  ipAddress: string;
  userAgent: string;
  status: 'SUCCESS' | 'FAILED';
  timestamp: string;
}

interface UserData {
  id: string;
  fullName: string;
  email: string;
  avatar: string;
  isVerified: boolean;
  createdAt: string;
  loginHistory: LoginHistoryItem[];
}

export default function DashboardPage() {
  const router = useRouter();
  const { success, error } = useToast();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Fetch current user details
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (!response.ok) {
          router.push('/login');
          return;
        }
        const data = await response.json();
        setUserData(data.user);
      } catch (err) {
        console.error('Fetch user error:', err);
        error('Connection Error', 'Failed to retrieve user data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [router, error]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      });
      if (response.ok) {
        success('Logged Out', 'Safely closed your active session.');
        router.push('/login');
        router.refresh();
      } else {
        error('Logout Failed', 'An error occurred during logout.');
      }
    } catch (err) {
      error('Connection Error', 'Unable to reach the authentication server.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isLoading || isLoggingOut) {
    return <Loader />;
  }

  if (!userData) {
    return null;
  }

  // Format date helper
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Dashboard Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/40 bg-white/10 dark:bg-slate-900/10 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-xl shrink-0">
            <Shield className="w-5 h-5 text-white shrink-0" />
          </div>
          <span className="text-md font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent">
            SecureAuth Dashboard
          </span>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link href="/profile">
            <Button variant="secondary" className="py-2 px-4 h-10 gap-1.5" icon={<User className="w-4 h-4 shrink-0" />}>
              Profile Settings
            </Button>
          </Link>
          <Button
            variant="danger"
            onClick={handleLogout}
            className="py-2 px-4 h-10 gap-1.5"
            icon={<LogOut className="w-4 h-4 shrink-0" />}
          >
            Log Out
          </Button>
        </div>
      </header>

      {/* Dashboard Body */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full grid gap-8 lg:grid-cols-3">
        {/* Welcome & Profile Card */}
        <Card className="lg:col-span-1 p-6 flex flex-col gap-6 items-center text-center max-h-fit">
          <div className="relative group">
            {/* Pulsing ring around avatar */}
            <div className="absolute inset-0 rounded-full border border-indigo-500/30 scale-105 animate-pulse" />
            <img
              src={userData.avatar}
              alt={userData.fullName}
              className="w-24 h-24 rounded-full border-2 border-indigo-500/80 shadow-xl object-cover"
            />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
              <span>{userData.fullName}</span>
              {userData.isVerified ? (
                <span className="p-0.5 bg-emerald-950 border border-emerald-800 text-emerald-400 rounded-full shrink-0" title="Verified Account">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                </span>
              ) : (
                <span className="p-0.5 bg-amber-950 border border-amber-800 text-amber-400 rounded-full shrink-0" title="Pending Verification">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                </span>
              )}
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{userData.email}</span>
            </p>
          </div>

          {!userData.isVerified && (
            <div className="w-full p-4 rounded-xl border border-amber-800/80 bg-amber-950/20 text-amber-300 text-xs font-semibold leading-relaxed text-left flex gap-3">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span>Account pending verification.</span>
                <span className="text-[10px] text-slate-400">Please check your inbox (or terminal console logs in dev mode) for the verification link.</span>
              </div>
            </div>
          )}

          <div className="w-full border-t border-slate-200 dark:border-slate-800/80 pt-4 flex flex-col gap-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 shrink-0" /> Registered</span>
              <span className="text-slate-900 dark:text-slate-200">{new Date(userData.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5"><Compass className="w-4 h-4 shrink-0" /> Account Type</span>
              <span className="text-slate-900 dark:text-slate-200 uppercase text-[10px] tracking-wider font-bold bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">Standard</span>
            </div>
          </div>

          <Link href="/profile" className="w-full mt-2">
            <Button variant="secondary" className="w-full">
              Edit Account Profile
            </Button>
          </Link>
        </Card>

        {/* System & Login Logs */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Welcome Dashboard Panel */}
          <Card className="p-6 flex flex-col gap-4 bg-gradient-to-br from-indigo-950/20 via-slate-900/50 to-slate-900/50">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Welcome back, <span className="text-indigo-400">{userData.fullName.split(' ')[0]}</span>!
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
              Your security details and login session history are fully monitored. Use the side tabs to update account profiles, configure security details, or review logs.
            </p>
            <div className="grid grid-cols-2 gap-4 mt-2">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/20 flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Login Status</span>
                <span className="text-lg font-extrabold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                  <span>Secure Session</span>
                </span>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/20 flex flex-col gap-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">System Checks</span>
                <span className="text-lg font-extrabold text-indigo-400">All Systems Nominal</span>
              </div>
            </div>
          </Card>

          {/* Login History */}
          <Card className="p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shrink-0">
                <Activity className="w-4 h-4 text-indigo-500 shrink-0" />
              </div>
              <div>
                <h3 className="text-md font-bold text-slate-900 dark:text-white">Recent Login History</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Monitor active connection locations and details</p>
              </div>
            </div>

            <div className="flex flex-col border border-slate-200 dark:border-slate-800/80 rounded-xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800/80">
              {userData.loginHistory && userData.loginHistory.length > 0 ? (
                userData.loginHistory.map((log) => (
                  <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg shrink-0 ${log.status === 'SUCCESS' ? 'bg-emerald-950/50 border border-emerald-900/50 text-emerald-400' : 'bg-rose-950/50 border border-rose-900/50 text-rose-400'}`}>
                        <Monitor className="w-4 h-4 shrink-0" />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-900 dark:text-slate-200">{log.ipAddress}</span>
                        <span className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-sm" title={log.userAgent}>
                          {log.userAgent}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 shrink-0 sm:text-right">
                      <div className="flex flex-col sm:items-end gap-0.5">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold">{formatDate(log.timestamp)}</span>
                        <span className={`text-[10px] tracking-wide font-bold uppercase ${log.status === 'SUCCESS' ? 'text-emerald-400' : 'text-rose-450'}`}>
                          {log.status === 'SUCCESS' ? 'Login Success' : 'Failed Attempt'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-xs font-semibold text-slate-500">
                  No login history records discovered.
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 text-center text-xs text-slate-500 border-t border-slate-200/40 dark:border-slate-800/40 mt-12 bg-white/5 dark:bg-slate-900/5">
        <p>© {new Date().getFullYear()} SecureAuth. Connected via Secure Session Middleware.</p>
      </footer>
    </div>
  );
}
