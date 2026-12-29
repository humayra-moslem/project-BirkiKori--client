import { OrderList } from "@/components/dashboard/OrderList";

export default function SellerPurchasesPage() {
  return (
    <div className="space-y-5">
      <p className="text-sm text-stone-500">Sellers can shop too — everything you buy as a buyer lives here.</p>
      <OrderList endpoint="/api/orders/mine" mode="buyer" emptyText="Items you buy from other sellers will show here." />
    </div>
  );
}
