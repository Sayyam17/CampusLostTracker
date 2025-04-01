import { useQuery } from "@tanstack/react-query";
import { type Item } from "@shared/schema";
import ItemCard from "@/components/item-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Search, MapPin } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import AnimatedContainer from "@/components/ui/animated-container";

export default function Home() {
  const [search, setSearch] = useState("");

  const { data: items = [], isLoading } = useQuery<Item[]>({
    queryKey: [search ? `/api/items/search?q=${search}` : "/api/items"],
  });

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <AnimatedContainer animation="fadeIn" className="rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-background p-8 text-center">
        <AnimatedContainer animation="slideIn" delay={0.1}>
          <h1 className="text-4xl font-bold mb-4">Lost Something on Campus?</h1>
        </AnimatedContainer>
        <AnimatedContainer animation="fadeIn" delay={0.2}>
          <p className="text-lg text-muted-foreground mb-6">
            We help reunite lost items with their owners. Post your lost item or check if someone found it.
          </p>
        </AnimatedContainer>
        <AnimatedContainer animation="scale" delay={0.3}>
          <div className="flex flex-col md:flex-row justify-center items-center gap-4 max-w-2xl mx-auto">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search lost and found items..."
                className="pl-9 w-full"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Link href="/dashboard">
              <Button size="lg" className="hover:scale-105 transition-transform">
                <Plus className="mr-2 h-4 w-4" />
                Report Item
              </Button>
            </Link>
          </div>
        </AnimatedContainer>
      </AnimatedContainer>

      {/* Items Grid */}
      <div>
        <AnimatedContainer animation="slideIn" delay={0.4} className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Recent Items</h2>
          <p className="text-muted-foreground">
            {items.length} items found
          </p>
        </AnimatedContainer>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <AnimatedContainer
                key={i}
                animation="fadeIn"
                delay={i * 0.1}
                className="h-[400px] rounded-lg bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <AnimatedContainer
            animation="bounce"
            className="text-center py-12 bg-muted/30 rounded-lg"
          >
            <h3 className="text-2xl font-semibold mb-2">No items found</h3>
            <p className="text-muted-foreground mb-6">
              {search
                ? "Try a different search term"
                : "Be the first to report a lost or found item"}
            </p>
            <Link href="/dashboard">
              <Button className="hover:scale-105 transition-transform">
                <Plus className="mr-2 h-4 w-4" />
                Report an Item
              </Button>
            </Link>
          </AnimatedContainer>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, index) => (
              <div key={item.id} className="h-full">
                <ItemCard item={item} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}