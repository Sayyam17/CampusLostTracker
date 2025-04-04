import { useQuery } from "@tanstack/react-query";
import { type Item } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Bell, MessageSquare, Info } from "lucide-react";
import { Link } from "wouter";
import ItemCard from "@/components/item-card";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();

  // Fetch user's items
  const { data: userItems = [], isLoading: isLoadingItems } = useQuery<Item[]>({
    queryKey: [`/api/users/${user?.id}/items`],
  });

  // Fetch user's messages
  const { data: unreadMessages = 0 } = useQuery<number>({
    queryKey: [`/api/users/${user?.id}/messages/unread`],
  });

  const lostItems = userItems.filter(item => item.type === 'lost');
  const foundItems = userItems.filter(item => item.type === 'found');

  return (
    <div className="space-y-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Welcome Section */}
      <div className="flex justify-between items-center bg-gradient-to-r from-primary/10 to-primary/5 rounded-2xl p-8">
        <div>
          <h1 className="text-4xl font-bold">Welcome, {user?.username}!</h1>
          <p className="text-muted-foreground mt-2">
            Manage your lost and found items
          </p>
        </div>
        <div className="flex gap-4">
          <Link href="/chat">
            <Button variant="outline" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Messages
              {unreadMessages > 0 && (
                <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs">
                  {unreadMessages}
                </span>
              )}
            </Button>
          </Link>
          <Link href="/notifications">
            <Button variant="outline" size="icon">
              <Bell className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">Quick Actions</h2>
        <p className="text-muted-foreground">Manage your items with these quick actions</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/report/lost">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-destructive/10 rounded-lg">
                <Plus className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold">Report Lost Item</h3>
                <p className="text-sm text-muted-foreground">
                  Submit details about your lost item
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/report/found">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Plus className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Report Found Item</h3>
                <p className="text-sm text-muted-foreground">
                  Help return a found item
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/about">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <Info className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold">About Us</h3>
                <p className="text-sm text-muted-foreground">
                  Learn more about our mission
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Items List */}
      <div className="flex justify-center mb-4">
        <h2 className="text-2xl font-semibold">Your Items</h2>
      </div>
      <Card className="max-w-5xl mx-auto">
        <CardContent className="pt-6">
          <Tabs defaultValue="lost" className="space-y-4">
            <div className="flex justify-center">
              <TabsList>
                <TabsTrigger value="lost">
                  Lost Items ({lostItems.length})
                </TabsTrigger>
                <TabsTrigger value="found">
                  Found Items ({foundItems.length})
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="lost">
              {isLoadingItems ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(2)].map((_, i) => (
                    <div
                      key={i}
                      className="h-[300px] rounded-lg bg-muted animate-pulse"
                    />
                  ))}
                </div>
              ) : lostItems.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No lost items reported</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {lostItems.map((item, index) => (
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
              )}
            </TabsContent>
            <TabsContent value="found">
              {isLoadingItems ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[...Array(2)].map((_, i) => (
                    <div
                      key={i}
                      className="h-[300px] rounded-lg bg-muted animate-pulse"
                    />
                  ))}
                </div>
              ) : foundItems.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No found items reported</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {foundItems.map((item, index) => (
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
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}