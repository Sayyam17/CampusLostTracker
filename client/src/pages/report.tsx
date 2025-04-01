import { useParams } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { type InsertItem } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import ItemForm from "@/components/item-form";
import { useLocation } from "wouter";

export default function ReportPage() {
  const { type } = useParams<{ type: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const mutation = useMutation({
    mutationFn: async (data: InsertItem) => {
      console.log("Submitting data:", { ...data, type, reportedBy: user?.username });
      const res = await apiRequest("POST", "/api/items", {
        ...data,
        reportedBy: user?.username,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      toast({
        title: "Success",
        description: "Item reported successfully",
      });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });

  if (type !== "lost" && type !== "found") {
    return <div>Invalid report type</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-8">
        Report {type === "lost" ? "a Lost" : "a Found"} Item
      </h1>
      <div className="bg-card rounded-lg p-6 shadow-sm">
        <ItemForm
          onSubmit={(data) => mutation.mutate(data)}
          isSubmitting={mutation.isPending}
          type={type as 'lost' | 'found'}
        />
      </div>
    </div>
  );
}
