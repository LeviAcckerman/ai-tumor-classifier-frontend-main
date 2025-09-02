import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Brain, Clock, Target } from 'lucide-react';

interface ClassificationResult {
  class: string;
  confidence: number;
  processing_time: number;
}

interface ResultDisplayProps {
  result: ClassificationResult;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const getResultColor = (className: string) => {
    switch (className.toLowerCase()) {
      case 'no tumor':
        return 'text-green-400';
      case 'glioma':
        return 'text-red-400';
      case 'meningioma':
        return 'text-orange-400';
      case 'pituitary':
        return 'text-yellow-400';
      default:
        return 'text-blue-400';
    }
  };

  const getResultIcon = (className: string) => {
    switch (className.toLowerCase()) {
      case 'no tumor':
        return CheckCircle;
      case 'glioma':
      case 'meningioma':
      case 'pituitary':
        return AlertTriangle;
      default:
        return Brain;
    }
  };

  const ResultIcon = getResultIcon(result.class);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="p-8 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
        className="text-center mb-8"
      >
        <div className="relative inline-block">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`w-20 h-20 rounded-full bg-gradient-to-r flex items-center justify-center mx-auto mb-4 ${
              result.class.toLowerCase() === 'no tumor'
                ? 'from-green-500 to-emerald-600'
                : 'from-red-500 to-orange-600'
            }`}
          >
            <ResultIcon className="w-10 h-10 text-white" />
          </motion.div>
          
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border-2 border-dashed border-blue-400/30 rounded-full"
          />
        </div>

        <motion.h3
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-3xl font-bold text-white mb-2"
        >
          Classification Result
        </motion.h3>
      </motion.div>

      <div className="space-y-6">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
        >
          <div className="flex items-center space-x-3">
            <Target className="w-6 h-6 text-blue-400" />
            <span className="text-gray-300 font-semibold">Detected Class:</span>
          </div>
          <span className={`text-2xl font-bold ${getResultColor(result.class)}`}>
            {result.class}
          </span>
        </motion.div>

        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-gray-300 font-semibold">Confidence Level:</span>
            <span className="text-white font-bold">{(result.confidence * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: `${result.confidence * 100}%` }}
              transition={{ delay: 1, duration: 1, ease: "easeOut" }}
              className={`h-full rounded-full ${
                result.confidence >= 0.9
                  ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                  : result.confidence >= 0.7
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-400'
                  : 'bg-gradient-to-r from-red-500 to-pink-400'
              }`}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
        >
          <div className="flex items-center space-x-3">
            <Clock className="w-6 h-6 text-purple-400" />
            <span className="text-gray-300 font-semibold">Processing Time:</span>
          </div>
          <span className="text-white font-bold">{result.processing_time}s</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-400/20"
        >
          <p className="text-sm text-gray-300 text-center">
            <strong className="text-white">Disclaimer:</strong> This AI tool is for research purposes only. 
            Always consult with medical professionals for official diagnosis.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ResultDisplay;