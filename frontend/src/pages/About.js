import { motion } from "framer-motion";
import { Heart, Sparkles, Shield } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen pt-20" data-testid="about-page">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/33989223/pexels-photo-33989223.jpeg"
            alt="Mimosaa Jewelry"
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
          <h1 className="font-serif text-5xl md:text-7xl font-medium tracking-tight text-white mb-4">
            About Mimosaa
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto">
            Crafting elegance for every woman
          </p>
        </motion.div>
      </section>

      {/* Story Section */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal mb-6">Our Story</h2>
          <div className="space-y-4 text-base leading-relaxed text-gray-600">
            <p>
              Mimosaa is more than just a jewellery brand – it's a celebration of every woman's
              unique style and personality. Founded with a passion for creating accessible luxury,
              we believe that every woman deserves to feel special, confident, and beautiful.
            </p>
            <p>
              Our carefully curated collection of imitation jewellery combines timeless elegance
              with contemporary design, making it perfect for any occasion – from daily wear to
              special celebrations. Each piece is crafted with attention to detail and quality,
              ensuring you look and feel your best.
            </p>
            <p>
              At Mimosaa, we're committed to making fashion jewellery that's not just beautiful,
              but also affordable and sustainable. We believe in empowering women through style,
              one piece at a time.
            </p>
          </div>
        </motion.div>
      </section>

      {/* Values Section */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl md:text-5xl font-normal mb-4">Our Values</h2>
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
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-serif text-2xl font-normal mb-3">Quality</h3>
            <p className="text-gray-600 leading-relaxed">
              Every piece is crafted with meticulous attention to detail, ensuring durability and
              lasting beauty.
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
              <Heart className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="font-serif text-2xl font-normal mb-3">Passion</h3>
            <p className="text-gray-600 leading-relaxed">
              We're passionate about empowering women through beautiful, affordable jewellery that
              makes them feel confident.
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
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-serif text-2xl font-normal mb-3">Trust</h3>
            <p className="text-gray-600 leading-relaxed">
              Your satisfaction is our priority. We stand behind our products and offer excellent
              customer service.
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
            Join the Mimosaa Family
          </h2>
          <p className="text-base leading-relaxed text-gray-600 mb-8 max-w-2xl mx-auto">
            Follow us on Instagram @mimosaa.in for daily inspiration, new arrivals, and exclusive
            offers.
          </p>
          <a
            href="/products"
            className="inline-flex items-center h-12 px-8 rounded-full bg-primary text-white font-medium tracking-wide hover:scale-105 transition-transform"
          >
            Explore Collection
          </a>
        </motion.div>
      </section>
    </div>
  );
}