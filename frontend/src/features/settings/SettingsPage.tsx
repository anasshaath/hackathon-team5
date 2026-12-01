import { useState, type FormEvent } from 'react';
import type { AuthResponse, UploadResponse } from '@shared/api.types';
import { useAuth } from '@/app/providers/AuthProvider';
import { PageShell } from '@/components/PageShell';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';

export function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>, password: boolean) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true); setError(''); setMessage('');
    try {
      const body = password ? { currentPassword: String(values.get('currentPassword')), newPassword: String(values.get('newPassword')), newPasswordConfirmation: String(values.get('newPasswordConfirmation')) } : { fullName: String(values.get('fullName')), phone: String(values.get('phone')).trim() || null, bio: String(values.get('bio')).trim() || null };
      const avatar = values.get('avatar');
      let avatarUrl: string | undefined;
      if (!password && avatar instanceof File && avatar.size) {
        const upload = new FormData(); upload.set('kind', 'avatar'); upload.set('file', avatar);
        avatarUrl = (await api<UploadResponse>('/uploads', { method: 'POST', body: upload })).data.upload.url;
      }
      const result = await api<AuthResponse>(password ? '/users/me/password' : '/users/me', { method: password ? 'POST' : 'PATCH', body: { ...body, ...(avatarUrl ? { avatarUrl } : {}) } });
      updateUser(result.data.user);
      if (password) form.reset();
      setMessage(password ? 'Password changed. Other sessions have been signed out.' : 'Profile saved.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save changes.'); }
    finally { setBusy(false); }
  }
  return <PageShell title="Account settings"><div className="grid gap-8 lg:grid-cols-2"><form className="lms-panel" onSubmit={e => submit(e, false)}><h2>Your profile</h2><p>{user?.email} · {user?.role}</p><fieldset disabled={busy} className="space-y-5"><label>Full name<input name="fullName" required maxLength={100} autoComplete="name" defaultValue={user?.fullName} /></label><label>Phone<input name="phone" type="tel" maxLength={30} autoComplete="tel" defaultValue={user?.phone ?? ''} /></label><label>Bio<textarea name="bio" maxLength={1000} rows={5} defaultValue={user?.bio ?? ''} /></label><label>Avatar (JPEG, PNG or WebP, up to 5 MiB)<input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" /></label><Button disabled={busy} type="submit">Save profile</Button></fieldset></form><form className="lms-panel" onSubmit={e => submit(e, true)}><h2>Change password</h2><fieldset disabled={busy} className="space-y-5"><label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required /></label><label>New password<input name="newPassword" type="password" autoComplete="new-password" minLength={8} required /></label><label>Confirm new password<input name="newPasswordConfirmation" type="password" autoComplete="new-password" minLength={8} required /></label><p className="text-sm text-muted-foreground">Use at least 8 characters, up to 72 UTF-8 bytes.</p><Button disabled={busy} type="submit">Change password</Button></fieldset></form></div>{message && <p role="status" className="mt-6">{message}</p>}{error && <p role="alert" className="mt-6">{error}</p>}</PageShell>;
}
