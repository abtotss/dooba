import { useState } from "react";
import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf, Droplet, Heart, Phone, MapPin, Mail, Instagram } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Home() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  
  const { data: featuredItems, isLoading: loadingFeatured } = trpc.menu.list.useQuery({ featured: true });
  const { data: businessInfo } = trpc.business.info.useQuery();
  
  const subscribeMutation = trpc.newsletter.subscribe.useMutation({
    onSuccess: () => {
      toast.success("Welcome! Check your email for your 10% off code.");
      setEmail("");
      setName("");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to subscribe. Please try again.");
    },
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    subscribeMutation.mutate({ email, name: name || undefined });
  };

  const formatPrice = (cents: number) => {
    return `₦${(cents / 100).toFixed(2)}`;
  };

  const whatsappNumber = businessInfo?.whatsappNumber || "+2348031234567";
  const whatsappLink = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=Hi! I'd like to place an order.`;

  return (
    <div className="min-h-screen bg-background">
      <SEO />
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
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
                <a className="text-foreground hover:text-primary transition-colors">Menu</a>
              </Link>
              <a href="#about" className="text-foreground hover:text-primary transition-colors">About</a>
              <a href="#contact" className="text-foreground hover:text-primary transition-colors">Contact</a>
            </nav>
            <Link href="/menu">
              <Button className="hidden md:flex">Order Fresh</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-background"></div>
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-foreground mb-6">
              Fresh. Natural. Right Next Door.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Juices, smoothies and pastries made from real fruits & vegetables — no added sugar, no preservatives.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/menu">
                <Button size="lg" className="text-lg px-8">
                  Order Fresh
                </Button>
              </Link>
              <Link href="/menu">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  View Menu
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-card">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                <Leaf className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-semibold mb-2">100% Natural</h3>
              <p className="text-muted-foreground">
                Real fruits and vegetables with no artificial additives
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 text-accent mb-4">
                <Droplet className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-semibold mb-2">No Added Sugar</h3>
              <p className="text-muted-foreground">
                Naturally sweet from fresh ingredients only
              </p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-display font-semibold mb-2">Made Fresh Daily</h3>
              <p className="text-muted-foreground">
                Prepared fresh every morning in Bauchi
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Items */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Customer Favorites</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Try our most popular blends, loved by the Bauchi community
            </p>
          </div>
          
          {loadingFeatured ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="aspect-[4/3] bg-muted animate-pulse"></div>
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded mb-2 animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-2/3 animate-pulse"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {featuredItems?.slice(0, 3).map((item) => (
                <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img
                      src={item.imageUrl || "/images/placeholder.jpg"}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-display font-semibold">{item.name}</h3>
                      <span className="text-lg font-semibold text-primary">{formatPrice(item.price)}</span>
                    </div>
                    <p className="text-muted-foreground mb-4 line-clamp-2">{item.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {item.isVegan && <Badge variant="secondary">Vegan</Badge>}
                      {item.isDairyFree && <Badge variant="secondary">Dairy-free</Badge>}
                      {item.isLowSugar && <Badge variant="secondary">Low-sugar</Badge>}
                      {item.isImmunityBoost && <Badge variant="secondary">Immunity-boost</Badge>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          
          <div className="text-center mt-8">
            <Link href="/menu">
              <Button variant="outline" size="lg">View Full Menu</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              Get 10% Off Your First Order
            </h2>
            <p className="text-lg mb-8 opacity-90">
              Join our newsletter for exclusive offers and health tips
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4">
              <Input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-primary-foreground text-foreground flex-1"
              />
              <Input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-primary-foreground text-foreground flex-1"
              />
              <Button
                type="submit"
                variant="secondary"
                size="lg"
                disabled={subscribeMutation.isPending}
                className="whitespace-nowrap"
              >
                {subscribeMutation.isPending ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Visit Us</h2>
            <p className="text-muted-foreground">Stop by our shop in Bauchi</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Address</h3>
                  <p className="text-muted-foreground">
                    {businessInfo?.address || "123 Market Street, GRA"}<br />
                    {businessInfo?.city || "Bauchi"}, {businessInfo?.state || "Bauchi State"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Phone className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Phone</h3>
                  <p className="text-muted-foreground">{businessInfo?.phone || "+234 803 123 4567"}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Mail className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold mb-1">Email</h3>
                  <p className="text-muted-foreground">{businessInfo?.email || "hello@doobatastyblends.com"}</p>
                </div>
              </div>
            </div>
            
            <div className="aspect-video rounded-lg overflow-hidden">
              <iframe
                src={`https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3939.0!2d${businessInfo?.longitude || "9.8442"}!3d${businessInfo?.latitude || "10.3158"}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTDCsDE4JzU3LjAiTiA5wrA1MCczOS4xIkU!5e0!3m2!1sen!2sng!4v1234567890`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Dooba Tasty Blends Location"
              ></iframe>
            </div>
          </div>
          
          <div className="text-center mt-8">
            <Button asChild size="lg">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${businessInfo?.latitude || "10.3158"},${businessInfo?.longitude || "9.8442"}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get Directions
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-muted-foreground text-sm">
              © 2024 Dooba Tasty Blends. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky WhatsApp Button */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur border-t border-border z-50">
        <Button asChild className="w-full" size="lg">
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
            <Phone className="w-5 h-5 mr-2" />
            Order on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}
