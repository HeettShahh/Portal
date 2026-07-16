// src/components/SharedFooter.tsx (or Footer.tsx)

import { motion } from 'framer-motion';
import { Package } from 'lucide-react';
import { useLocation, useNavigate } from "react-router-dom";
import {
  StaggeredContainer,
  StaggeredItem,
} from "../common/AnimatedSection";

export function Footer() {
  const navigate = useNavigate(); 
  const location = useLocation();

  const role = (location.state as any)?.role;
  const handleSmartBack = () => {
    // Explicit Redirect based on role
    if (role === 'driver') {
      navigate('/driver-home');
    } else {
      navigate('/');
    }
  };
  
  // 1. DETERMINE CURRENT ROLE
  // Check if we have a role in state (from previous nav) OR if URL implies driver
  const stateRole = (location.state as any)?.role;
  const urlIsDriver = location.pathname.includes('/driver') || location.pathname.includes('/delivery');
  
  // If we know we are a driver (from state or URL), keep it. Otherwise default to user.
  const currentRole = (stateRole === 'driver' || urlIsDriver) ? 'driver' : 'user';

  const handleNavigation = (path: string) => {
    navigate(path, { 
      state: { role: currentRole } // Pass the identity to the next page
    }); 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  return (
    <footer className="bg-gray-700 dark:bg-gray-950 text-gray-300 py-12 mt-16 border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <StaggeredContainer className="grid md:grid-cols-4 gap-8">
          {/* Section 1: Brand */}
          <StaggeredItem>
            <div
            onClick={handleSmartBack}
            className="flex items-center gap-2 mb-4">
              <Package className="w-6 h-6 text-blue-400" />
              <span
              className="text-white">Portal</span>
            </div>
            <p className="text-sm">
              Fast, reliable package delivery powered by local drivers.
            </p>
          </StaggeredItem>

          {/* Section 2: Company */}
          <StaggeredItem>
            <h4 className="text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/about")}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </button>
              </li>
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/careers")}
                  className="hover:text-white transition-colors"
                >
                  Careers
                </button>
              </li>
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/press")}
                  className="hover:text-white transition-colors"
                >
                  Press
                </button>
              </li>
            </ul>
          </StaggeredItem>

          {/* Section 3: Support */}
          <StaggeredItem>
            <h4 className="text-white mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/help")}
                  className="hover:text-white transition-colors"
                >
                  Help Center
                </button>
              </li>
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/safety")}
                  className="hover:text-white transition-colors"
                >
                  Safety
                </button>
              </li>
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/contact")}
                  className="hover:text-white transition-colors"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </StaggeredItem>

          {/* Section 4: Legal */}
          <StaggeredItem>
            <h4 className="text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/terms")}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/privacy")}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                {/* ✅ Use handleNavigation */}
                <button
                  onClick={() => handleNavigation("/insurance")}
                  className="hover:text-white transition-colors"
                >
                  Insurance
                </button>
              </li>
            </ul>
          </StaggeredItem>
        </StaggeredContainer>

        {/* Copyright */}
        <motion.div
          className="border-t border-gray-800 mt-8 pt-8 text-center text-sm"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
        >
          <p>&copy; 2026 Portal. All rights reserved.</p>
        </motion.div>
      </div>
    </footer>
  );
}