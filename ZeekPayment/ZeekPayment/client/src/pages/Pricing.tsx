import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PaymentProofModal from "@/components/PaymentProofModal";
import { Check } from "lucide-react";

export default function Pricing() {
  const [showPaymentInstructions, setShowPaymentInstructions] = useState(false);
  const [showPaymentProofModal, setShowPaymentProofModal] = useState(false);

  const handleSubscribe = () => {
    setShowPaymentInstructions(true);
  };

  const handleUploadProof = () => {
    setShowPaymentInstructions(false);
    setShowPaymentProofModal(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Get unlimited access to Zeek's advanced features and priority support.
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Free Plan */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-900 mb-2">Free</CardTitle>
            <p className="text-gray-600 mb-4">Perfect for basic inquiries</p>
            <div className="text-4xl font-bold text-gray-900">N$0</div>
            <p className="text-gray-500">Forever</p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-3" />
                <span>5 questions per day</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-3" />
                <span>Basic NUST information</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-3" />
                <span>Standard response time</span>
              </li>
            </ul>
            <Button variant="outline" className="w-full" disabled>
              Current Plan
            </Button>
          </CardContent>
        </Card>
        
        {/* Premium Plan */}
        <Card className="border-2 border-blue-600 relative">
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
            <Badge className="bg-blue-600 text-white">Recommended</Badge>
          </div>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-900 mb-2">Premium</CardTitle>
            <p className="text-gray-600 mb-4">Full access to Zeek's capabilities</p>
            <div className="text-4xl font-bold text-blue-600">N$300</div>
            <p className="text-gray-500">Per month</p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-3" />
                <span>Unlimited questions</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-3" />
                <span>Priority support</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-3" />
                <span>Advanced AI responses</span>
              </li>
              <li className="flex items-center">
                <Check className="h-5 w-5 text-green-500 mr-3" />
                <span>Document upload support</span>
              </li>
            </ul>
            <Button onClick={handleSubscribe} className="w-full bg-blue-600 hover:bg-blue-700">
              Subscribe Now
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Payment Instructions Modal */}
      <Dialog open={showPaymentInstructions} onOpenChange={setShowPaymentInstructions}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment Instructions</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <Card className="bg-gray-50">
              <CardContent className="p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Bank Transfer Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Bank:</span>
                    <span className="font-medium">Bank Windhoek</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Name:</span>
                    <span className="font-medium">Zeek AI Services</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Account Number:</span>
                    <span className="font-medium">8040340404</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-medium text-blue-600">N$300</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Reference:</span>
                    <span className="font-medium">Your Full Name</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                After making payment, upload your proof of payment below:
              </p>
              <Button onClick={handleUploadProof} className="bg-blue-600 hover:bg-blue-700">
                Upload Payment Proof
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Proof Upload Modal */}
      <PaymentProofModal
        isOpen={showPaymentProofModal}
        onClose={() => setShowPaymentProofModal(false)}
      />
    </div>
  );
}
