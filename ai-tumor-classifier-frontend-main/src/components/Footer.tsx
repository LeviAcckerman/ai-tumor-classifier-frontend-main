import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Github, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1, duration: 0.6 }}
      className="border-t border-white/10 bg-black/20 backdrop-blur-sm"
    >
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2 text-sm text-gray-400">
            <span>Made with</span>
            <Heart className="w-4 h-4 text-red-400 animate-pulse" />
            <span>for advancing medical AI</span>
          </div>
          
          <div className="flex items-center space-x-6">
            <motion.a
              whileHover={{ scale: 1.1, color: '#60A5FA' }}
              href="#"
              className="text-gray-400 hover:text-blue-400 transition-colors"
            >
              <Github className="w-5 h-5" />
            </motion.a>
            <motion.a
              whileHover={{ scale: 1.1, color: '#60A5FA' }}
              href="#"
              className="text-gray-400 hover:text-blue-400 transition-colors"
            >
              <Linkedin className="w-5 h-5" />
            </motion.a>
          </div>
        </div>
        
        <div className="mt-6 pt-6 border-t border-white/10 text-center text-sm text-gray-500">
          <p>&copy; 2025 AI Tumor Classifier. Advancing healthcare through artificial intelligence.</p>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;