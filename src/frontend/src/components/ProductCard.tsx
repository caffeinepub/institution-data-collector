import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useCartDrawer } from "@/context/CartDrawerContext";
import { useNavigate } from "@tanstack/react-router";
import { ImageOff, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { Product } from "../backend.d";

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { addItem } = useCart();
  const { openDrawer } = useCartDrawer();
  const navigate = useNavigate();

  const imageUrl =
    product.images.length > 0 ? product.images[0].getDirectURL() : null;
  const inStock = product.stock > 0n;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!inStock) return;
    addItem({
      productId: product.id.toString(),
      productName: product.name,
      price: product.price,
      imageUrl: imageUrl || undefined,
      stock: Number(product.stock),
    });
    toast.success(`${product.name} added to cart`);
    openDrawer();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group bg-card rounded-lg overflow-hidden shadow-product hover:shadow-product-hover transition-shadow duration-300 cursor-pointer"
      onClick={() => navigate({ to: `/products/${product.id}` })}
      data-ocid={`products.item.${index + 1}`}
    >
      {/* Image */}
      <div className="aspect-square overflow-hidden bg-secondary relative">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
            <ImageOff className="w-12 h-12" />
          </div>
        )}
        {!inStock && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <span className="text-sm font-medium text-muted-foreground bg-card px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
        <Badge className="absolute top-3 left-3 bg-card/90 text-foreground border-border text-xs">
          {product.category}
        </Badge>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-display font-medium text-base line-clamp-2 mb-1 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-semibold text-primary">
            ${product.price.toFixed(2)}
          </span>
          <Button
            size="sm"
            disabled={!inStock}
            onClick={handleAddToCart}
            className="text-xs"
          >
            <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
            Add
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
