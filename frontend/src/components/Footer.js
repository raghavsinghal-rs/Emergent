import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#1A1A1A] text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <img
              src="https://customer-assets.emergentagent.com/job_b938b58b-9b95-4ad3-8e44-79c2720c38fa/artifacts/igxpsds5_Screenshot%202026-01-21%20at%209.20.30%E2%80%AFPM.png"
              alt="Mimosaa Logo"
              className="h-10 w-auto filter brightness-0 invert"
            />
            <p className="text-sm text-gray-400">
              Elegant imitation jewellery for every woman. Express your style with Mimosaa.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://instagram.com/mimosaa.in"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-secondary transition-colors"
                data-testid="instagram-link"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-serif text-lg mb-4">Shop</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/products?category=necklaces" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Necklaces
                </Link>
              </li>
              <li>
                <Link to="/products?category=earrings" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Earrings
                </Link>
              </li>
              <li>
                <Link to="/products?category=bracelets" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Bracelets
                </Link>
              </li>
              <li>
                <Link to="/products?category=rings" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Rings
                </Link>
              </li>
              <li>
                <Link to="/products?category=cuffs" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Cuffs
                </Link>
              </li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-serif text-lg mb-4">Information</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-sm text-gray-400 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-gray-400 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start space-x-2 text-sm text-gray-400">
                <Instagram className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>@mimosaa.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Mimosaa. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}