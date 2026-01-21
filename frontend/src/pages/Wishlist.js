import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Wishlist() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState({ products: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchWishlist();
  }, [user]);

  const fetchWishlist = async () => {
    try {
      const response = await axios.get(`${API}/wishlist`);
      setWishlist(response.data);
    } catch (error) {
      console.error("Failed to fetch wishlist", error);
      toast.error("Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      await axios.delete(`${API}/wishlist/${productId}`);
      toast.success("Removed from wishlist");
      fetchWishlist();
    } catch (error) {
      console.error("Failed to remove from wishlist", error);
      toast.error("Failed to remove from wishlist");
    }
  };

  const addToCart = async (productId) => {
    try {
      await axios.post(`${API}/cart`, {
        product_id: productId,
        quantity: 1,
      });
      toast.success("Added to cart!");
    } catch (error) {
      console.error("Failed to add to cart", error);
      toast.error("Failed to add to cart");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (wishlist.products.length === 0) {
    return (
      <div className="min-h-screen pt-20" data-testid="empty-wishlist">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-16">
            <Heart className="w-24 h-24 mx-auto text-gray-300 mb-6" />
            <h2 className="font-serif text-3xl font-normal mb-4">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8">Save your favorite items here!</p>
            <Link
              to="/products"
              className="inline-flex items-center h-12 px-8 rounded-full bg-primary text-white font-medium tracking-wide hover:scale-105 transition-transform"
              data-testid="browse-products-button"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50" data-testid="wishlist-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-serif text-4xl md:text-5xl font-normal mb-8">My Wishlist</h1>
        <p className="text-gray-600 mb-8">{wishlist.products.length} items</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
          {wishlist.products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="group relative"
              data-testid={`wishlist-item-${index}`}
            >
              <div className="aspect-[3/4] overflow-hidden rounded-lg bg-gray-100 relative">
                <Link to={`/products/${product.id}`}>
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                  />
                </Link>
                <button
                  onClick={() => removeFromWishlist(product.id)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow-md transition-colors"
                  data-testid={`remove-wishlist-${index}`}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
              <div className="mt-4">
                <Link to={`/products/${product.id}`}>
                  <h3 className="text-lg font-medium text-gray-900 font-serif hover:text-primary">
                    {product.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-base font-semibold text-primary">₹{product.price}</p>
                  <button
                    onClick={() => addToCart(product.id)}
                    className="p-2 rounded-full bg-primary/10 hover:bg-primary hover:text-white text-primary transition-colors"
                    data-testid={`add-to-cart-${index}`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}