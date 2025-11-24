import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<number | null>(null);

  const { data: menuItems, isLoading: loadingItems } = trpc.menu.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const utils = trpc.useUtils();

  const createMutation = trpc.menu.create.useMutation({
    onSuccess: () => {
      toast.success("Menu item created successfully");
      utils.menu.list.invalidate();
      setIsCreateDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create menu item");
    },
  });

  const updateMutation = trpc.menu.update.useMutation({
    onSuccess: () => {
      toast.success("Menu item updated successfully");
      utils.menu.list.invalidate();
      setEditingItem(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update menu item");
    },
  });

  const deleteMutation = trpc.menu.delete.useMutation({
    onSuccess: () => {
      toast.success("Menu item deleted successfully");
      utils.menu.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete menu item");
    },
  });

  const formatPrice = (cents: number) => {
    return `₦${(cents / 100).toFixed(2)}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Admin Access Required</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Please sign in to access the admin dashboard.
            </p>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              You don't have permission to access the admin dashboard.
            </p>
            <Button asChild className="w-full">
              <Link href="/">
                <a>Go to Home</a>
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-display font-bold">Admin Dashboard</h1>
            <div className="flex items-center gap-4">
              <Link href="/">
                <a className="text-sm text-muted-foreground hover:text-foreground">View Site</a>
              </Link>
              <span className="text-sm text-muted-foreground">{user.name}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-display font-bold">Menu Items</h2>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Menu Item</DialogTitle>
              </DialogHeader>
              <MenuItemForm
                categories={categories || []}
                onSubmit={(data) => createMutation.mutate(data)}
                isSubmitting={createMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>

        {loadingItems ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid gap-4">
            {menuItems?.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    <img
                      src={item.imageUrl || "/images/placeholder.jpg"}
                      alt={item.name}
                      className="w-32 h-32 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-display font-semibold">{item.name}</h3>
                          <p className="text-muted-foreground">{item.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold text-primary">{formatPrice(item.price)}</span>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="icon" variant="outline">
                                <Pencil className="w-4 h-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                              <DialogHeader>
                                <DialogTitle>Edit Menu Item</DialogTitle>
                              </DialogHeader>
                              <MenuItemForm
                                categories={categories || []}
                                initialData={item}
                                onSubmit={(data) => updateMutation.mutate({ id: item.id, data })}
                                isSubmitting={updateMutation.isPending}
                              />
                            </DialogContent>
                          </Dialog>
                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() => {
                              if (confirm(`Delete ${item.name}?`)) {
                                deleteMutation.mutate({ id: item.id });
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {item.isVegan && <span className="text-xs px-2 py-1 bg-secondary rounded">Vegan</span>}
                        {item.isDairyFree && <span className="text-xs px-2 py-1 bg-secondary rounded">Dairy-free</span>}
                        {item.isLowSugar && <span className="text-xs px-2 py-1 bg-secondary rounded">Low-sugar</span>}
                        {item.isImmunityBoost && <span className="text-xs px-2 py-1 bg-secondary rounded">Immunity-boost</span>}
                        {!item.available && <span className="text-xs px-2 py-1 bg-destructive text-destructive-foreground rounded">Unavailable</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface MenuItemFormProps {
  categories: Array<{ id: number; name: string }>;
  initialData?: any;
  onSubmit: (data: any) => void;
  isSubmitting: boolean;
}

function MenuItemForm({ categories, initialData, onSubmit, isSubmitting }: MenuItemFormProps) {
  const [formData, setFormData] = useState({
    categoryId: initialData?.categoryId || 1,
    name: initialData?.name || "",
    slug: initialData?.slug || "",
    description: initialData?.description || "",
    ingredients: initialData?.ingredients || "",
    allergens: initialData?.allergens || "",
    price: initialData?.price ? initialData.price / 100 : 0,
    imageUrl: initialData?.imageUrl || "",
    available: initialData?.available ?? true,
    featured: initialData?.featured ?? false,
    isVegan: initialData?.isVegan ?? false,
    isDairyFree: initialData?.isDairyFree ?? false,
    isLowSugar: initialData?.isLowSugar ?? false,
    isImmunityBoost: initialData?.isImmunityBoost ?? false,
    displayOrder: initialData?.displayOrder || 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate slug from name if not provided
    const slug = formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    
    onSubmit({
      ...formData,
      slug,
      price: Math.round(formData.price * 100), // Convert to cents
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select
            value={formData.categoryId.toString()}
            onValueChange={(v) => setFormData({ ...formData, categoryId: Number(v) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="ingredients">Ingredients</Label>
          <Input
            id="ingredients"
            value={formData.ingredients}
            onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="allergens">Allergens</Label>
          <Input
            id="allergens"
            value={formData.allergens}
            onChange={(e) => setFormData({ ...formData, allergens: e.target.value })}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price (₦) *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="imageUrl">Image URL</Label>
          <Input
            id="imageUrl"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label>Options</Label>
        <div className="grid md:grid-cols-2 gap-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="available"
              checked={formData.available}
              onCheckedChange={(checked) => setFormData({ ...formData, available: !!checked })}
            />
            <Label htmlFor="available" className="cursor-pointer">Available</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="featured"
              checked={formData.featured}
              onCheckedChange={(checked) => setFormData({ ...formData, featured: !!checked })}
            />
            <Label htmlFor="featured" className="cursor-pointer">Featured</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isVegan"
              checked={formData.isVegan}
              onCheckedChange={(checked) => setFormData({ ...formData, isVegan: !!checked })}
            />
            <Label htmlFor="isVegan" className="cursor-pointer">Vegan</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isDairyFree"
              checked={formData.isDairyFree}
              onCheckedChange={(checked) => setFormData({ ...formData, isDairyFree: !!checked })}
            />
            <Label htmlFor="isDairyFree" className="cursor-pointer">Dairy-free</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isLowSugar"
              checked={formData.isLowSugar}
              onCheckedChange={(checked) => setFormData({ ...formData, isLowSugar: !!checked })}
            />
            <Label htmlFor="isLowSugar" className="cursor-pointer">Low-sugar</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isImmunityBoost"
              checked={formData.isImmunityBoost}
              onCheckedChange={(checked) => setFormData({ ...formData, isImmunityBoost: !!checked })}
            />
            <Label htmlFor="isImmunityBoost" className="cursor-pointer">Immunity-boost</Label>
          </div>
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        ) : (
          initialData ? "Update Item" : "Create Item"
        )}
      </Button>
    </form>
  );
}
