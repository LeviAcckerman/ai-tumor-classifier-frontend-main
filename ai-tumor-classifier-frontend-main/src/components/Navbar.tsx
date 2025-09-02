import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Upload } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();

  return (
    <motion.nav
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/20 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 group">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600"
            >
              <Brain className="w-6 h-6 text-white" />
            </motion.div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              AI Tumor Classifier
            </span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link
              to="/"
              className={`px-4 py-2 rounded-full transition-all duration-300 ${
                location.pathname === '/'
                  ? 'bg-blue-500/20 text-blue-300'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              Home
            </Link>
            <Link
              to="/upload"
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
                location.pathname === '/upload'
                  ? 'bg-blue-500/20 text-blue-300'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Upload</span>
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;