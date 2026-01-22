import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowRight, Star, Instagram, MapPin, Calendar } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await axios.get(`${API}/products/featured/list`);
      setFeaturedProducts(response.data);
    } catch (error) {
      console.error("Failed to fetch featured products", error);
    } finally {
      setLoading(false);
    }
  };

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
    
    // Trigger cart update event
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const categories = [
    {
      name: "Necklaces",
      image: "https://images.pexels.com/photos/22944863/pexels-photo-22944863.jpeg",
      span: "col-span-1 md:col-span-6 row-span-2",
    },
    {
      name: "Earrings",
      image: "https://images.pexels.com/photos/33989229/pexels-photo-33989229.jpeg",
      span: "col-span-1 md:col-span-3 row-span-1",
    },
    {
      name: "Rings",
      image: "https://images.pexels.com/photos/94843/pexels-photo-94843.jpeg",
      span: "col-span-1 md:col-span-3 row-span-1",
    },
    {
      name: "Bracelets",
      image: "https://images.pexels.com/photos/12194299/pexels-photo-12194299.jpeg",
      span: "col-span-1 md:col-span-3 row-span-1",
    },
    {
      name: "Cuffs",
      image: "https://images.pexels.com/photos/33989223/pexels-photo-33989223.jpeg",
      span: "col-span-1 md:col-span-3 row-span-1",
    },
  ];

  // Events where Mimosaa was spotted - you can edit these details
  const events = [
    {
      name: "Mumbai Fashion Week 2024",
      location: "Mumbai, India",
      date: "March 2024",
      image: "https://images.pexels.com/photos/33989223/pexels-photo-33989223.jpeg",
      description: "Showcased our exclusive collection at Mumbai's premier fashion event"
    },
    {
      name: "Delhi Jewellery Expo",
      location: "Delhi, India",
      date: "June 2024",
      image: "https://images.pexels.com/photos/22944863/pexels-photo-22944863.jpeg",
      description: "Featured designer pieces at one of India's largest jewellery exhibitions"
    },
    {
      name: "Bangalore Design Festival",
      location: "Bangalore, India",
      date: "September 2024",
      image: "https://images.pexels.com/photos/33989229/pexels-photo-33989229.jpeg",
      description: "Exhibited our latest trendy collection at the design festival"
    }
  ];

  const instagramImages = [
    "https://images.pexels.com/photos/33989223/pexels-photo-33989223.jpeg",
    "https://images.pexels.com/photos/22944863/pexels-photo-22944863.jpeg",
    "https://images.pexels.com/photos/33989229/pexels-photo-33989229.jpeg",
    "https://images.pexels.com/photos/12194299/pexels-photo-12194299.jpeg",
  ];

  return (
    <div className="min-h-screen">
      {/* Announcement Bar */}
      <div className="bg-primary text-white py-3 overflow-hidden fixed top-0 left-0 right-0 z-50 shadow-md">
        <div className="animate-scroll whitespace-nowrap">
          <span className="inline-block px-8 text-sm font-medium">
            ✨ Free Shipping on All Orders | Extra 5% Off on Prepaid Orders | Shop Now & Save Big!
          </span>
          <span className="inline-block px-8 text-sm font-medium">
            ✨ Free Shipping on All Orders | Extra 5% Off on Prepaid Orders | Shop Now & Save Big!
          </span>
          <span className="inline-block px-8 text-sm font-medium">
            ✨ Free Shipping on All Orders | Extra 5% Off on Prepaid Orders | Shop Now & Save Big!
          </span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden mt-32" data-testid="hero-section">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/33989223/pexels-photo-33989223.jpeg"
            alt="Elegant jewelry"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative z-10 text-center px-4 max-w-4xl"
        >
          <h1 className="font-serif text-5xl md:text-7xl font-medium tracking-tight leading-tight text-white mb-6">
            Elegance Redefined
          </h1>
          <p className="text-lg md:text-xl leading-relaxed text-white/90 mb-8">
            Discover exquisite imitation jewellery crafted for the modern woman
          </p>
          <Link
            to="/products"
            className="inline-flex items-center h-12 px-8 rounded-full bg-primary text-white font-medium tracking-wide hover:scale-105 transition-transform"
            data-testid="shop-now-button"
          >
            Shop Now
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </motion.div>
      </section>

      {/* Categories Bento Grid */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" data-testid="categories-section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal tracking-tight mb-4">
            Shop by Category
          </h2>
          <p className="text-base leading-relaxed text-gray-600 max-w-2xl mx-auto">
            Explore our curated collections of necklaces, earrings, bracelets, and rings
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 h-auto md:h-[600px]">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`${category.span} group relative overflow-hidden rounded-xl cursor-pointer`}
              data-testid={`category-card-${category.name.toLowerCase()}`}
            >
              <Link to={`/products?category=${category.name.toLowerCase()}`}>
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="font-serif text-2xl md:text-3xl font-normal text-white mb-2">
                    {category.name}
                  </h3>
                  <span className="text-sm text-white/80 flex items-center group-hover:text-secondary transition-colors">
                    Explore Collection
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-white" data-testid="featured-products-section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal tracking-tight mb-4">
            Featured Collection
          </h2>
          <p className="text-base leading-relaxed text-gray-600">
            Handpicked pieces for you
          </p>
        </motion.div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
            {featuredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative cursor-pointer"
                data-testid={`featured-product-${index}`}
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
                    onClick={(e) => {
                      e.preventDefault();
                      handleAddToCart(product);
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

        <div className="text-center mt-12">
          <Link
            to="/products"
            className="inline-flex items-center h-12 px-8 rounded-full bg-transparent border border-primary text-primary font-medium tracking-wide hover:bg-primary/5 transition-colors"
            data-testid="view-all-button"
          >
            View All Products
          </Link>
        </div>
      </section>

      {/* Mimosaa is Spotted At Section */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" data-testid="events-section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal tracking-tight mb-4">
            Mimosaa is Spotted At
          </h2>
          <p className="text-base leading-relaxed text-gray-600 max-w-2xl mx-auto">
            Showcasing elegance at premier events across India
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {events.map((event, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-xl overflow-hidden shadow-card hover:shadow-hover transition-shadow"
              data-testid={`event-${index}`}
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={event.image}
                  alt={event.name}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-2xl font-normal mb-3">{event.name}</h3>
                <div className="flex items-center text-sm text-gray-600 mb-2">
                  <MapPin className="w-4 h-4 mr-2 text-primary" />
                  <span>{event.location}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600 mb-4">
                  <Calendar className="w-4 h-4 mr-2 text-primary" />
                  <span>{event.date}</span>
                </div>
                <p className="text-gray-600 leading-relaxed">{event.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Instagram Feed */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" data-testid="instagram-section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Instagram className="w-6 h-6 text-primary" />
            <h2 className="font-serif text-4xl md:text-5xl font-normal tracking-tight">
              @mimosaa.in
            </h2>
          </div>
          <p className="text-base leading-relaxed text-gray-600">
            Follow us for daily inspiration
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {instagramImages.map((image, index) => (
            <motion.a
              key={index}
              href="https://instagram.com/mimosaa.in"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="aspect-square overflow-hidden rounded-lg group relative"
              data-testid={`instagram-image-${index}`}
            >
              <img
                src={image}
                alt={`Instagram post ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                <Instagram className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </motion.a>
          ))}
        </div>
      </section>
    </div>
  );
}