import { ProfileForm } from "@/components/dashboard/ProfileForm";

export default function ProfilePage() {
  return (
    <div className="space-y-5">
      <p className="text-sm text-stone-500">Your buyer profile details.</p>
      <ProfileForm />
    </div>
  );
}
