import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Info, 
  MapPin, 
  Phone, 
  Calendar, 
  User, 
  Tag,
  MessageCircle,
  ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { Item } from '@shared/schema';
import { Link } from 'wouter';

interface ItemDetailsDialogProps {
  item: Item;
}

export default function ItemDetailsDialog({ item }: ItemDetailsDialogProps) {
  const [open, setOpen] = useState(false);

  // Format category name for display
  const formatCategory = (category: string | null) => {
    if (!category) return 'Other';
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          View Details
          <Info className="h-4 w-4 ml-2" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <div className="mb-4">
          <Link href="/">
            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-1 -ml-2 text-muted-foreground"
              onClick={() => setOpen(false)}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Button>
          </Link>
        </div>
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center gap-4">
            <span className="truncate">{item.title}</span>
            <Badge variant={item.type === "lost" ? "destructive" : "default"}>
              {item.type === "lost" ? "Lost" : "Found"}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Item details reported on {format(new Date(item.reportedAt), "PPp")}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 my-6">
          {item.imageUrl && (
            <div className="rounded-md overflow-hidden">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full object-cover"
              />
            </div>
          )}
          
          <div>
            <h3 className="font-medium mb-2">Description</h3>
            <p className="text-muted-foreground text-sm">{item.description}</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  <span className="font-medium">Location: </span>
                  {item.location}
                </span>
              </div>
              
              {item.category && (
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    <span className="font-medium">Category: </span>
                    {formatCategory(item.category)}
                  </span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  <span className="font-medium">Reported by: </span>
                  {item.reportedBy}
                </span>
              </div>
            </div>
            
            <div className="space-y-2">
              {item.lostFoundDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    <span className="font-medium">Date Lost/Found: </span>
                    {format(new Date(item.lostFoundDate), "PPp")}
                  </span>
                </div>
              )}
              
              {item.contactPhone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    <span className="font-medium">Contact: </span>
                    {item.contactPhone}
                  </span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Badge 
                  variant={item.status === "open" ? "outline" : "secondary"}
                >
                  {item.status}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            className="sm:w-auto w-full"
          >
            Close
          </Button>
          <Link href={`/items/${item.id}`} className="sm:w-auto w-full">
            <Button
              className="sm:w-auto w-full" 
              onClick={() => setOpen(false)}
            >
              View Full Page
            </Button>
          </Link>
          <Link href={`/chat/${item.id}`} className="sm:w-auto w-full">
            <Button
              variant="default"
              className="gap-2 sm:w-auto w-full"
              onClick={() => setOpen(false)}
            >
              <MessageCircle className="h-4 w-4" />
              Contact
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}