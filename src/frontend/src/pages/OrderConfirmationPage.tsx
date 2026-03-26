import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetOrder } from "@/hooks/useQueries";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle } from "lucide-react";
import { motion } from "motion/react";

export function OrderConfirmationPage() {
  const navigate = useNavigate();

  // Get orderId from URL search params safely
  const searchParams = new URLSearchParams(window.location.search);
  const orderIdStr = searchParams.get("orderId");
  const orderId = orderIdStr ? BigInt(orderIdStr) : null;

  const { data: order, isLoading } = useGetOrder(orderId);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 20 }}
        className="bg-card rounded-2xl p-8 shadow-product border border-border text-center"
      >
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-9 h-9 text-green-600" />
        </div>
        <h1 className="font-display text-3xl font-bold mb-2">
          Order Confirmed!
        </h1>
        <p className="text-muted-foreground mb-6">
          Thank you for your purchase. We&apos;ll send a confirmation email
          shortly.
        </p>

        {orderId && (
          <div className="bg-secondary/60 rounded-lg px-4 py-2 inline-block mb-8">
            <span className="text-sm text-muted-foreground">Order ID: </span>
            <span className="font-mono text-sm font-semibold">
              #{orderId.toString()}
            </span>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-3 mb-8">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : order ? (
          <div className="text-left mb-8">
            <h3 className="font-medium text-sm text-muted-foreground mb-3">
              Order Details
            </h3>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.productId.toString()}
                  className="flex justify-between items-center py-2 border-b border-border last:border-0"
                >
                  <span className="text-sm">
                    <span className="font-medium">
                      #{item.productId.toString()}
                    </span>
                    <span className="text-muted-foreground">
                      {" "}
                      × {item.quantity.toString()}
                    </span>
                  </span>
                  <span className="text-sm font-semibold">
                    ${(item.unitPrice * Number(item.quantity)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between items-center">
              <span className="font-medium">Total Paid</span>
              <span className="font-display text-xl font-bold text-primary">
                ${order.total.toFixed(2)}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-center">
              <Badge variant="secondary">{order.status}</Badge>
            </div>
          </div>
        ) : null}

        <Button
          size="lg"
          className="w-full"
          onClick={() => navigate({ to: "/" })}
        >
          Continue Shopping
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </motion.div>
    </div>
  );
}
