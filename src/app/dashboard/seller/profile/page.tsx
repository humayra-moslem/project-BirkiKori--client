import { ProfileForm } from "@/components/dashboard/ProfileForm";

export default function SellerProfilePage() {
  return (
    <div className="space-y-5">
      <p className="text-sm text-stone-500">Business name, description and contact details shown to buyers.</p>
      <ProfileForm sellerMode />
    </div>
  );
}
