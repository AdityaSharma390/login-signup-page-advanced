'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Shield, User, Mail, Lock, Trash2, ArrowLeft, 
  AlertTriangle, CheckCircle, Camera 
} from 'lucide-react';
import { profileUpdateSchema, ProfileUpdateInput } from '@/validations/auth';
import { useToast } from '@/components/ui/ToastContext';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ThemeToggle from '@/components/ThemeToggle';
import Loader from '@/components/ui/Loader';

interface UserData {
  id: string;
  fullName: string;
  email: string;
  avatar: string;
  isVerified: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const { success, error } = useToast();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Profile fields hook form
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
    reset: resetProfileForm,
  } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      fullName: '',
      email: '',
      avatar: '',
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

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
        
        // Populate form defaults
        setProfileValue('fullName', data.user.fullName);
        setProfileValue('email', data.user.email);
        setProfileValue('avatar', data.user.avatar || '');
      } catch (err) {
        console.error('Fetch user profile error:', err);
        error('Connection Error', 'Failed to retrieve profile data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [router, setProfileValue, error]);

  const onUpdateProfile = async (data: ProfileUpdateInput) => {
    setIsUpdating(true);
    setApiError(null);

    // Filter empty fields to prevent sending unnecessary update queries
    const updatePayload: any = {};
    if (data.fullName && data.fullName !== userData?.fullName) updatePayload.fullName = data.fullName;
    if (data.email && data.email !== userData?.email) updatePayload.email = data.email;
    if (data.avatar && data.avatar !== userData?.avatar) updatePayload.avatar = data.avatar;
    
    if (data.currentPassword && data.newPassword) {
      updatePayload.currentPassword = data.currentPassword;
      updatePayload.newPassword = data.newPassword;
      updatePayload.confirmNewPassword = data.confirmNewPassword;
    }

    if (Object.keys(updatePayload).length === 0) {
      setIsUpdating(false);
      success('Profile Verified', 'No changes made to details.');
      return;
    }

    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload),
      });

      const body = await response.json();

      if (!response.ok) {
        setApiError(body.error || 'Failed to update profile.');
        error(body.error || 'Update failed');
        return;
      }

      success('Profile Updated', 'Your profile details have been successfully changed.');
      setUserData(body.user);
      
      // Clear password fields on success
      resetProfileForm({
        fullName: body.user.fullName,
        email: body.user.email,
        avatar: body.user.avatar || '',
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
    } catch (err) {
      setApiError('An unexpected error occurred. Please verify your connection.');
      error('Connection Error', 'Failed to reach profile API.');
    } finally {
      setIsUpdating(false);
    }
  };

  const onDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch('/api/profile/delete', {
        method: 'DELETE',
      });

      if (!response.ok) {
        const body = await response.json();
        error(body.error || 'Failed to delete account.');
        setIsDeleting(false);
        return;
      }

      success('Account Deleted', 'Your profile has been permanently removed.');
      router.push('/signup?deleted=true');
      router.refresh();
    } catch (err) {
      error('Connection Error', 'Unable to reach the deletion endpoint.');
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (!userData) {
    return null;
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Top Navbar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/40 bg-white/10 dark:bg-slate-900/10 backdrop-blur-md sticky top-0 z-10">
        <Link href="/dashboard" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Profile Form Body */}
      <main className="flex-1 max-w-3xl mx-auto px-6 py-10 w-full flex flex-col gap-8">
        
        {/* API alerts */}
        {apiError && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-800 bg-rose-950/40 text-rose-300 text-xs font-semibold leading-relaxed animate-fadeIn">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="flex flex-col gap-8">
          {/* Card 1: Account details */}
          <Card className="p-6 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg shrink-0">
                <User className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <h3 className="text-md font-bold text-slate-900 dark:text-white">Profile Details</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Update public name and communication email</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 py-2 border-b border-slate-100 dark:border-slate-800/50 pb-5">
              <div className="relative group">
                <img
                  src={userData.avatar}
                  alt={userData.fullName}
                  className="w-20 h-20 rounded-full border-2 border-slate-800 object-cover shrink-0"
                />
                <div className="absolute inset-0 bg-slate-900/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <Camera className="w-5 h-5 text-white shrink-0" />
                </div>
              </div>
              <div className="flex-1 w-full">
                <Input
                  label="Avatar URL"
                  type="text"
                  placeholder="https://example.com/avatar.jpg"
                  error={profileErrors.avatar}
                  disabled={isUpdating}
                  {...registerProfile('avatar')}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                type="text"
                placeholder="John Doe"
                error={profileErrors.fullName}
                icon={<User className="w-4 h-4" />}
                disabled={isUpdating}
                {...registerProfile('fullName')}
              />
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                error={profileErrors.email}
                icon={<Mail className="w-4 h-4" />}
                disabled={isUpdating}
                {...registerProfile('email')}
              />
            </div>
          </Card>

          {/* Card 2: Password change */}
          <Card className="p-6 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 rounded-lg shrink-0">
                <Lock className="w-5 h-5 shrink-0" />
              </div>
              <div>
                <h3 className="text-md font-bold text-slate-900 dark:text-white">Security Credentials</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Modify account access password</p>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {userData.isVerified ? null : (
                <div className="p-4 rounded-xl border border-amber-800/80 bg-amber-950/20 text-amber-300 text-xs font-semibold leading-relaxed flex gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Your email is not verified yet. Updating details will send a new verification email.</span>
                </div>
              )}
              
              <Input
                label="Current Password"
                type="password"
                placeholder="••••••••"
                error={profileErrors.currentPassword}
                icon={<Lock className="w-4 h-4" />}
                disabled={isUpdating}
                {...registerProfile('currentPassword')}
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="New Password"
                  type="password"
                  placeholder="••••••••"
                  error={profileErrors.newPassword}
                  icon={<Lock className="w-4 h-4" />}
                  disabled={isUpdating}
                  {...registerProfile('newPassword')}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="••••••••"
                  error={profileErrors.confirmNewPassword}
                  icon={<Lock className="w-4 h-4" />}
                  disabled={isUpdating}
                  {...registerProfile('confirmNewPassword')}
                />
              </div>
            </div>
          </Card>

          <Button type="submit" isLoading={isUpdating}>
            Save Profile Changes
          </Button>
        </form>

        {/* Card 3: Danger Zone */}
        <Card className="p-6 border-rose-800/30 bg-rose-950/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-rose-600/10 border border-rose-500/20 text-rose-400 rounded-lg shrink-0">
              <Trash2 className="w-5 h-5 shrink-0" />
            </div>
            <div className="flex flex-col gap-0.5">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Delete Profile</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed max-w-md">
                Permanently purge your account, profile data, and login histories. This action is irreversible.
              </p>
            </div>
          </div>
          <Button
            variant="danger"
            type="button"
            className="sm:w-auto h-11 py-2 px-5"
            onClick={() => setShowDeleteModal(true)}
          >
            Delete Account
          </Button>
        </Card>
      </main>

      {/* Delete Confirmation Modal Overlay */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <Card className="w-full max-w-md p-6 border-slate-800 flex flex-col gap-6">
            <div className="flex flex-col gap-2 items-center text-center">
              <div className="p-3 bg-rose-950 border border-rose-800 text-rose-400 rounded-full shrink-0">
                <AlertTriangle className="w-6 h-6 shrink-0" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2">Delete Account Permanently?</h3>
              <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed font-semibold">
                Are you absolutely sure you want to delete your profile? All database records and session metadata will be purged forever.
              </p>
            </div>

            <div className="flex gap-4">
              <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={onDeleteAccount}
                isLoading={isDeleting}
              >
                Delete Account
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full py-6 text-center text-xs text-slate-500 border-t border-slate-200/40 dark:border-slate-800/40 mt-12 bg-white/5 dark:bg-slate-900/5">
        <p>© {new Date().getFullYear()} SecureAuth. Connected via Secure Session Middleware.</p>
      </footer>
    </div>
  );
}
