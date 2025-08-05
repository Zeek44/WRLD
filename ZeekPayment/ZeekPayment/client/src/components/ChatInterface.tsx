import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Bot, User, Send } from "lucide-react";
import { chatApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      text: "Hello! I'm Zeek, your NUST AI assistant. I can help you with questions about admissions, academics, campus life, and more. What would you like to know?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const sendMessage = useMutation({
    mutationFn: chatApi.sendMessage,
    onMutate: (question) => {
      // Add user message immediately
      const userMessage: Message = {
        id: Date.now().toString(),
        text: question,
        sender: "user",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setInputValue("");
      setIsTyping(true);
    },
    onSuccess: (response) => {
      setIsTyping(false);
      const botMessage: Message = {
        id: response.messageId,
        text: response.answer,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    },
    onError: (error: Error) => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const question = inputValue.trim();
    if (question) {
      sendMessage.mutate(question);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-sm border border-gray-200">
      {/* Chat Header */}
      <CardHeader className="bg-nust-blue text-white p-4">
        <div className="flex items-center">
          <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
            <Bot className="text-white" />
          </div>
          <div>
            <h3 className="font-semibold">Zeek AI Assistant</h3>
            <p className="text-sm text-blue-100">Online and ready to help</p>
          </div>
        </div>
      </CardHeader>

      {/* Chat Messages */}
      <CardContent className="p-0">
        <div className="h-96 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.sender === "user" ? "justify-end" : ""
              }`}
            >
              {message.sender === "bot" && (
                <div className="w-8 h-8 bg-nust-blue rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="text-white text-xs" />
                </div>
              )}
              <div
                className={`rounded-lg p-3 shadow-sm max-w-xs lg:max-w-md ${
                  message.sender === "user"
                    ? "bg-nust-blue text-white"
                    : "bg-white border border-gray-200"
                }`}
              >
                <p className="text-sm">{message.text}</p>
              </div>
              {message.sender === "user" && (
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="text-gray-600 text-xs" />
                </div>
              )}
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-nust-blue rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="text-white text-xs" />
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-dot"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-dot"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce-dot"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-gray-200">
          <form onSubmit={handleSubmit} className="flex space-x-3">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your question about NUST..."
              className="flex-1"
              disabled={sendMessage.isPending}
            />
            <Button
              type="submit"
              disabled={!inputValue.trim() || sendMessage.isPending}
              className="bg-nust-blue hover:bg-blue-700"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
