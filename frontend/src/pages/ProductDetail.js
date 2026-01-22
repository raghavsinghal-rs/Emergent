import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Star, Truck, Shield, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    shipping: false,
    returns: false,
    specifications: false,
  });

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    if (user) {
      checkWishlist();
    }
  }, [id, user]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${API}/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error("Failed to fetch product", error);
      toast.error("Product not found");
      navigate("/products");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/reviews/${id}`);
      setReviews(response.data);
    } catch (error) {
      console.error("Failed to fetch reviews", error);
    }
  };

  const checkWishlist = async () => {
    try {
      const response = await axios.get(`${API}/wishlist`);
      const wishlistIds = response.data.products.map((p) => p.id);
      setIsInWishlist(wishlistIds.includes(id));
    } catch (error) {
      console.error("Failed to check wishlist", error);
    }
  };

  const handleAddToCart = async () => {
    if (!token) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }

    try {
      await axios.post(`${API}/cart`, {
        product_id: id,
        quantity: quantity,
      });
      toast.success("Added to cart!");
    } catch (error) {
      console.error("Failed to add to cart", error);
      toast.error("Failed to add to cart");
    }
  };

  const handleBuyNow = () => {
    // Store product for guest checkout
    const checkoutData = {
      items: [{
        product: product,
        quantity: quantity
      }],
      total: product.price * quantity
    };
    localStorage.setItem('guestCheckout', JSON.stringify(checkoutData));
    navigate('/checkout');
  };

  const handleWishlistToggle = async () => {
    if (!token) {
      toast.error("Please login to add to wishlist");
      navigate("/login");
      return;
    }

    try {
      if (isInWishlist) {
        await axios.delete(`${API}/wishlist/${id}`);
        setIsInWishlist(false);
        toast.success("Removed from wishlist");
      } else {
        await axios.post(`${API}/wishlist/${id}`);
        setIsInWishlist(true);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.error("Wishlist error", error);
      toast.error("Failed to update wishlist");
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error("Please login to submit a review");
      navigate("/login");
      return;
    }

    try {
      await axios.post(`${API}/reviews`, {
        product_id: id,
        rating: newReview.rating,
        comment: newReview.comment,
      });
      toast.success("Review submitted!");
      setNewReview({ rating: 5, comment: "" });
      fetchReviews();
      fetchProduct();
    } catch (error) {
      console.error("Failed to submit review", error);
      toast.error("Failed to submit review");
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="min-h-screen pt-20 bg-[#F9F9F7]" data-testid="product-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left Column - Product Images */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            {/* Main Image */}
            <div className="aspect-[4/5] overflow-hidden rounded-xl bg-white shadow-card">
              <img
                src={product.images[selectedImage] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Thumbnail Images */}
            {product.images.length > 1 && (
              <div className="flex space-x-3 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? "border-primary shadow-md"
                        : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right Column - Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* Brand & Category */}
            <div>
              <p className="text-sm text-gray-500 uppercase tracking-wider mb-2">Mimosaa</p>
              <h1 className="font-serif text-3xl md:text-4xl font-normal mb-3" data-testid="product-name">
                {product.name}
              </h1>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? "fill-secondary text-secondary"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  {product.rating} ({product.reviews_count} reviews)
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="border-t border-b border-gray-200 py-4">
              <p className="text-3xl font-semibold text-primary" data-testid="product-price">
                ₹{product.price}
              </p>
            </div>

            {/* Description */}
            <div>
              <p className="text-base leading-relaxed text-gray-600">
                {product.description}
              </p>
            </div>

            {/* Category Pills */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-3">Category</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium capitalize">
                  {product.category}
                </span>
              </div>
            </div>

            {/* Quantity Selector */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-3 block">Quantity</label>
              <div className="flex items-center border border-gray-300 rounded-lg w-fit">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 hover:bg-gray-50 transition-colors"
                  data-testid="decrease-quantity-button"
                >
                  −
                </button>
                <span className="px-6 py-2 border-x border-gray-300 min-w-[60px] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 hover:bg-gray-50 transition-colors"
                  data-testid="increase-quantity-button"
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-full h-14 px-8 rounded-lg bg-black text-white font-medium tracking-wide hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg"
                data-testid="add-to-cart-button"
              >
                ADD TO CART
              </button>
              
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="w-full h-14 px-8 rounded-lg bg-primary text-white font-medium tracking-wide hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg"
                data-testid="buy-now-button"
              >
                BUY NOW
              </button>

              <button
                onClick={handleWishlistToggle}
                className={`w-full h-12 px-6 rounded-lg border-2 font-medium transition-all flex items-center justify-center space-x-2 ${
                  isInWishlist
                    ? "border-primary bg-primary text-white"
                    : "border-gray-300 text-gray-700 hover:border-primary"
                }`}
                data-testid="wishlist-toggle-button"
              >
                <Heart className={`w-5 h-5 ${isInWishlist ? "fill-white" : ""}`} />
                <span>{isInWishlist ? "In Wishlist" : "Add to Wishlist"}</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-4 gap-3 pt-4 border-t border-gray-200">
              <div className="text-center">
                <Truck className="w-6 h-6 mx-auto mb-1 text-primary" />
                <p className="text-xs text-gray-600">Delivery Guaranteed</p>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 mx-auto mb-1 text-primary" />
                <p className="text-xs text-gray-600">Secure Transaction</p>
              </div>
              <div className="text-center">
                <Star className="w-6 h-6 mx-auto mb-1 text-secondary fill-secondary" />
                <p className="text-xs text-gray-600">5 Star Rated</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-6 h-6 mx-auto mb-1 text-primary" />
                <p className="text-xs text-gray-600">Easy Returns</p>
              </div>
            </div>

            {/* Expandable Sections */}
            <div className="space-y-3 pt-4">
              {/* Shipping */}
              <div className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => toggleSection('shipping')}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">Delivery & Shipping 🚚</span>
                  {expandedSections.shipping ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>
                {expandedSections.shipping && (
                  <div className="px-4 pb-4 text-sm text-gray-600 space-y-2">
                    <p>• Free shipping on all orders across India</p>
                    <p>• Delivery within 5-7 business days</p>
                    <p>• Express delivery available in select locations</p>
                  </div>
                )}
              </div>

              {/* Returns */}
              <div className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => toggleSection('returns')}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">Returns & Exchange Policy</span>
                  {expandedSections.returns ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>
                {expandedSections.returns && (
                  <div className="px-4 pb-4 text-sm text-gray-600 space-y-2">
                    <p>• 7-day return policy</p>
                    <p>• Easy returns and exchanges</p>
                    <p>• Original packaging required</p>
                  </div>
                )}
              </div>

              {/* Specifications */}
              <div className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => toggleSection('specifications')}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">Product Specifications</span>
                  {expandedSections.specifications ? (
                    <ChevronUp className="w-5 h-5 text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  )}
                </button>
                {expandedSections.specifications && (
                  <div className="px-4 pb-4 text-sm space-y-2">
                    {product.materials.length > 0 && (
                      <div className="flex justify-between py-1">
                        <span className="text-gray-600">Materials:</span>
                        <span className="font-medium">{product.materials.join(", ")}</span>
                      </div>
                    )}
                    {product.colors.length > 0 && (
                      <div className="flex justify-between py-1">
                        <span className="text-gray-600">Colors:</span>
                        <span className="font-medium">{product.colors.join(", ")}</span>
                      </div>
                    )}
                    <div className="flex justify-between py-1">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium capitalize">{product.category}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-gray-600">Stock:</span>
                      <span className="font-medium">
                        {product.stock > 0 ? "In Stock" : "Out of Stock"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16 border-t border-gray-200 pt-16">
          <h2 className="font-serif text-3xl font-normal mb-8" data-testid="reviews-section">
            Customer Reviews
          </h2>

          {/* Submit Review */}
          {user && (
            <form onSubmit={handleSubmitReview} className="mb-12 bg-white rounded-xl p-6 shadow-card">
              <h3 className="font-serif text-xl mb-4">Write a Review</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Rating</label>
                  <div className="flex space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: star })}
                        className="focus:outline-none"
                        data-testid={`rating-star-${star}`}
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= newReview.rating
                              ? "fill-secondary text-secondary"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Comment</label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) =>
                      setNewReview({ ...newReview, comment: e.target.value })
                    }
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder="Share your experience with this product..."
                    required
                    data-testid="review-comment-input"
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-6 rounded-full bg-primary text-white font-medium hover:scale-105 transition-transform"
                  data-testid="submit-review-button"
                >
                  Submit Review
                </button>
              </div>
            </form>
          )}

          {/* Reviews List */}
          <div className="space-y-6">
            {reviews.length === 0 ? (
              <p className="text-gray-600">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review, index) => (
                <div
                  key={review.id}
                  className="border-b border-gray-200 pb-6"
                  data-testid={`review-${index}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium">{review.user_name}</span>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? "fill-secondary text-secondary"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-600">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}