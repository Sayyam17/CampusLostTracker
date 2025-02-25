import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { type Item } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ItemPage() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: item, isLoading } = useQuery<Item>({
    queryKey: [`/api/items/${id}`],
  });

  const statusMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest(
        "PATCH",
        `/api/items/${id}/status`,
        { status: "closed" }
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/items/${id}`] });
      toast({
        title: "Success",
        description: "Item status updated",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 w-64 bg-muted rounded mb-4" />
        <div className="h-96 bg-muted rounded" />
      </div>
    );
  }

  if (!item) {
    return <div>Item not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold">{item.title}</h1>
        <Badge variant={item.type === "lost" ? "destructive" : "default"}>
          {item.type === "lost" ? "Lost" : "Found"}
        </Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {item.imageUrl && (
          <div className="aspect-square rounded-lg overflow-hidden">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Description</h2>
            <p className="text-muted-foreground">{item.description}</p>
          </div>

          <div className="space-y-2">
            <p>
              <span className="font-medium">Location:</span> {item.location}
            </p>
            <p>
              <span className="font-medium">Reported by:</span> {item.reportedBy}
            </p>
            <p>
              <span className="font-medium">Reported:</span>{" "}
              {format(new Date(item.reportedAt), "PPp")}
            </p>
            <p>
              <span className="font-medium">Status:</span>{" "}
              <Badge variant={item.status === "open" ? "outline" : "secondary"}>
                {item.status}
              </Badge>
            </p>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              onClick={() => setLocation(`/chat/${item.id}`)}
              className="flex-1"
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Contact
            </Button>
            {item.status === "open" && (
              <Button
                variant="outline"
                onClick={() => statusMutation.mutate()}
                disabled={statusMutation.isPending}
                className="flex-1"
              >
                Mark as Resolved
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
