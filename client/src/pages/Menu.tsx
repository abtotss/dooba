import { useState, useMemo } from "react";
import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Search, ShoppingCart, Phone, X, Plus, Minus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export default function Menu() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [filters, setFilters] = useState({
    isVegan: false,
    isDairyFree: false,
    isLowSugar: false,
    isImmunityBoost: false,
  });
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: menuItems, isLoading } = trpc.menu.list.useQuery({
    categoryId: selectedCategory,
    search: searchQuery || undefined,
    filters: Object.values(filters).some(Boolean) ? filters : undefined,
  });
  const { data: businessInfo } = trpc.business.info.useQuery();

  const formatPrice = (cents: number) => {
    return `₦${(cents / 100).toFixed(2)}`;
  };

  const addToCart = (item: { id: number; name: string; price: number }) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    toast.success(`${item.name} added to cart`);
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const generateWhatsAppMessage = () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    const orderDetails = cart
      .map((item) => `${item.quantity}x ${item.name} - ${formatPrice(item.price * item.quantity)}${item.notes ? ` (${item.notes})` : ""}`)
      .join("\n");

    const message = `Hi! I'd like to place an order:\n\n${orderDetails}\n\nTotal: ${formatPrice(cartTotal)}\n\nThank you!`;
    const whatsappNumber = businessInfo?.whatsappNumber || "+2348031234567";
    const whatsappLink = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappLink, "_blank");
  };

  const toggleFilter = (key: keyof typeof filters) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <SEO title="Menu" description="Browse our fresh juices, smoothies, and pastries" type="menu" />
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            <Link href="/">
              <a className="text-2xl font-display font-bold text-primary">
                Dooba Tasty Blends
              </a>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/">
                <a className="text-foreground hover:text-primary transition-colors">Home</a>
              </Link>
              <Link href="/menu">
                <a className="text-primary font-semibold">Menu</a>
              </Link>
            </nav>
            <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="relative">
                  <ShoppingCart className="w-5 h-5" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Your Cart</SheetTitle>
                </SheetHeader>
                <div className="mt-8 space-y-4">
                  {cart.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">Your cart is empty</p>
                  ) : (
                    <>
                      {cart.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 pb-4 border-b">
                          <div className="flex-1">
                            <h4 className="font-semibold">{item.name}</h4>
                            <p className="text-sm text-muted-foreground">{formatPrice(item.price)}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(item.id, -1)}
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="w-8 text-center font-semibold">{item.quantity}</span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(item.id, 1)}
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8"
                            onClick={() => removeFromCart(item.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                      <div className="pt-4 space-y-4">
                        <div className="flex justify-between text-lg font-bold">
                          <span>Total</span>
                          <span>{formatPrice(cartTotal)}</span>
                        </div>
                        <Button className="w-full" size="lg" onClick={generateWhatsAppMessage}>
                          <Phone className="w-5 h-5 mr-2" />
                          Order on WhatsApp
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search menu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Dietary Filters */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="vegan"
                checked={filters.isVegan}
                onCheckedChange={() => toggleFilter("isVegan")}
              />
              <Label htmlFor="vegan" className="cursor-pointer">Vegan</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="dairyFree"
                checked={filters.isDairyFree}
                onCheckedChange={() => toggleFilter("isDairyFree")}
              />
              <Label htmlFor="dairyFree" className="cursor-pointer">Dairy-free</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="lowSugar"
                checked={filters.isLowSugar}
                onCheckedChange={() => toggleFilter("isLowSugar")}
              />
              <Label htmlFor="lowSugar" className="cursor-pointer">Low-sugar</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="immunityBoost"
                checked={filters.isImmunityBoost}
                onCheckedChange={() => toggleFilter("isImmunityBoost")}
              />
              <Label htmlFor="immunityBoost" className="cursor-pointer">Immunity-boost</Label>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory?.toString() || "all"} onValueChange={(v) => setSelectedCategory(v === "all" ? undefined : Number(v))}>
          <TabsList className="mb-8">
            <TabsTrigger value="all">All</TabsTrigger>
            {categories?.map((cat) => (
              <TabsTrigger key={cat.id} value={cat.id.toString()}>
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedCategory?.toString() || "all"}>
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="aspect-[4/3] bg-muted animate-pulse"></div>
                    <CardContent className="p-6">
                      <div className="h-6 bg-muted rounded mb-2 animate-pulse"></div>
                      <div className="h-4 bg-muted rounded w-2/3 animate-pulse"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : menuItems && menuItems.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map((item) => (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <img
                        src={item.imageUrl || "/images/placeholder.jpg"}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      {!item.available && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white font-semibold">Unavailable</span>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-xl font-display font-semibold">{item.name}</h3>
                        <span className="text-lg font-semibold text-primary">{formatPrice(item.price)}</span>
                      </div>
                      <p className="text-muted-foreground mb-3 line-clamp-2">{item.description}</p>
                      {item.ingredients && (
                        <p className="text-sm text-muted-foreground mb-3">
                          <span className="font-semibold">Ingredients:</span> {item.ingredients}
                        </p>
                      )}
                      {item.allergens && item.allergens !== "None" && (
                        <p className="text-sm text-destructive mb-3">
                          <span className="font-semibold">Allergens:</span> {item.allergens}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {item.isVegan && <Badge variant="secondary">Vegan</Badge>}
                        {item.isDairyFree && <Badge variant="secondary">Dairy-free</Badge>}
                        {item.isLowSugar && <Badge variant="secondary">Low-sugar</Badge>}
                        {item.isImmunityBoost && <Badge variant="secondary">Immunity-boost</Badge>}
                      </div>
                      <Button
                        className="w-full"
                        onClick={() => addToCart(item)}
                        disabled={!item.available}
                      >
                        Add to Cart
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No items found matching your criteria</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Mobile Sticky WhatsApp Button */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur border-t border-border z-50">
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingCart className="w-5 h-5 mr-2" />
            Cart ({cartItemCount})
          </Button>
          <Button
            className="flex-1"
            onClick={generateWhatsAppMessage}
            disabled={cart.length === 0}
          >
            <Phone className="w-5 h-5 mr-2" />
            Order
          </Button>
        </div>
      </div>
    </div>
  );
}
