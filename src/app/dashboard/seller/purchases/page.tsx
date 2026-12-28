import { OrderList } from "@/components/dashboard/OrderList";

export default function SellerPurchasesPage() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-extrabold">My Purchases</h2><p className="text-sm text-stone-500">Sellers can shop too — everything you buy as a buyer lives here.</p></div>
      <OrderList endpoint="/api/orders/mine" mode="buyer" emptyText="Items you buy from other sellers will show here." />
    </div>
  );
}
