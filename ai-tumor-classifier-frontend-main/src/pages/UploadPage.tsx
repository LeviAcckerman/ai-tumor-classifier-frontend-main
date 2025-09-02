import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, CheckCircle, AlertCircle, Brain, Loader } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ResultDisplay from '../components/ResultDisplay';

interface ClassificationResult {
  class: string;
  confidence: number;
  processing_time: number;
}

const UploadPage = () => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (file: File) => {
    setUploadedFile(file);
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      // Simulate API call to backend
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock classification result
      const mockResults = [
        { class: 'Glioma', confidence: 0.94, processing_time: 2.3 },
        { class: 'Meningioma', confidence: 0.87, processing_time: 2.1 },
        { class: 'Pituitary', confidence: 0.91, processing_time: 2.5 },
        { class: 'No Tumor', confidence: 0.96, processing_time: 1.8 }
      ];
      
      const randomResult = mockResults[Math.floor(Math.random() * mockResults.length)];
      setResult(randomResult);
    } catch (err) {
      setError('Failed to process the image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const resetUpload = () => {
    setUploadedFile(null);
    setResult(null);
    setError(null);
    setIsProcessing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12 px-6"
    >
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Upload MRI Scan
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Upload your brain MRI scan for instant AI-powered tumor classification
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Upload Section */}
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <FileUpload
              onFileUpload={handleFileUpload}
              isProcessing={isProcessing}
              uploadedFile={uploadedFile}
              onReset={resetUpload}
            />
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
          >
            <AnimatePresence mode="wait">
              {isProcessing && (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="p-8 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10"
                >
                  <div className="flex flex-col items-center space-y-4">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <Brain className="w-16 h-16 text-blue-400" />
                    </motion.div>
                    <h3 className="text-2xl font-bold text-white">Processing...</h3>
                    <p className="text-gray-300 text-center">
                      Our AI is analyzing your MRI scan
                    </p>
                    <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 3, ease: "easeInOut" }}
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <ResultDisplay result={result} />
                </motion.div>
              )}

              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="p-8 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-600/10 backdrop-blur-sm border border-red-400/30"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <AlertCircle className="w-8 h-8 text-red-400" />
                    <h3 className="text-2xl font-bold text-white">Error</h3>
                  </div>
                  <p className="text-gray-300">{error}</p>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={resetUpload}
                    className="mt-4 px-6 py-3 bg-red-500 text-white rounded-full font-semibold hover:bg-red-600 transition-colors"
                  >
                    Try Again
                  </motion.button>
                </motion.div>
              )}

              {!uploadedFile && !isProcessing && !result && !error && (
                <motion.div
                  key="instructions"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10"
                >
                  <h3 className="text-2xl font-bold text-white mb-4">How it works</h3>
                  <div className="space-y-4 text-gray-300">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-1">1</div>
                      <p>Upload your brain MRI scan image (JPEG, PNG, or DICOM format)</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-1">2</div>
                      <p>Our AI model analyzes the scan using deep learning algorithms</p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-1">3</div>
                      <p>Receive instant classification results with confidence scores</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default UploadPage;