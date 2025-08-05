import { useAuth, useLogout } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Bot, Home, CreditCard, Mail, User, LogOut } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const logout = useLogout();
  const [location] = useLocation();

  const navigation = [
    { name: "Home", href: "/", icon: Home },
    { name: "Pricing", href: "/pricing", icon: CreditCard },
    { name: "Contact", href: "/contact", icon: Mail },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-nust-blue rounded-lg flex items-center justify-center">
                  <Bot className="text-white text-sm" />
                </div>
                <span className="text-xl font-bold nust-blue">Zeek</span>
                <span className="text-sm text-gray-500 hidden sm:block">NUST AI Assistant</span>
              </Link>
            </div>
            
            <div className="flex items-center space-x-4">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location === item.href;
                return (
                  <Link key={item.name} href={item.href}>
                    <Button
                      variant="ghost"
                      className={`text-gray-700 hover:text-nust-blue px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive ? "nust-blue font-semibold" : ""
                      }`}
                    >
                      <Icon className="h-4 w-4 mr-1" />
                      {item.name}
                    </Button>
                  </Link>
                );
              })}
              
              {isAuthenticated ? (
                <div className="flex items-center space-x-2">
                  <Link href="/dashboard">
                    <Button variant="ghost" className="text-gray-700 hover:text-nust-blue">
                      <User className="h-4 w-4 mr-1" />
                      {user?.fullName || user?.username}
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={() => logout.mutate()}
                    className="text-gray-700 hover:text-red-600"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Link href="/auth">
                  <Button className="bg-nust-blue text-white hover:bg-blue-700">
                    <User className="h-4 w-4 mr-1" />
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>{children}</main>
    </div>
  );
}
