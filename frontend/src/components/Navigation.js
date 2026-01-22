import { ShoppingCart, Heart, Search, User, LogOut, Package } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useState, useEffect } from "react";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Navigation({ cartCount = 0 }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      fetchWishlistCount();
    }
    
    // Update cart count from guest cart if not logged in
    const updateCartCount = () => {
      const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
      const count = guestCart.reduce((total, item) => total + item.quantity, 0);
      // You can emit a custom event or use a state management solution
      // For now, we'll just let the parent component handle it
    };
    
    window.addEventListener('storage', updateCartCount);
    return () => window.removeEventListener('storage', updateCartCount);
  }, [user]);

  const fetchWishlistCount = async () => {
    try {
      const response = await axios.get(`${API}/wishlist`);
      setWishlistCount(response.data.products?.length || 0);
    } catch (error) {
      console.error("Failed to fetch wishlist", error);
    }
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate("/");
  };

  return (
    <nav
      className={`fixed top-12 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm"
          : "bg-white/90 backdrop-blur-sm"
      }`}
      data-testid="main-navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center" data-testid="logo-link">
            <img
              src="https://customer-assets.emergentagent.com/job_b938b58b-9b95-4ad3-8e44-79c2720c38fa/artifacts/igxpsds5_Screenshot%202026-01-21%20at%209.20.30%E2%80%AFPM.png"
              alt="Mimosaa Logo"
              className="h-10 w-auto"
            />
          </Link>

          {/* Center Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/products"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-products-link"
            >
              Shop
            </Link>
            <Link
              to="/products?category=necklaces"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-necklaces-link"
            >
              Necklaces
            </Link>
            <Link
              to="/products?category=earrings"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-earrings-link"
            >
              Earrings
            </Link>
            <Link
              to="/products?category=bracelets"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-bracelets-link"
            >
              Bracelets
            </Link>
            <Link
              to="/products?category=rings"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-rings-link"
            >
              Rings
            </Link>
            <Link
              to="/gifting"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-gifting-link"
            >
              Gifting
            </Link>
            <Link
              to="/about"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-about-link"
            >
              About
            </Link>
            <Link
              to="/contact"
              className="text-sm font-medium tracking-wide hover:text-primary transition-colors"
              data-testid="nav-contact-link"
            >
              Contact
            </Link>
          </div>

          {/* Right Icons */}
          <div className="flex items-center space-x-4">
            <Link
              to="/products"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              data-testid="search-icon-link"
            >
              <Search className="w-5 h-5" />
            </Link>
            
            {user ? (
              <>
                <Link
                  to="/wishlist"
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors relative"
                  data-testid="wishlist-icon-link"
                >
                  <Heart className="w-5 h-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/cart"
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors relative"
                  data-testid="cart-icon-link"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    data-testid="user-menu-button"
                  >
                    <User className="w-5 h-5" />
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-2">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-sm hover:bg-gray-50"
                        onClick={() => setShowUserMenu(false)}
                        data-testid="profile-menu-link"
                      >
                        <Package className="w-4 h-4 mr-2" />
                        My Orders
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-50 text-left"
                        data-testid="logout-button"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/cart"
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors relative"
                  data-testid="cart-icon-link"
                >
                  <ShoppingCart className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-2 rounded-full bg-primary text-white font-medium text-sm hover:scale-105 transition-transform"
                  data-testid="login-button"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}