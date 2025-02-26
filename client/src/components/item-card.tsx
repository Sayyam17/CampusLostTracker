import { type Item } from "@shared/schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format } from "date-fns";
import { MapPin, MessageCircle, Calendar, ArrowRight } from "lucide-react";

interface ItemCardProps {
  item: Item;
}

export default function ItemCard({ item }: ItemCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {item.imageUrl && (
        <div className="aspect-[2/1] w-full overflow-hidden">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-xl font-semibold line-clamp-2">{item.title}</h3>
          <Badge 
            variant={item.type === "lost" ? "destructive" : "default"}
            className="ml-2 shrink-0"
          >
            {item.type === "lost" ? "Lost" : "Found"}
          </Badge>
        </div>
        <p className="text-muted-foreground mb-4 line-clamp-2">
          {item.description}
        </p>
        <div className="space-y-2 text-sm">
          <div className="flex items-center text-muted-foreground">
            <MapPin className="h-4 w-4 mr-2 shrink-0" />
            <span className="line-clamp-1">{item.location}</span>
          </div>
          <div className="flex items-center text-muted-foreground">
            <Calendar className="h-4 w-4 mr-2 shrink-0" />
            <span>{format(new Date(item.reportedAt), "PPp")}</span>
          </div>
          <Badge 
            variant={item.status === "open" ? "outline" : "secondary"}
            className="mt-2"
          >
            {item.status}
          </Badge>
        </div>
      </CardContent>
      <CardFooter className="px-6 py-4 bg-muted/50 flex justify-between gap-4">
        <Link href={`/items/${item.id}`} className="flex-1">
          <Button variant="outline" className="w-full justify-between">
            View Details
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </Link>
        <Link href={`/chat/${item.id}`} className="flex-1">
          <Button className="w-full justify-between">
            Contact
            <MessageCircle className="h-4 w-4 ml-2" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}