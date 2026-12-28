import { ProfileForm } from "@/components/dashboard/ProfileForm";

export default function SellerProfilePage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-extrabold">Seller Profile</h2><p className="text-sm text-stone-500">Business name, description and contact details shown to buyers.</p></div>
      <ProfileForm sellerMode />
    </div>
  );
}
