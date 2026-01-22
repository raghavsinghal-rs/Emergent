import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Filter, Search, Star } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: searchParams.get("category") || "",
    search: searchParams.get("search") || "",
    sort: searchParams.get("sort") || "newest",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, [searchParams]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append("category", filters.category);
      if (filters.search) params.append("search", filters.search);
      if (filters.sort) params.append("sort", filters.sort);
      if (filters.minPrice) params.append("min_price", filters.minPrice);
      if (filters.maxPrice) params.append("max_price", filters.maxPrice);

      const response = await axios.get(`${API}/products?${params.toString()}`);
      setProducts(response.data);
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  const categories = ["necklaces", "earrings", "bracelets", "rings"];

  const handleAddToCart = async (product) => {
    // Get existing guest cart or create new
    let guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');
    
    // Check if product already in cart
    const existingIndex = guestCart.findIndex(item => item.product.id === product.id);
    
    if (existingIndex > -1) {
      // Increase quantity
      guestCart[existingIndex].quantity += 1;
      toast.success('Quantity updated in cart!');
    } else {
      // Add new item
      guestCart.push({ product, quantity: 1 });
      toast.success('Added to cart!');
    }
    
    localStorage.setItem('guestCart', JSON.stringify(guestCart));
  };

  return (
    <div className="min-h-screen pt-20" data-testid="products-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight mb-4">
            {filters.category
              ? filters.category.charAt(0).toUpperCase() + filters.category.slice(1)
              : "All Products"}
          </h1>
          <p className="text-base text-gray-600">
            {products.length} {products.length === 1 ? "product" : "products"} found
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full md:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl p-6 shadow-card sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl font-medium">Filters</h2>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="md:hidden"
                  data-testid="toggle-filters-button"
                >
                  <Filter className="w-5 h-5" />
                </button>
              </div>

              <div className={`space-y-6 ${showFilters || "hidden md:block"}`}>
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium mb-2">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search products..."
                      value={filters.search}
                      onChange={(e) => handleFilterChange("search", e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="search-input"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange("category", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    data-testid="category-select"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-sm font-medium mb-2">Sort By</label>
                  <select
                    value={filters.sort}
                    onChange={(e) => handleFilterChange("sort", e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    data-testid="sort-select"
                  >
                    <option value="newest">Newest</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="popular">Most Popular</option>
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium mb-2">Price Range</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange("minPrice", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="min-price-input"
                    />
                    <span className="text-gray-400">-</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      data-testid="max-price-input"
                    />
                  </div>
                </div>

                {/* Clear Filters */}
                <button
                  onClick={() => {
                    setFilters({
                      category: "",
                      search: "",
                      sort: "newest",
                      minPrice: "",
                      maxPrice: "",
                    });
                    setSearchParams({});
                  }}
                  className="w-full py-2 text-sm text-primary hover:bg-primary/5 rounded-lg transition-colors"
                  data-testid="clear-filters-button"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="flex-1">
            {loading ? (
              <div className="text-center py-12" data-testid="loading-indicator">Loading...</div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600">No products found. Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                {products.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="group relative cursor-pointer"
                    data-testid={`product-card-${index}`}
                  >
                    <Link to={`/products/${product.id}`}>
                      <div className="aspect-[3/4] overflow-hidden rounded-lg bg-gray-100">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="mt-4">
                        <h3 className="text-lg font-medium text-gray-900 font-serif">
                          {product.name}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                          {product.description}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-base font-semibold text-primary">
                            ₹{product.price}
                          </p>
                          {product.rating > 0 && (
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 fill-secondary text-secondary" />
                              <span className="text-sm text-gray-600">{product.rating}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </Link>
                    <div className="mt-3 flex space-x-2">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          const checkoutData = {
                            items: [{ product: product, quantity: 1 }],
                            total: product.price
                          };
                          localStorage.setItem('guestCheckout', JSON.stringify(checkoutData));
                          navigate('/checkout');
                        }}
                        className="flex-1 py-2 px-3 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
                      >
                        Buy Now
                      </button>
                      <button
                        onClick={async (e) => {
                          e.preventDefault();
                          const token = localStorage.getItem('token');
                          if (!token) {
                            toast.error('Please login to add to cart');
                            navigate('/login');
                            return;
                          }
                          try {
                            await axios.post(`${API}/cart`, {
                              product_id: product.id,
                              quantity: 1,
                            });
                            toast.success('Added to cart!');
                          } catch (error) {
                            toast.error('Failed to add to cart');
                          }
                        }}
                        className="flex-1 py-2 px-3 rounded-lg border border-primary text-primary text-sm font-medium hover:bg-primary/5 transition-colors"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}