'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar/Sidebar';
import ProfileHeader from '@/components/Profile/ProfileHeader';
import DetailsCard from '@/components/Profile/DetailsCard';
import WorkspaceCard from '@/components/Profile/WorkspaceCard';
import DataCard from '@/components/Profile/DataCard';
import { INITIAL_PROFILE, PROFILE_EMAIL, type ChangeField, type ProfileForm } from '@/components/Profile/constants';

export default function ProfilePage() {
  // `saved` is the last saved state; `form` is what's being edited.
  const [saved, setSaved] = useState<ProfileForm>(INITIAL_PROFILE);
  const [form, setForm] = useState<ProfileForm>(INITIAL_PROFILE);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  const updateField: ChangeField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  // Front end only: the save route isn't connected yet.
  const handleSave = () => {
    setSaved(form);
  };

  return (
    <main style={{ height: '100vh', display: 'flex' }}>
      <Sidebar />

      <div className="min-w-0 flex-1 overflow-y-auto p-6">
        <div className="flex max-w-2xl flex-col gap-4">
          <ProfileHeader name={form.name} email={PROFILE_EMAIL} />

          <div className="grid gap-4 md:grid-cols-2">
            <DetailsCard form={form} onChange={updateField} />
            <WorkspaceCard form={form} onChange={updateField} />
          </div>

          <DataCard />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty}
              className="h-9 rounded-lg bg-[#111] px-4 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:bg-neutral-300 disabled:text-neutral-500"
            >
              Save changes
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
