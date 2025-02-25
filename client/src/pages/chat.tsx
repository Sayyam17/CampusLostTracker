import { useEffect, useRef, useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type Item, type Message, type InsertMessage } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import ChatMessage from "@/components/chat-message";
import { Send } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Chat() {
  const { itemId } = useParams();
  const { toast } = useToast();
  const messageEndRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);

  // In a real app, this would come from auth
  const currentUser = "user1";

  // Query item details
  const { data: item } = useQuery<Item>({
    queryKey: [`/api/items/${itemId}`],
  });

  // Query message history
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: [`/api/items/${itemId}/messages`],
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: InsertMessage) => {
      const res = await apiRequest("POST", "/api/messages", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: [`/api/items/${itemId}/messages`] 
      });
      setMessage("");
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error sending message",
        description: error.message,
      });
    },
  });

  // WebSocket setup
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'register',
        username: currentUser
      }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message' && data.message.itemId === parseInt(itemId!)) {
        queryClient.invalidateQueries({ 
          queryKey: [`/api/items/${itemId}/messages`] 
        });
      }
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [itemId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!item) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold">Item not found</h2>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const receiver = item.reportedBy === currentUser 
      ? "admin" // In a real app, this would be the actual recipient
      : item.reportedBy;

    sendMessageMutation.mutate({
      itemId: parseInt(itemId!),
      content: message,
      sender: currentUser,
      receiver
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="h-[calc(100vh-12rem)]">
        <div className="border-b p-4">
          <h2 className="text-xl font-semibold">{item.title}</h2>
          <p className="text-sm text-muted-foreground">
            Chatting with {item.reportedBy}
          </p>
        </div>

        <div className="flex flex-col h-[calc(100%-8rem)]">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  isCurrentUser={msg.sender === currentUser}
                />
              ))}
              <div ref={messageEndRef} />
            </div>
          </ScrollArea>

          <CardContent className="border-t p-4">
            <form onSubmit={handleSubmit} className="flex gap-4">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1"
              />
              <Button 
                type="submit" 
                disabled={sendMessageMutation.isPending || !message.trim()}
              >
                <Send className="h-4 w-4" />
                <span className="sr-only">Send message</span>
              </Button>
            </form>
          </CardContent>
        </div>
      </Card>
    </div>
  );
}
