import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Gift, Heart, Sparkles, Package } from "lucide-react";

export default function Gifting() {
  const giftCategories = [
    {
      title: "For Her Birthday",
      image: "https://images.pexels.com/photos/33989223/pexels-photo-33989223.jpeg",
      description: "Make her birthday special with our elegant collection",
      link: "/products"
    },
    {
      title: "Anniversary Gifts",
      image: "https://images.pexels.com/photos/22944863/pexels-photo-22944863.jpeg",
      description: "Celebrate love with timeless jewellery pieces",
      link: "/products"
    },
    {
      title: "Wedding Collection",
      image: "https://images.pexels.com/photos/33989229/pexels-photo-33989229.jpeg",
      description: "Perfect pieces for the big day",
      link: "/products"
    },
    {
      title: "Festival Specials",
      image: "https://images.pexels.com/photos/12194299/pexels-photo-12194299.jpeg",
      description: "Traditional designs for festive celebrations",
      link: "/products"
    }
  ];

  return (
    <div className="min-h-screen pt-20" data-testid="gifting-page">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/33989223/pexels-photo-33989223.jpeg"
            alt="Gift Jewellery"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent"></div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center px-4"
        >
          <Gift className="w-16 h-16 mx-auto mb-4 text-white" />
          <h1 className="font-serif text-5xl md:text-7xl font-medium tracking-tight text-white mb-4">
            Perfect Gifts
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
            Express your love with our exquisite jewellery collection
          </p>
        </motion.div>
      </section>

      {/* Gift Categories */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12">
          <h2 className="font-serif text-4xl md:text-5xl font-normal mb-4">Gift by Occasion</h2>
          <p className="text-base leading-relaxed text-gray-600 max-w-2xl mx-auto">
            Find the perfect piece for every celebration
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {giftCategories.map((category, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative overflow-hidden rounded-xl h-80 cursor-pointer"
            >
              <Link to={category.link}>
                <img
                  src={category.image}
                  alt={category.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <h3 className="font-serif text-3xl font-normal text-white mb-2">
                    {category.title}
                  </h3>
                  <p className="text-white/80 mb-4">{category.description}</p>
                  <span className="text-secondary font-medium group-hover:underline">
                    Explore Collection →
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why Choose Mimosaa for Gifting */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal mb-4">Why Gift Mimosaa?</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center p-8 rounded-xl hover:shadow-hover transition-shadow"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-serif text-2xl font-normal mb-3">Beautiful Packaging</h3>
            <p className="text-gray-600 leading-relaxed">
              Every piece comes in elegant gift packaging, ready to present to your loved ones.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-center p-8 rounded-xl hover:shadow-hover transition-shadow"
          >
            <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="font-serif text-2xl font-normal mb-3">Quality Assured</h3>
            <p className="text-gray-600 leading-relaxed">
              Premium quality imitation jewellery that looks elegant and lasts long.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center p-8 rounded-xl hover:shadow-hover transition-shadow"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-serif text-2xl font-normal mb-3">Thoughtful Choices</h3>
            <p className="text-gray-600 leading-relaxed">
              Curated collection designed to suit every taste and occasion.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal mb-6">
            Start Shopping for Gifts
          </h2>
          <p className="text-base leading-relaxed text-gray-600 mb-8 max-w-2xl mx-auto">
            Browse our complete collection and find the perfect gift
          </p>
          <Link
            to="/products"
            className="inline-flex items-center h-12 px-8 rounded-full bg-primary text-white font-medium tracking-wide hover:scale-105 transition-transform"
          >
            Shop All Products
          </Link>
        </motion.div>
      </section>
    </div>
  );
}