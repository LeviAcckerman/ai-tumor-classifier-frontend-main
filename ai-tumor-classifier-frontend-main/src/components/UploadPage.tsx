import React, { useState } from "react";
import FileUpload from "../components/FileUpload";

const UploadPage: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setIsProcessing(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setResult(data.prediction);
    } catch (error) {
      console.error("Upload error:", error);
      setResult("Error connecting to server");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setUploadedFile(null);
    setResult(null);
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold mb-8 text-center">MRI Tumor Classifier</h1>

      <FileUpload
        onFileUpload={handleFileUpload}
        isProcessing={isProcessing}
        uploadedFile={uploadedFile}
        onReset={handleReset}
      />

      {result && (
        <div className="mt-8 p-6 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-center">
          <h2 className="text-2xl font-semibold">Prediction:</h2>
          <p className="mt-2 text-3xl font-bold text-blue-400">{result}</p>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
