import { OrderList } from "@/components/dashboard/OrderList";

export default function SellerSalesPage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-extrabold">My Sales</h2><p className="text-sm text-stone-500">Orders buyers placed for your listings. Mark paid orders as shipped.</p></div>
      <OrderList endpoint="/api/orders/seller" mode="seller" emptyText="Paid orders from buyers will appear here." />
    </div>
  );
}
