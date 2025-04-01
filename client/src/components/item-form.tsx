import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertItemSchema, type InsertItem } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  CalendarIcon, 
  Loader2, 
  Smartphone, 
  Calendar as CalendarIcon2,
  MapPin,
  FileText,
  Type,
  Camera,
  Tag
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ItemFormProps {
  onSubmit: (data: InsertItem) => void;
  isSubmitting?: boolean;
  type?: 'lost' | 'found';
}

export default function ItemForm({ onSubmit, isSubmitting, type = 'lost' }: ItemFormProps) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [formProgress, setFormProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(1);
  
  const form = useForm<InsertItem>({
    resolver: zodResolver(insertItemSchema),
    defaultValues: {
      title: "",
      description: "",
      location: "",
      category: "other",
      contactPhone: "",
      type,
      reportedBy: "user", // Will be overridden by actual username in report.tsx
    },
    mode: "onChange"
  });
  
  // Set the type whenever it changes
  useEffect(() => {
    form.setValue("type", type);
  }, [type, form]);

  // Calculate form completion progress
  useEffect(() => {
    const formState = form.getValues();
    const totalFields = 6; // title, description, location, contactPhone, category, lostFoundDate
    let filledFields = 0;
    
    if (formState.title) filledFields++;
    if (formState.description) filledFields++;
    if (formState.location) filledFields++;
    if (formState.contactPhone) filledFields++;
    if (formState.category) filledFields++;
    if (formState.lostFoundDate) filledFields++;
    
    const progress = Math.round((filledFields / totalFields) * 100);
    setFormProgress(progress);
  }, [form.watch()]);

  // Update active step based on user interaction
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'title' || name === 'description') {
        setActiveStep(1);
      } else if (name === 'category' || name === 'location') {
        setActiveStep(2);
      } else if (name === 'lostFoundDate' || name === 'contactPhone') {
        setActiveStep(3);
      } else if (name === 'imageUrl') {
        setActiveStep(4);
      }
    });
    
    return () => subscription.unsubscribe();
  }, [form.watch]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Image size should be less than 5MB",
      });
      return;
    }

    // Check file type
    if (!file.type.startsWith("image/")) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please upload an image file",
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to upload image");
      }

      const { imageUrl } = await res.json();
      form.setValue("imageUrl", imageUrl);

      toast({
        title: "Success",
        description: "Image uploaded successfully",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to upload image",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Form {...form}>
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium">Form Completion</h3>
          <span className="text-sm text-muted-foreground">{formProgress}%</span>
        </div>
        <Progress value={formProgress} className="h-2" />
        
        <div className="flex justify-between mt-2">
          <div className={`text-xs ${activeStep === 1 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>Basic Info</div>
          <div className={`text-xs ${activeStep === 2 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>Details</div>
          <div className={`text-xs ${activeStep === 3 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>Contact</div>
          <div className={`text-xs ${activeStep === 4 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>Image</div>
        </div>
      </div>
      
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className={`space-y-6 ${activeStep === 1 ? 'border-l-2 border-primary pl-4' : ''}`}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Type className="h-4 w-4" />
                          Title
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Lost blue backpack..." {...field} />
                        </FormControl>
                        <FormDescription>
                          A clear, concise title to help others identify the item
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Be specific about the item (brand, color, size)</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Description
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Describe the item in detail..."
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Include unique characteristics or markings
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>The more details you provide, the easier it will be to identify</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className={`space-y-6 ${activeStep === 2 ? 'border-l-2 border-primary pl-4' : ''}`}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Tag className="h-4 w-4" />
                          Category
                        </FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="electronics">Electronics</SelectItem>
                            <SelectItem value="clothing">Clothing</SelectItem>
                            <SelectItem value="jewelry">Jewelry</SelectItem>
                            <SelectItem value="documents">Documents</SelectItem>
                            <SelectItem value="keys">Keys</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Select the category that best matches your item
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Categorizing helps others find your item faster</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Location
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Where was it lost/found?"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Be as specific as possible about the location
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>Include building names, floor numbers, or nearby landmarks</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className={`space-y-6 ${activeStep === 3 ? 'border-l-2 border-primary pl-4' : ''}`}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Smartphone className="h-4 w-4" />
                          Contact Phone
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your contact number"
                            type="tel"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Phone number where you can be reached
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>This will only be shared with authorized personnel</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <FormField
                    control={form.control}
                    name="lostFoundDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel className="flex items-center gap-2">
                          <CalendarIcon2 className="h-4 w-4" />
                          Date Lost/Found
                        </FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                type="button"
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value || undefined}
                              onSelect={(date) => {
                                if (date) {
                                  field.onChange(date);
                                }
                              }}
                              disabled={(date) =>
                                date > new Date() || date < new Date("1900-01-01")
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormDescription>
                          When the item was lost or found
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>The approximate date helps narrow down the search</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className={`space-y-6 ${activeStep === 4 ? 'border-l-2 border-primary pl-4' : ''}`}>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Camera className="h-4 w-4" />
                          Image
                        </FormLabel>
                        <FormControl>
                          <div className="space-y-4">
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              disabled={isUploading}
                            />
                            {field.value && (
                              <div className="aspect-video w-full max-w-sm overflow-hidden rounded-lg border">
                                <img
                                  src={field.value}
                                  alt="Preview"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormDescription>
                          Add a clear photo of the item (optional but recommended)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>A picture dramatically increases the chances of recovery</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className="pt-4 border-t">
          <Button 
            type="submit" 
            disabled={isSubmitting || isUploading}
            className="w-full"
          >
            {isSubmitting || isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isUploading ? "Uploading..." : "Submitting..."}
              </>
            ) : (
              "Submit Report"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}