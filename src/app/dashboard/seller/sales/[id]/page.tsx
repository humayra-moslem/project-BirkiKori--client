import { use } from "react";
import { OrderDetails } from "@/components/dashboard/OrderDetails";

export default function SellerSaleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <OrderDetails id={id} mode="seller" />;
}
