import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Cart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    // Check for guest cart first
    const guestCart = localStorage.getItem('guestCart');
    
    if (guestCart) {
      // Load guest cart
      const items = JSON.parse(guestCart);
      setCart({ items });
      setIsGuest(true);
      setLoading(false);
    } else if (user) {
      // Logged in user - fetch cart from API
      fetchCart();
    } else {
      // No cart at all
      setLoading(false);
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      const response = await axios.get(`${API}/cart`);
      setCart(response.data);
    } catch (error) {
      console.error("Failed to fetch cart", error);
      toast.error("Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      if (isGuest) {
        // Update guest cart in localStorage
        let guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        const itemIndex = guestCart.findIndex(item => item.product.id === productId);
        
        if (itemIndex > -1) {
          if (quantity <= 0) {
            guestCart.splice(itemIndex, 1);
          } else {
            guestCart[itemIndex].quantity = quantity;
          }
          localStorage.setItem('guestCart', JSON.stringify(guestCart));
          setCart({ items: guestCart });
          // Trigger cart update event
          window.dispatchEvent(new Event('cartUpdated'));
        }
      } else {
        await axios.put(`${API}/cart/${productId}?quantity=${quantity}`);
        fetchCart();
        // Trigger cart update event
        window.dispatchEvent(new Event('cartUpdated'));
      }
    } catch (error) {
      console.error("Failed to update cart", error);
      toast.error("Failed to update cart");
    }
  };

  const removeItem = async (productId) => {
    try {
      if (isGuest) {
        // Remove from guest cart
        let guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        guestCart = guestCart.filter(item => item.product.id !== productId);
        localStorage.setItem('guestCart', JSON.stringify(guestCart));
        setCart({ items: guestCart });
        toast.success("Item removed from cart");
        // Trigger cart update event
        window.dispatchEvent(new Event('cartUpdated'));
      } else {
        await axios.delete(`${API}/cart/${productId}`);
        toast.success("Item removed from cart");
        fetchCart();
        // Trigger cart update event
        window.dispatchEvent(new Event('cartUpdated'));
      }
    } catch (error) {
      console.error("Failed to remove item", error);
      toast.error("Failed to remove item");
    }
  };

  const calculateTotal = () => {
    return cart.items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen pt-20" data-testid="empty-cart">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-16">
            <ShoppingBag className="w-24 h-24 mx-auto text-gray-300 mb-6" />
            <h2 className="font-serif text-3xl font-normal mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">Add some beautiful jewellery to your cart!</p>
            <Link
              to="/products"
              className="inline-flex items-center h-12 px-8 rounded-full bg-primary text-white font-medium tracking-wide hover:scale-105 transition-transform"
              data-testid="continue-shopping-button"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50" data-testid="cart-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-4xl md:text-5xl font-normal mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item, index) => (
              <motion.div
                key={item.product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-xl p-6 shadow-card"
                data-testid={`cart-item-${index}`}
              >
                <div className="flex space-x-4">
                  <Link to={`/products/${item.product.id}`} className="flex-shrink-0">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  </Link>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div>
                        <Link
                          to={`/products/${item.product.id}`}
                          className="font-serif text-lg font-medium hover:text-primary"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-sm text-gray-500 capitalize">
                          {item.product.category}
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.product.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        data-testid={`remove-item-${index}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-gray-200 rounded-lg">
                        <button
                          onClick={() =>
                            updateQuantity(item.product.id, Math.max(1, item.quantity - 1))
                          }
                          className="px-3 py-1 hover:bg-gray-50"
                          data-testid={`decrease-quantity-${index}`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 py-1 border-x border-gray-200">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="px-3 py-1 hover:bg-gray-50"
                          data-testid={`increase-quantity-${index}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-lg font-semibold text-primary">
                        ₹{item.product.price * item.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-card sticky top-24">
              <h2 className="font-serif text-2xl font-normal mb-6">Order Summary</h2>
              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{calculateTotal()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium text-secondary">Free</span>
                </div>
              </div>
              <div className="flex justify-between mb-6">
                <span className="text-lg font-medium">Total</span>
                <span className="text-2xl font-semibold text-primary" data-testid="cart-total">
                  ₹{calculateTotal()}
                </span>
              </div>
              <Link
                to="/checkout"
                className="block w-full h-12 rounded-full bg-primary text-white font-medium tracking-wide hover:scale-105 transition-transform text-center leading-[3rem]"
                data-testid="checkout-button"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/products"
                className="block w-full h-12 rounded-full bg-transparent border border-primary text-primary font-medium tracking-wide hover:bg-primary/5 transition-colors text-center leading-[3rem] mt-3"
                data-testid="continue-shopping-link"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}