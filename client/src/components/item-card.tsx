import { type Item } from "@shared/schema";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format } from "date-fns";
import AnimatedContainer from "@/components/ui/animated-container";
import { useAuth } from "@/hooks/use-auth";
import DeleteItemDialog from "./delete-item-dialog";
import ItemDetailsDialog from "./item-details-dialog";
import { 
  MapPin, 
  MessageCircle, 
  Calendar, 
  ArrowRight, 
  Tag, 
  SmartphoneIcon,
  Laptop,
  FileText,
  Key,
  Shirt,
  Watch,
  HelpCircle
} from "lucide-react";

interface ItemCardProps {
  item: Item;
}

export default function ItemCard({ item }: ItemCardProps) {
  const { user } = useAuth();
  const isOwner = user?.username === item.reportedBy;
  
  // Get the appropriate icon based on category
  const getCategoryIcon = () => {
    if (!item.category) return <HelpCircle className="h-4 w-4 mr-2 shrink-0" />;
    
    switch(item.category) {
      case 'electronics':
        return <Laptop className="h-4 w-4 mr-2 shrink-0" />;
      case 'clothing':
        return <Shirt className="h-4 w-4 mr-2 shrink-0" />;
      case 'jewelry':
        return <Watch className="h-4 w-4 mr-2 shrink-0" />;
      case 'documents':
        return <FileText className="h-4 w-4 mr-2 shrink-0" />;
      case 'keys':
        return <Key className="h-4 w-4 mr-2 shrink-0" />;
      default:
        return <Tag className="h-4 w-4 mr-2 shrink-0" />;
    }
  };
  
  // Format category name for display
  const formatCategory = (category: string | null) => {
    if (!category) return 'Other';
    return category.charAt(0).toUpperCase() + category.slice(1);
  };
  
  return (
    <AnimatedContainer animation="scale" className="h-full">
      <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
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
          <AnimatedContainer animation="slideIn" delay={0.1}>
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-xl font-semibold line-clamp-2">{item.title}</h3>
              <div className="flex flex-col gap-2 items-end">
                <Badge 
                  variant={item.type === "lost" ? "destructive" : "default"}
                  className="ml-2 shrink-0"
                >
                  {item.type === "lost" ? "Lost" : "Found"}
                </Badge>
                
                <Badge 
                  variant="outline"
                  className="shrink-0"
                >
                  {formatCategory(item.category)}
                </Badge>
              </div>
            </div>
          </AnimatedContainer>
          
          <AnimatedContainer animation="fadeIn" delay={0.2}>
            <p className="text-muted-foreground mb-4 line-clamp-2">
              {item.description}
            </p>
          </AnimatedContainer>
          
          <AnimatedContainer animation="fadeIn" delay={0.3} className="space-y-2 text-sm">
            <div className="flex items-center text-muted-foreground">
              <MapPin className="h-4 w-4 mr-2 shrink-0" />
              <span className="line-clamp-1">{item.location}</span>
            </div>
            
            {item.category && (
              <div className="flex items-center text-muted-foreground">
                {getCategoryIcon()}
                <span className="line-clamp-1">{formatCategory(item.category)}</span>
              </div>
            )}
            
            {item.lostFoundDate && (
              <div className="flex items-center text-muted-foreground">
                <Calendar className="h-4 w-4 mr-2 shrink-0" />
                <span>{format(new Date(item.lostFoundDate), "PPp")}</span>
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex items-center text-muted-foreground">
                <Badge 
                  variant={item.status === "open" ? "outline" : "secondary"}
                  className="mr-2"
                >
                  {item.status}
                </Badge>
              </div>
              
              <div>
                <ItemDetailsDialog item={item} />
              </div>
            </div>
          </AnimatedContainer>
        </CardContent>
        <CardFooter className="px-6 py-4 bg-muted/50 flex justify-between gap-4">
          <AnimatedContainer animation="fadeIn" delay={0.4} className="flex-1">
            <Link href={`/items/${item.id}`} className="w-full">
              <Button variant="outline" className="w-full justify-between">
                View Details
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </AnimatedContainer>
          
          <div className="flex gap-2">
            {isOwner && (
              <AnimatedContainer animation="fadeIn" delay={0.45}>
                <DeleteItemDialog itemId={item.id} itemTitle={item.title} />
              </AnimatedContainer>
            )}
            
            <AnimatedContainer animation="fadeIn" delay={0.5} className="flex-1">
              <Link href={`/chat/${item.id}`} className="w-full">
                <Button className="w-full justify-between">
                  Contact
                  <MessageCircle className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </AnimatedContainer>
          </div>
        </CardFooter>
      </Card>
    </AnimatedContainer>
  );
}