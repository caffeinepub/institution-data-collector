import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/context/CartContext";
import { useCartDrawer } from "@/context/CartDrawerContext";
import { useGetProduct } from "@/hooks/useQueries";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ImageOff,
  Minus,
  Package,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export function ProductDetailPage() {
  const { id } = useParams({ from: "/products/$id" });
  const navigate = useNavigate();
  const productId = BigInt(id);

  const { data: product, isLoading, isError } = useGetProduct(productId);
  const { addItem, items } = useCart();
  const { openDrawer } = useCartDrawer();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div
        className="max-w-5xl mx-auto px-4 py-20 text-center"
        data-ocid="product_detail.error_state"
      >
        <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
        <h2 className="font-display text-xl font-semibold">
          Product not found
        </h2>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => navigate({ to: "/" })}
        >
          Back to Shop
        </Button>
      </div>
    );
  }

  const images = product.images.map((img) => img.getDirectURL());
  const inStock = product.stock > 0n;
  const cartItem = items.find((i) => i.productId === product.id.toString());
  const cartQty = cartItem?.quantity || 0;
  const maxQty = Number(product.stock) - cartQty;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({
        productId: product.id.toString(),
        productName: product.name,
        price: product.price,
        imageUrl: images[0] || undefined,
        stock: Number(product.stock),
      });
    }
    toast.success(
      `${quantity > 1 ? `${quantity}x ` : ""}${product.name} added to cart`,
    );
    openDrawer();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Button
        variant="ghost"
        className="mb-6 -ml-2"
        onClick={() => navigate({ to: "/" })}
      >
        <ChevronLeft className="w-4 h-4 mr-1" />
        Back to Shop
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Images */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-3"
        >
          <div className="aspect-square rounded-xl overflow-hidden bg-secondary">
            {images.length > 0 ? (
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                <ImageOff className="w-20 h-20" />
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((url, idx) => (
                <button
                  type="button"
                  key={url}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 flex-shrink-0 rounded-md overflow-hidden border-2 transition-colors ${
                    selectedImage === idx
                      ? "border-primary"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-5"
        >
          <div>
            <Badge variant="secondary" className="mb-2">
              {product.category}
            </Badge>
            <h1 className="font-display text-3xl font-bold text-foreground leading-tight">
              {product.name}
            </h1>
            <p className="font-display text-2xl font-semibold text-primary mt-2">
              ${product.price.toFixed(2)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {inStock ? (
              <>
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700 font-medium">
                  In Stock ({product.stock.toString()} available)
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Out of Stock
                </span>
              </>
            )}
          </div>

          <p className="text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          {inStock && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">Quantity</span>
                <div className="flex items-center border border-border rounded-md">
                  <button
                    type="button"
                    className="p-2 hover:bg-secondary transition-colors"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={maxQty}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.min(
                          maxQty,
                          Math.max(1, Number.parseInt(e.target.value) || 1),
                        ),
                      )
                    }
                    className="w-12 text-center text-sm bg-transparent focus:outline-none py-2"
                    data-ocid="product_detail.quantity_input"
                  />
                  <button
                    type="button"
                    className="p-2 hover:bg-secondary transition-colors"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={quantity >= maxQty}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={handleAddToCart}
                disabled={maxQty <= 0}
                data-ocid="product_detail.add_to_cart_button"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                {maxQty <= 0 ? "Already max qty in cart" : "Add to Cart"}
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
