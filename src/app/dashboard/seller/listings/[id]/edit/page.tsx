"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { apiGet, apiPatch, ApiError } from "@/lib/api";
import { ListingForm, type ListingFormValues } from "@/components/dashboard/ListingForm";
import { ErrorBanner } from "@/components/dashboard/ui";
import type { Listing } from "@/types/market";

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<Listing>(`/api/listings/${id}`).then(setListing)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Failed to load listing"));
  }, [id]);

  const submit = async (v: ListingFormValues) => {
    await apiPatch(`/api/listings/${id}`, {
      title: v.title, description: v.description, categoryId: v.categoryId,
      condition: v.condition, price: Number(v.price), location: v.location, images: v.images,
    });
    await Swal.fire({ icon: "success", title: "Listing updated", confirmButtonColor: "#065f46" });
    router.push("/dashboard/seller/listings");
  };

  if (error) return <ErrorBanner message={error} />;
  if (!listing) return <div className="h-64 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-extrabold">Edit Listing</h2><p className="text-sm text-stone-500">Status: <strong className="capitalize">{listing.status}</strong>{listing.status === "sold" ? " — sold listings keep their order history; edits won't affect past orders." : ""}</p></div>
      <ListingForm
        submitLabel="Save changes"
        onSubmit={submit}
        initial={{
          title: listing.title, description: listing.description, categoryId: listing.categoryId,
          condition: listing.condition, price: listing.price, location: listing.location || "",
          images: listing.images?.length ? listing.images : listing.image ? [listing.image] : [],
        }}
      />
    </div>
  );
}
