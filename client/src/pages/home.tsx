import { useQuery } from "@tanstack/react-query";
import { type Item } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Search, MapPin } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";

export default function Home() {
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to auth if not logged in
  if (!user) {
    setLocation("/auth");
    return null;
  }

  const { data: items = [], isLoading } = useQuery<Item[]>({
    queryKey: [search ? `/api/items/search?q=${search}` : "/api/items"],
  });

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative rounded-lg overflow-hidden bg-gradient-to-r from-primary/10 via-primary/5 to-background">
        <div className="absolute inset-0 z-0">
          <img
            src="https://cdn4.vectorstock.com/i/1000x1000/44/58/lost-and-found-office-website-landing-page-vector-34484458.jpg"
            alt="Lost and Found Office"
            className="w-full h-full object-cover opacity-10"
          />
        </div>
        <div className="relative z-10 p-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Lost Something on Campus?
          </h1>
          <p className="text-lg text-muted-foreground mb-6 max-w-2xl mx-auto">
            We help reunite lost items with their owners. Our smart matching system 
            and dedicated community make finding lost items easier than ever.
          </p>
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
            <Link href="/report/lost">
              <Button size="lg" className="w-full md:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Report Lost Item
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card p-6 rounded-lg text-center">
          <h3 className="text-3xl font-bold text-primary mb-2">{items.length}</h3>
          <p className="text-muted-foreground">Active Reports</p>
        </div>
        <div className="bg-card p-6 rounded-lg text-center">
          <h3 className="text-3xl font-bold text-primary mb-2">85%</h3>
          <p className="text-muted-foreground">Success Rate</p>
        </div>
        <div className="bg-card p-6 rounded-lg text-center">
          <h3 className="text-3xl font-bold text-primary mb-2">24h</h3>
          <p className="text-muted-foreground">Average Response Time</p>
        </div>
      </div>

      {/* Items Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Recent Items</h2>
          <p className="text-muted-foreground">
            {items.length} items found
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-[400px] rounded-lg bg-muted animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 bg-muted/30 rounded-lg"
          >
            <h3 className="text-2xl font-semibold mb-2">No items found</h3>
            <p className="text-muted-foreground mb-6">
              {search
                ? "Try a different search term"
                : "Be the first to report a lost or found item"}
            </p>
            <Link href="/report/lost">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Report an Item
              </Button>
            </Link>
          </motion.div>
        ) : (
          <AnimatePresence>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ItemCard item={item} />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}