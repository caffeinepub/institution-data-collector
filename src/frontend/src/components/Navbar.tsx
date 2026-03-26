import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useCartDrawer } from "@/context/CartDrawerContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useIsCallerAdmin } from "@/hooks/useQueries";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  LogIn,
  LogOut,
  Menu,
  Package,
  Shield,
  ShoppingCart,
  X,
} from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const { totalItems } = useCart();
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const { data: isAdmin } = useIsCallerAdmin();
  const qc = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openDrawer } = useCartDrawer();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      qc.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        if (error.message === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <Package className="w-6 h-6 text-primary" />
            <span className="font-display text-xl font-semibold tracking-tight text-foreground">
              Maison<span className="text-primary">Co.</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="nav.link"
            >
              Shop
            </Link>
            {isAdmin && (
              <Link
                to="/admin/products"
                className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                data-ocid="nav.admin_link"
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="relative"
              onClick={openDrawer}
              data-ocid="nav.cart_button"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground">
                  {totalItems}
                </Badge>
              )}
            </Button>

            <Button
              variant={isAuthenticated ? "outline" : "default"}
              size="sm"
              onClick={handleAuth}
              disabled={isLoggingIn}
              className="hidden md:flex"
              data-ocid={
                isAuthenticated ? "nav.logout_button" : "nav.login_button"
              }
            >
              {isLoggingIn ? (
                "Logging in..."
              ) : isAuthenticated ? (
                <>
                  <LogOut className="w-4 h-4 mr-1.5" />
                  Logout
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-1.5" />
                  Login
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border py-4 space-y-3 animate-fade-in">
            <Link
              to="/"
              className="block text-sm font-medium py-2"
              onClick={() => setMobileOpen(false)}
            >
              Shop
            </Link>
            {isAdmin && (
              <Link
                to="/admin/products"
                className="flex items-center gap-1.5 text-sm font-medium text-primary py-2"
                onClick={() => setMobileOpen(false)}
                data-ocid="nav.admin_link"
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </Link>
            )}
            <Button
              variant={isAuthenticated ? "outline" : "default"}
              size="sm"
              onClick={() => {
                handleAuth();
                setMobileOpen(false);
              }}
              disabled={isLoggingIn}
              className="w-full"
              data-ocid={
                isAuthenticated ? "nav.logout_button" : "nav.login_button"
              }
            >
              {isLoggingIn
                ? "Logging in..."
                : isAuthenticated
                  ? "Logout"
                  : "Login"}
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
