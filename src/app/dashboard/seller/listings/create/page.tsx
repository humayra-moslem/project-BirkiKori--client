"use client";

import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { apiPost } from "@/lib/api";
import { ListingForm, type ListingFormValues } from "@/components/dashboard/ListingForm";

export default function CreateListingPage() {
  const router = useRouter();

  const submit = async (v: ListingFormValues) => {
    await apiPost("/api/listings", {
      title: v.title, description: v.description, categoryId: v.categoryId,
      condition: v.condition, price: Number(v.price), location: v.location, images: v.images,
    });
    await Swal.fire({ icon: "success", title: "Listing submitted", text: "It's pending admin approval and will go public once approved.", confirmButtonColor: "#065f46" });
    router.push("/dashboard/seller/listings");
  };

  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-extrabold">Create Listing</h2><p className="text-sm text-stone-500">Listings start as <strong>pending</strong> and become public after admin approval.</p></div>
      <ListingForm submitLabel="Submit for approval" onSubmit={submit} />
    </div>
  );
}
