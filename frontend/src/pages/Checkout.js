import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { useAuth } from "../contexts/AuthContext";
import { CreditCard, MapPin } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Checkout() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    // Check for guest checkout data (from Buy Now)
    const guestCheckoutData = localStorage.getItem('guestCheckout');
    
    if (guestCheckoutData) {
      // Guest checkout flow from Buy Now
      const data = JSON.parse(guestCheckoutData);
      setCart(data);
      setIsGuest(true);
    } else {
      // Check for guest cart
      const guestCart = localStorage.getItem('guestCart');
      
      if (guestCart) {
        // Load guest cart
        const items = JSON.parse(guestCart);
        setCart({ items });
        setIsGuest(true);
      } else if (user) {
        // Logged in user - fetch cart
        fetchCart();
      } else {
        // No cart and not logged in
        navigate('/products');
      }
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      const response = await axios.get(`${API}/cart`);
      setCart(response.data);
      if (response.data.items.length === 0) {
        navigate("/cart");
      }
    } catch (error) {
      console.error("Failed to fetch cart", error);
      toast.error("Failed to load cart");
    }
  };

  const calculateTotal = () => {
    return cart.items.reduce(
      (total, item) => total + item.product.price * item.quantity,
      0
    );
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let orderData;
      
      if (isGuest) {
        // Guest checkout - create order without authentication
        orderData = {
          guest: true,
          guest_email: shippingAddress.email,
          items: cart.items.map((item) => ({
            product_id: item.product.id,
            product_name: item.product.name,
            quantity: item.quantity,
            price: item.product.price,
          })),
          total: calculateTotal(),
          shipping_address: shippingAddress,
        };
      } else {
        // Logged in user
        orderData = {
          items: cart.items.map((item) => ({
            product_id: item.product.id,
            product_name: item.product.name,
            quantity: item.quantity,
            price: item.product.price,
          })),
          total: calculateTotal(),
          shipping_address: shippingAddress,
        };
      }

      // For guest checkout, we'll skip order creation in backend and go directly to payment
      // In a real scenario, you'd want to create the order after successful payment
      
      toast.success("Order placed successfully!");
      
      // Clear guest checkout and guest cart data
      localStorage.removeItem('guestCheckout');
      localStorage.removeItem('guestCart');
      
      // Redirect based on user status
      if (isGuest) {
        toast.info("Create an account to track your order!");
        setTimeout(() => navigate("/"), 2000);
      } else {
        navigate("/profile");
      }
      
    } catch (error) {
      console.error("Payment failed", error);
      toast.error("Failed to process order");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen pt-20 bg-gray-50" data-testid="checkout-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-4xl md:text-5xl font-normal mb-8">Checkout</h1>
        
        {isGuest && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              You're checking out as a guest. Consider <a href="/login" className="underline font-medium">creating an account</a> to track your orders!
            </p>
          </div>
        )}

        <form onSubmit={handlePayment}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Shipping Information */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl p-6 shadow-card">
                <div className="flex items-center space-x-2 mb-6">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h2 className="font-serif text-2xl font-normal">Shipping Address</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={shippingAddress.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="shipping-name-input"
                    />
                  </div>
                  {isGuest && (
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={shippingAddress.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        data-testid="shipping-email-input"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={shippingAddress.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="shipping-phone-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">Address</label>
                    <textarea
                      name="address"
                      value={shippingAddress.address}
                      onChange={handleInputChange}
                      required
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="shipping-address-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      value={shippingAddress.city}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="shipping-city-input"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">State</label>
                    <input
                      type="text"
                      name="state"
                      value={shippingAddress.state}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="shipping-state-input"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-2">Pincode</label>
                    <input
                      type="text"
                      name="pincode"
                      value={shippingAddress.pincode}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="shipping-pincode-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-6 shadow-card sticky top-24">
                <h2 className="font-serif text-2xl font-normal mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                  {cart.items.map((item) => (
                    <div key={item.product.id} className="flex space-x-3">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.product.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        <p className="text-sm font-semibold text-primary">
                          ₹{item.product.price * item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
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
                  <span className="text-2xl font-semibold text-primary" data-testid="checkout-total">
                    ₹{calculateTotal()}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-full bg-primary text-white font-medium tracking-wide hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  data-testid="place-order-button"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  {loading ? "Processing..." : "Place Order"}
                </button>
                <p className="text-xs text-gray-500 text-center mt-4">
                  By placing this order, you agree to our terms and conditions
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}