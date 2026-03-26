import { AdminGuard } from "@/components/AdminGuard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  ExternalBlob,
  useCreateProduct,
  useDeleteProduct,
  useListProducts,
  useUpdateProduct,
} from "@/hooks/useQueries";
import {
  ImagePlus,
  Leaf,
  Loader2,
  PackageOpen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Product } from "../../backend.d";

const SEED_PRODUCTS = [
  {
    name: "Wireless Noise-Cancelling Headphones",
    description:
      "Premium over-ear headphones with 30-hour battery life, active noise cancellation, and studio-quality sound. Perfect for work or travel.",
    price: 249.99,
    category: "Electronics",
    stock: 42n,
    imageUrl: "https://picsum.photos/seed/headphones/800/800",
  },
  {
    name: "Mechanical Keyboard — Tactile Edition",
    description:
      "Full-size mechanical keyboard with tactile brown switches, per-key RGB backlight, and aluminum chassis. Built to last.",
    price: 159.0,
    category: "Electronics",
    stock: 28n,
    imageUrl: "https://picsum.photos/seed/keyboard/800/800",
  },
  {
    name: "Merino Wool Crew Sweater",
    description:
      "Luxuriously soft 100% merino wool crew-neck sweater. Naturally temperature-regulating, odor-resistant, and machine washable.",
    price: 118.0,
    category: "Clothing",
    stock: 60n,
    imageUrl: "https://picsum.photos/seed/sweater/800/800",
  },
  {
    name: "Classic Leather Oxford Shoes",
    description:
      "Hand-crafted full-grain leather Oxford shoes with a Goodyear-welted sole. Timeless style that gets better with age.",
    price: 295.0,
    category: "Clothing",
    stock: 15n,
    imageUrl: "https://picsum.photos/seed/oxfords/800/800",
  },
  {
    name: "Japanese Cast Iron Teapot",
    description:
      "Traditional tetsubin cast iron teapot with enamel interior. Retains heat beautifully and develops character over time.",
    price: 84.5,
    category: "Home",
    stock: 22n,
    imageUrl: "https://picsum.photos/seed/teapot/800/800",
  },
  {
    name: "Handwoven Linen Throw Blanket",
    description:
      "Artisan-woven pure linen throw in a natural undyed palette. Lightweight, breathable, and softens with every wash.",
    price: 67.0,
    category: "Home",
    stock: 35n,
    imageUrl: "https://picsum.photos/seed/linen/800/800",
  },
  {
    name: "Atomic Habits — Paperback",
    description:
      "James Clear's definitive guide to building good habits and breaking bad ones. Over 15 million copies sold worldwide.",
    price: 18.99,
    category: "Books",
    stock: 100n,
    imageUrl: "https://picsum.photos/seed/habits/800/800",
  },
  {
    name: "The Art of Living — Hardcover",
    description:
      "An illustrated collection of essays on craft, creativity, and the pursuit of a life well-lived. Beautifully typeset and designed.",
    price: 34.0,
    category: "Books",
    stock: 50n,
    imageUrl: "https://picsum.photos/seed/artliving/800/800",
  },
];

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
}

const emptyForm: ProductFormData = {
  name: "",
  description: "",
  price: "",
  category: "",
  stock: "",
};

export function AdminProductsPage() {
  return (
    <AdminGuard>
      <AdminProductsContent />
    </AdminGuard>
  );
}

function AdminProductsContent() {
  const { data: products, isLoading } = useListProducts(null);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [newImages, setNewImages] = useState<{ file: File; preview: string }[]>(
    [],
  );
  // biome-ignore lint/suspicious/noExplicitAny: cross-module ExternalBlob compatibility
  const [keptImages, setKeptImages] = useState<any[]>([]);
  const [seeding, setSeeding] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const openAdd = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    setNewImages([]);
    setKeptImages([]);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      category: p.category,
      stock: p.stock.toString(),
    });
    setNewImages([]);
    setKeptImages([...p.images]);
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setNewImages((prev) => [
          ...prev,
          { file, preview: ev.target?.result as string },
        ]);
      };
      reader.readAsDataURL(file);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const removeNewImage = (idx: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const removeKeptImage = (idx: number) => {
    setKeptImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    const price = Number.parseFloat(form.price);
    const stock = Number.parseInt(form.stock);
    if (
      !form.name ||
      !form.description ||
      Number.isNaN(price) ||
      !form.category ||
      Number.isNaN(stock)
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    const uploadedImages = await Promise.all(
      newImages.map(async ({ file }) => {
        const buf = await file.arrayBuffer();
        return ExternalBlob.fromBytes(new Uint8Array(buf));
      }),
    );
    const allImages = [...keptImages, ...uploadedImages];

    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({
          id: editingProduct.id,
          name: form.name,
          description: form.description,
          price,
          images: allImages,
          category: form.category,
          stock: BigInt(stock),
        });
        toast.success("Product updated");
      } else {
        await createProduct.mutateAsync({
          name: form.name,
          description: form.description,
          price,
          images: allImages,
          category: form.category,
          stock: BigInt(stock),
        });
        toast.success("Product created");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save product");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct.mutateAsync(deleteTarget.id);
      toast.success("Product deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await Promise.all(
        SEED_PRODUCTS.map((p) =>
          createProduct.mutateAsync({
            name: p.name,
            description: p.description,
            price: p.price,
            images: [ExternalBlob.fromURL(p.imageUrl)],
            category: p.category,
            stock: p.stock,
          }),
        ),
      );
      toast.success("Sample products added!");
    } catch {
      toast.error("Some products failed to seed");
    } finally {
      setSeeding(false);
    }
  };

  const isSaving = createProduct.isPending || updateProduct.isPending;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Product Management
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {products?.length ?? 0} products in catalog
          </p>
        </div>
        <Button onClick={openAdd} data-ocid="admin.add_product_button">
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Seed button */}
      {!isLoading && products?.length === 0 && (
        <div className="bg-accent/40 border border-border rounded-xl p-8 text-center mb-8">
          <Sparkles className="w-10 h-10 text-primary mx-auto mb-3" />
          <h3 className="font-display text-lg font-semibold mb-2">
            No products yet
          </h3>
          <p className="text-muted-foreground text-sm mb-5">
            Seed your store with 8 sample products across Electronics, Clothing,
            Home, and Books.
          </p>
          <Button onClick={handleSeed} disabled={seeding} variant="outline">
            {seeding ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            {seeding ? "Adding sample products..." : "Seed Sample Data"}
          </Button>
        </div>
      )}

      {/* Table */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="admin.products.loading_state">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : products && products.length > 0 ? (
        <div className="bg-card rounded-xl border border-border overflow-hidden shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/50">
                <TableHead className="w-14">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product, index) => (
                <TableRow
                  key={product.id.toString()}
                  className="hover:bg-secondary/20"
                  data-ocid={`admin.products.item.${index + 1}`}
                >
                  <TableCell>
                    <div className="w-10 h-10 rounded-md overflow-hidden bg-secondary">
                      {product.images.length > 0 ? (
                        <img
                          src={product.images[0].getDirectURL()}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Leaf className="w-4 h-4 text-muted-foreground/40" />
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{product.category}</Badge>
                  </TableCell>
                  <TableCell>${product.price.toFixed(2)}</TableCell>
                  <TableCell>
                    <span
                      className={
                        product.stock === 0n
                          ? "text-destructive"
                          : "text-foreground"
                      }
                    >
                      {product.stock.toString()}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(product)}
                        data-ocid="admin.product.edit_button"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(product)}
                        data-ocid="admin.product.delete_button"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="admin.products.empty_state"
        >
          <PackageOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No products yet. Add your first product above.</p>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
          data-ocid="admin.product_form.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            <div className="sm:col-span-2 space-y-2">
              <Label>Product Name *</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="e.g. Premium Leather Wallet"
                data-ocid="admin.product_form.name_input"
              />
            </div>

            <div className="space-y-2">
              <Label>Price (USD) *</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
                placeholder="0.00"
                data-ocid="admin.product_form.price_input"
              />
            </div>

            <div className="space-y-2">
              <Label>Category *</Label>
              <Input
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
                placeholder="e.g. Electronics"
              />
            </div>

            <div className="space-y-2">
              <Label>Stock Quantity *</Label>
              <Input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stock: e.target.value }))
                }
                placeholder="0"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <Label>Description *</Label>
              <Textarea
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Describe this product..."
                rows={3}
                data-ocid="admin.product_form.textarea"
              />
            </div>

            {/* Images */}
            <div className="sm:col-span-2 space-y-3">
              <Label>Product Images</Label>
              <div className="flex flex-wrap gap-2">
                {/* Kept (existing) images */}
                {keptImages.map((blob, idx) => (
                  <div
                    key={`kept-${blob.getDirectURL()}`}
                    className="relative w-20 h-20"
                  >
                    <img
                      src={blob.getDirectURL()}
                      alt=""
                      className="w-full h-full object-cover rounded-md border border-border"
                    />
                    <button
                      type="button"
                      onClick={() => removeKeptImage(idx)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {/* New images */}
                {newImages.map((img, idx) => (
                  <div
                    key={`new-${img.file.name}-${img.preview.length}`}
                    className="relative w-20 h-20"
                  >
                    <img
                      src={img.preview}
                      alt=""
                      className="w-full h-full object-cover rounded-md border border-primary/50"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(idx)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {/* Upload button */}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-20 h-20 border-2 border-dashed border-border rounded-md flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                  data-ocid="admin.product_form.upload_button"
                >
                  <ImagePlus className="w-5 h-5" />
                  <span className="text-xs">Add</span>
                </button>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              data-ocid="admin.product_form.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              data-ocid="admin.product_form.save_button"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              {isSaving
                ? "Saving..."
                : editingProduct
                  ? "Save Changes"
                  : "Create Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="admin.product.delete_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deleteTarget?.name}</strong>? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.product.delete_dialog.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="admin.product.delete_dialog.confirm_button"
            >
              {deleteProduct.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
