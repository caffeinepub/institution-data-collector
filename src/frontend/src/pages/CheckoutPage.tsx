import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/context/CartContext";
import { usePlaceOrder } from "@/hooks/useQueries";
import { useNavigate } from "@tanstack/react-router";
import { ImageOff, Loader2, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface CheckoutForm {
  name: string;
  email: string;
  address: string;
}

export function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const placeOrder = usePlaceOrder();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutForm>();

  if (items.length === 0) {
    navigate({ to: "/" });
    return null;
  }

  const onSubmit = async (data: CheckoutForm) => {
    try {
      const orderItems = items.map((item) => ({
        productId: BigInt(item.productId),
        quantity: BigInt(item.quantity),
        unitPrice: item.price,
      }));
      const order = await placeOrder.mutateAsync({
        items: orderItems,
        customerName: data.name,
        customerEmail: data.email,
        customerAddress: data.address,
      });
      clearCart();
      navigate({
        to: `/order-confirmation?orderId=${order.id.toString()}`,
      });
    } catch {
      toast.error("Failed to place order. Please try again.");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-3xl font-bold mb-8"
      >
        Checkout
      </motion.h1>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          {/* Form */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-card rounded-xl p-6 shadow-xs border border-border space-y-5">
              <h2 className="font-display text-lg font-semibold">
                Contact Information
              </h2>
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Jane Smith"
                  data-ocid="checkout.name_input"
                  {...register("name", { required: "Full name is required" })}
                />
                {errors.name && (
                  <p
                    className="text-sm text-destructive"
                    data-ocid="checkout.name_input.error_state"
                  >
                    {errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="jane@example.com"
                  data-ocid="checkout.email_input"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Invalid email",
                    },
                  })}
                />
                {errors.email && (
                  <p
                    className="text-sm text-destructive"
                    data-ocid="checkout.email_input.error_state"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Shipping Address</Label>
                <Textarea
                  id="address"
                  placeholder="123 Main St, City, Country"
                  rows={3}
                  data-ocid="checkout.address_input"
                  {...register("address", {
                    required: "Shipping address is required",
                  })}
                />
                {errors.address && (
                  <p
                    className="text-sm text-destructive"
                    data-ocid="checkout.address_input.error_state"
                  >
                    {errors.address.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-card rounded-xl p-6 shadow-xs border border-border sticky top-24">
              <h2 className="font-display text-lg font-semibold mb-4">
                Order Summary
              </h2>
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.productId} className="flex gap-3 items-center">
                    <div className="w-12 h-12 rounded-md overflow-hidden bg-secondary flex-shrink-0">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageOff className="w-4 h-4 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold flex-shrink-0">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between items-center mb-6">
                <span className="font-medium">Total</span>
                <span className="font-display text-xl font-bold text-primary">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={placeOrder.isPending}
                data-ocid="checkout.submit_button"
              >
                {placeOrder.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Place Order
                  </>
                )}
              </Button>
              {placeOrder.isError && (
                <p
                  className="text-sm text-destructive mt-2 text-center"
                  data-ocid="checkout.error_state"
                >
                  Failed to place order. Please try again.
                </p>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
