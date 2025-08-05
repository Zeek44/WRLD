import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, MessageCircle, Star, Crown } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p>Please log in to access your dashboard.</p>
        <Link href="/auth">
          <Button className="mt-4">Go to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Card>
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Welcome, {user.fullName || user.username}!
          </CardTitle>
          <p className="text-gray-600">Manage your Zeek account</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Account Status */}
          <Card className="bg-gray-50">
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-900">Account Status</h3>
                  <p className="text-sm text-gray-600">
                    {user.isPremium ? "Premium Member" : "Free Member"}
                  </p>
                </div>
                <Badge className={user.isPremium ? "bg-green-500" : "bg-gray-500"}>
                  {user.isPremium ? (
                    <>
                      <Crown className="h-3 w-3 mr-1" />
                      Premium
                    </>
                  ) : (
                    "Free"
                  )}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Usage Stats */}
          <Card className="bg-gray-50">
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-900">Questions Asked</h3>
                  <p className="text-sm text-gray-600">This month</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">-</div>
                  <p className="text-xs text-gray-500">
                    {user.isPremium ? "Unlimited" : "5 per day"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Info */}
          <Card className="bg-gray-50">
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Username:</span>
                <span className="font-medium">{user.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="font-medium">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Member since:</span>
                <span className="font-medium">
                  Recently joined
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Link href="/">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                <MessageCircle className="mr-2 h-4 w-4" />
                Start Chatting with Zeek
              </Button>
            </Link>
            
            {!user.isPremium && (
              <Link href="/pricing">
                <Button variant="outline" className="w-full">
                  <Star className="mr-2 h-4 w-4" />
                  Upgrade to Premium
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
