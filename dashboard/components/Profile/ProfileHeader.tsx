import SignOutButton from '../SignOutButton';

type ProfileHeaderProps = {
  name: string;
  email: string;
};

// Avatar, name, email and sign-in method, with the sign-out button on the right.
export default function ProfileHeader({ name, email }: ProfileHeaderProps) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <section className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1F7A72] text-base font-semibold text-white">
          {initial}
        </div>
        <div className="min-w-0">
          <div className="text-base font-semibold">{name}</div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-neutral-500">
            <span className="truncate">{email}</span>
            <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] text-neutral-600">
              Google sign-in
            </span>
          </div>
        </div>
      </div>
      <SignOutButton />
    </section>
  );
}
