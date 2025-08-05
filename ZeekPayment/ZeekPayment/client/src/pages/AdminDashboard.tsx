import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { 
  Shield, 
  Users, 
  MessageCircle, 
  CreditCard, 
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  Crown,
  Star
} from "lucide-react";
import { Link } from "wouter";
import { adminApi, paymentApi, contactApi, chatApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: adminApi.getStats,
    enabled: isAdmin,
  });

  const { data: users } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: adminApi.getUsers,
    enabled: isAdmin,
  });

  const { data: paymentProofs } = useQuery({
    queryKey: ["/api/payment/proofs"],
    queryFn: paymentApi.getProofs,
    enabled: isAdmin,
  });

  const { data: contactMessages } = useQuery({
    queryKey: ["/api/contact/messages"],
    queryFn: contactApi.getMessages,
    enabled: isAdmin,
  });

  const { data: chatHistory } = useQuery({
    queryKey: ["/api/chat/history"],
    queryFn: chatApi.getHistory,
    enabled: isAdmin,
  });

  const updatePremiumStatus = useMutation({
    mutationFn: ({ userId, isPremium }: { userId: string; isPremium: boolean }) =>
      adminApi.updateUserPremiumStatus(userId, isPremium),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User premium status updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update user premium status",
        variant: "destructive",
      });
    },
  });

  const handlePaymentStatusUpdate = async (id: string, status: string) => {
    try {
      await paymentApi.updateStatus(id, status);
      toast({
        title: "Success",
        description: `Payment ${status} successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payment/proofs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update payment status",
        variant: "destructive",
      });
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p>Admin access required.</p>
        <Link href="/auth">
          <Button className="mt-4">Go to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Card className="mb-8">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Admin Dashboard</CardTitle>
          <p className="text-gray-600">Manage Zeek platform</p>
        </CardHeader>
        
        <CardContent>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-blue-50">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {stats?.totalUsers || 0}
                </div>
                <div className="text-sm text-gray-600">Total Users</div>
              </CardContent>
            </Card>
            
            <Card className="bg-green-50">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">
                  {stats?.totalQuestions || 0}
                </div>
                <div className="text-sm text-gray-600">Questions Asked</div>
              </CardContent>
            </Card>
            
            <Card className="bg-yellow-50">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {stats?.premiumUsers || 0}
                </div>
                <div className="text-sm text-gray-600">Premium Users</div>
              </CardContent>
            </Card>
            
            <Card className="bg-purple-50">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {stats?.pendingPayments || 0}
                </div>
                <div className="text-sm text-gray-600">Pending Payments</div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for different admin views */}
          <Tabs defaultValue="users" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="users">
                <Users className="h-4 w-4 mr-2" />
                Users
              </TabsTrigger>
              <TabsTrigger value="payments">
                <CreditCard className="h-4 w-4 mr-2" />
                Payments
              </TabsTrigger>
              <TabsTrigger value="messages">
                <Mail className="h-4 w-4 mr-2" />
                Messages
              </TabsTrigger>
              <TabsTrigger value="chat">
                <MessageCircle className="h-4 w-4 mr-2" />
                Chat History
              </TabsTrigger>
            </TabsList>
            
            {/* Users Tab */}
            <TabsContent value="users" className="space-y-4">
              <h3 className="text-lg font-semibold">User Management</h3>
              {users && users.length > 0 ? (
                <div className="space-y-2">
                  {users.map((user: any) => (
                    <Card key={user.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <div className="flex-1">
                            <p className="font-medium">{user.fullName || user.username}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Badge variant={user.role === "admin" ? "destructive" : "secondary"}>
                              {user.role}
                            </Badge>
                            {user.role !== "admin" && (
                              <div className="flex items-center space-x-2">
                                <Crown className="h-4 w-4 text-yellow-500" />
                                <Switch
                                  checked={user.isPremium}
                                  onCheckedChange={(checked) =>
                                    updatePremiumStatus.mutate({ userId: user.id, isPremium: checked })
                                  }
                                  disabled={updatePremiumStatus.isPending}
                                />
                                <span className="text-sm text-gray-600">
                                  {user.isPremium ? "Premium" : "Free"}
                                </span>
                              </div>
                            )}
                            {user.isPremium && (
                              <Badge className="bg-yellow-500">
                                <Star className="h-3 w-3 mr-1" />
                                Premium
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No users found.</p>
              )}
            </TabsContent>
            
            {/* Payments Tab */}
            <TabsContent value="payments" className="space-y-4">
              <h3 className="text-lg font-semibold">Payment Verification</h3>
              {paymentProofs && paymentProofs.length > 0 ? (
                <div className="space-y-4">
                  {paymentProofs.map((proof: any) => (
                    <Card key={proof.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium">{proof.name}</p>
                            <p className="text-sm text-gray-600">{proof.email}</p>
                            <p className="text-sm text-gray-500">File: {proof.fileName}</p>
                            <p className="text-xs text-gray-400">
                              {new Date(proof.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge 
                              variant={
                                proof.status === "approved" ? "default" :
                                proof.status === "rejected" ? "destructive" : "secondary"
                              }
                            >
                              {proof.status === "approved" && <CheckCircle className="h-3 w-3 mr-1" />}
                              {proof.status === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                              {proof.status === "pending" && <Clock className="h-3 w-3 mr-1" />}
                              {proof.status}
                            </Badge>
                            {proof.status === "pending" && (
                              <div className="space-x-1">
                                <Button
                                  size="sm"
                                  onClick={() => handlePaymentStatusUpdate(proof.id, "approved")}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handlePaymentStatusUpdate(proof.id, "rejected")}
                                >
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No payment proofs submitted.</p>
              )}
            </TabsContent>
            
            {/* Messages Tab */}
            <TabsContent value="messages" className="space-y-4">
              <h3 className="text-lg font-semibold">Contact Messages</h3>
              {contactMessages && contactMessages.length > 0 ? (
                <div className="space-y-4">
                  {contactMessages.map((message: any) => (
                    <Card key={message.id}>
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{message.name}</p>
                              <p className="text-sm text-gray-600">{message.email}</p>
                            </div>
                            <p className="text-xs text-gray-400">
                              {new Date(message.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded">
                            {message.message}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No contact messages received.</p>
              )}
            </TabsContent>
            
            {/* Chat History Tab */}
            <TabsContent value="chat" className="space-y-4">
              <h3 className="text-lg font-semibold">Chat History</h3>
              {chatHistory && chatHistory.length > 0 ? (
                <div className="space-y-4">
                  {chatHistory.map((chat: any) => (
                    <Card key={chat.id}>
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">Question:</p>
                              <p className="text-sm text-gray-700 bg-blue-50 p-2 rounded">{chat.question}</p>
                            </div>
                            <p className="text-xs text-gray-400 ml-4">
                              {new Date(chat.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">Answer:</p>
                            <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">{chat.answer}</p>
                          </div>
                          {chat.userId && (
                            <p className="text-xs text-gray-500">User ID: {chat.userId}</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No chat messages found.</p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
