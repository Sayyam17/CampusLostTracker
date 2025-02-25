import { type Item } from "@shared/schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format } from "date-fns";
import { MessageCircle } from "lucide-react";

interface ItemCardProps {
  item: Item;
}

export default function ItemCard({ item }: ItemCardProps) {
  return (
    <Card>
      {item.imageUrl && (
        <div className="aspect-video w-full overflow-hidden rounded-t-lg">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">{item.title}</h3>
          <Badge variant={item.type === "lost" ? "destructive" : "default"}>
            {item.type === "lost" ? "Lost" : "Found"}
          </Badge>
        </div>
        <p className="text-muted-foreground mb-4">{item.description}</p>
        <div className="space-y-2 text-sm">
          <p>
            <span className="font-medium">Location:</span> {item.location}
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
      </CardContent>
      <CardFooter className="px-6 py-4 bg-muted/50">
        <div className="flex justify-between w-full">
          <Link href={`/items/${item.id}`}>
            <Button variant="outline">View Details</Button>
          </Link>
          <Link href={`/chat/${item.id}`}>
            <Button>
              <MessageCircle className="mr-2 h-4 w-4" />
              Contact
            </Button>
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
