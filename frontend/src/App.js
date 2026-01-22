import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { Toaster } from "./components/ui/sonner";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Wishlist from "./pages/Wishlist";
import Gifting from "./pages/Gifting";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Seed data on first load
    seedData();
    
    // Initial cart count load
    updateCartCount();
    
    // Listen for cart updates
    window.addEventListener('cartUpdated', updateCartCount);
    
    return () => {
      window.removeEventListener('cartUpdated', updateCartCount);
    };
  }, []);

  const seedData = async () => {
    try {
      await axios.post(`${API}/seed`);
    } catch (error) {
      console.log("Data already seeded or error:", error);
    }
  };

  const updateCartCount = async () => {
    try {
      const token = localStorage.getItem("token");
      
      if (token) {
        // Logged in user - fetch from API
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        const response = await axios.get(`${API}/cart`);
        const count = response.data.items.reduce(
          (total, item) => total + item.quantity,
          0
        );
        setCartCount(count);
      } else {
        // Guest user - get from localStorage
        const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        const count = guestCart.reduce((total, item) => total + item.quantity, 0);
        setCartCount(count);
      }
    } catch (error) {
      console.error("Failed to fetch cart count", error);
      // Fallback to guest cart
      const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
      const count = guestCart.reduce((total, item) => total + item.quantity, 0);
      setCartCount(count);
    }
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Navigation cartCount={cartCount} />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/gifting" element={<Gifting />} />
          </Routes>
          <Footer />
          <Toaster position="top-center" richColors />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;