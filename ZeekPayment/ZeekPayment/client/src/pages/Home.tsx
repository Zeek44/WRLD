import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ChatInterface from "@/components/ChatInterface";
import { GraduationCap, UserPlus, Clock, MessageCircle } from "lucide-react";

export default function Home() {
  const chatSectionRef = useRef<HTMLDivElement>(null);

  const scrollToChat = () => {
    chatSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Meet <span className="text-yellow-400">Zeek</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Your intelligent AI assistant for all NUST-related questions. Get instant answers about admissions, academics, campus life, and more.
            </p>
            <Button
              onClick={scrollToChat}
              size="lg"
              className="bg-yellow-400 text-blue-800 hover:bg-yellow-300 text-lg font-semibold shadow-lg"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              Start Chatting with Zeek
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Zeek?</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Powered by advanced AI and trained on official NUST content to provide accurate, helpful responses.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Academic Information</h3>
              <p className="text-gray-600">
                Get detailed information about programs, courses, requirements, and academic procedures at NUST.
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Admissions Support</h3>
              <p className="text-gray-600">
                Navigate the admission process with guidance on applications, requirements, and deadlines.
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">24/7 Availability</h3>
              <p className="text-gray-600">
                Get instant answers anytime, anywhere. Zeek is always ready to help with your NUST questions.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Chatbot Interface */}
      <div ref={chatSectionRef} className="bg-white border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Chat with Zeek</h2>
            <p className="text-lg text-gray-600">
              Ask any question about NUST and get instant, accurate answers.
            </p>
          </div>
          
          <ChatInterface />
        </div>
      </div>
    </div>
  );
}
