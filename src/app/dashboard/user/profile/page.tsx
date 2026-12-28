import { ProfileForm } from "@/components/dashboard/ProfileForm";

export default function ProfilePage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-extrabold">Profile Settings</h2><p className="text-sm text-stone-500">Your buyer profile details.</p></div>
      <ProfileForm />
    </div>
  );
}
