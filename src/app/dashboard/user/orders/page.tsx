import { OrderList } from "@/components/dashboard/OrderList";

export default function MyOrdersPage() {
  return (
    <div className="space-y-5">
      <p className="text-sm text-stone-500">Track payments, deliveries and reviews.</p>
      <OrderList endpoint="/api/orders/mine" mode="buyer" emptyText="When you buy something, it will show up here. Start by browsing listings." />
    </div>
  );
}
