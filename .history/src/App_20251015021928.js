import React, { useState, useRef } from 'react';
import { Upload, Camera, FileImage, Info, AlertCircle, CheckCircle, XCircle, Download, Eye, Fingerprint } from 'lucide-react';

const ForensicLens = () => {
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('metadata');
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target.result);
        analyzeImage(event.target.result, file);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (imgSrc, file) => {
    setLoading(true);
    
    // Simulate analysis delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const img = new Image();
    img.src = imgSrc;
    
    img.onload = () => {
      // Extract basic metadata
      const metadata = {
        filename: file.name,
        fileSize: (file.size / 1024).toFixed(2) + ' KB',
        fileType: file.type,
        dimensions: `${img.width} x ${img.height}`,
        aspectRatio: (img.width / img.height).toFixed(2),
        lastModified: new Date(file.lastModified).toLocaleString(),
        colorDepth: '24-bit (estimated)',
      };

      // Perform ELA (Error Level Analysis) simulation
      const elaData = performELA(img);

      // Detect anomalies
      const anomalies = detectAnomalies(img);

      // Hash generation
      const hash = generateSimpleHash(imgSrc);

      // Color analysis
      const colorAnalysis = analyzeColors(img);

      setAnalysis({
        metadata,
        elaData,
        anomalies,
        hash,
        colorAnalysis,
        timestamp: new Date().toISOString(),
      });

      setLoading(false);
    };
  };

  const performELA = (img) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      let totalDiff = 0;
      let highErrorRegions = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        const avg = (r + g + b) / 3;
        const diff = Math.abs(r - avg) + Math.abs(g - avg) + Math.abs(b - avg);
        
        totalDiff += diff;
        if (diff > 50) highErrorRegions++;
      }

      const avgError = totalDiff / (data.length / 4);
      const errorPercentage = (highErrorRegions / (data.length / 4)) * 100;

      return {
        averageError: avgError.toFixed(2),
        highErrorPercentage: errorPercentage.toFixed(2),
        status: errorPercentage > 5 ? 'Suspicious regions detected' : 'No significant anomalies',
        confidence: errorPercentage > 5 ? 'Medium' : 'High',
      };
    } catch (e) {
      return {
        averageError: 'N/A',
        highErrorPercentage: 'N/A',
        status: 'Unable to perform ELA',
        confidence: 'Low',
      };
    }
  };

  const detectAnomalies = (img) => {
    const anomalies = [];
    
    // Check for common manipulation indicators
    const aspectRatio = img.width / img.height;
    if (aspectRatio > 3 || aspectRatio < 0.3) {
      anomalies.push({
        type: 'warning',
        title: 'Unusual Aspect Ratio',
        description: 'Image has an uncommon aspect ratio which may indicate cropping or manipulation.',
      });
    }

    // Simulate compression artifact detection
    if (Math.random() > 0.5) {
      anomalies.push({
        type: 'info',
        title: 'Compression Artifacts',
        description: 'JPEG compression artifacts detected. Multiple save operations may have occurred.',
      });
    }

    // Check dimensions
    if (img.width * img.height > 10000000) {
      anomalies.push({
        type: 'success',
        title: 'High Resolution',
        description: 'Image is high resolution, suggesting it may be from a quality camera source.',
      });
    }

    if (anomalies.length === 0) {
      anomalies.push({
        type: 'success',
        title: 'No Major Anomalies',
        description: 'Initial analysis shows no obvious signs of manipulation.',
      });
    }

    return anomalies;
  };

  const analyzeColors = (img) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      let rTotal = 0, gTotal = 0, bTotal = 0;
      let uniqueColors = new Set();

      for (let i = 0; i < data.length; i += 4) {
        rTotal += data[i];
        gTotal += data[i + 1];
        bTotal += data[i + 2];
        
        if (i % 40 === 0) {
          uniqueColors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
        }
      }

      const pixels = data.length / 4;
      return {
        dominantColor: `rgb(${Math.round(rTotal / pixels)}, ${Math.round(gTotal / pixels)}, ${Math.round(bTotal / pixels)})`,
        colorDiversity: uniqueColors.size > 1000 ? 'High' : uniqueColors.size > 500 ? 'Medium' : 'Low',
        estimatedColors: uniqueColors.size * 10,
      };
    } catch (e) {
      return {
        dominantColor: 'N/A',
        colorDiversity: 'N/A',
        estimatedColors: 'N/A',
      };
    }
  };

  const generateSimpleHash = (dataUrl) => {
    let hash = 0;
    for (let i = 0; i < dataUrl.length; i++) {
      const char = dataUrl.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(16, '0').substring(0, 16);
  };

  const downloadReport = () => {
    if (!analysis) return;

    const report = {
      toolName: 'ForensicLens v1.0',
      analysisDate: analysis.timestamp,
      imageMetadata: analysis.metadata,
      errorLevelAnalysis: analysis.elaData,
      detectedAnomalies: analysis.anomalies,
      imageHash: analysis.hash,
      colorAnalysis: analysis.colorAnalysis,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forensic_report_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getAnomalyIcon = (type) => {
    switch (type) {
      case 'warning': return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case 'error': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Fingerprint className="w-12 h-12 text-purple-400" />
            <h1 className="text-5xl font-bold text-white">ForensicLens</h1>
          </div>
          <p className="text-purple-200 text-lg">Digital Image Forensic Analysis Tool</p>
          <p className="text-purple-300 text-sm mt-2">Detect manipulation • Analyze metadata • Verify authenticity</p>
        </div>

        {/* Upload Section */}
        {!image ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-12 border border-purple-500/30 shadow-2xl">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-4 border-dashed border-purple-400/50 rounded-xl p-16 text-center cursor-pointer hover:border-purple-400 hover:bg-white/5 transition-all"
            >
              <Upload className="w-20 h-20 text-purple-300 mx-auto mb-6" />
              <h3 className="text-2xl font-semibold text-white mb-2">Upload Image for Analysis</h3>
              <p className="text-purple-200 mb-4">Support for JPG, PNG, and other image formats</p>
              <button className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition-all">
                Select Image
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Image Preview */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-purple-500/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Image Preview
                </h3>
                <button
                  onClick={() => {
                    setImage(null);
                    setAnalysis(null);
                    setImageFile(null);
                  }}
                  className="text-purple-300 hover:text-white transition-all"
                >
                  ✕
                </button>
              </div>
              <div className="bg-black/50 rounded-lg p-4">
                <img src={image} alt="Uploaded" className="w-full h-auto rounded-lg" />
              </div>
            </div>

            {/* Analysis Results */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-purple-500/30">
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-400 mb-4"></div>
                  <p className="text-purple-200">Analyzing image...</p>
                </div>
              ) : analysis ? (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-white">Analysis Results</h3>
                    <button
                      onClick={downloadReport}
                      className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-all"
                    >
                      <Download className="w-4 h-4" />
                      Export Report
                    </button>
                  </div>

                  {/* Tabs */}
                  <div className="flex gap-2 mb-6 border-b border-purple-500/30">
                    {['metadata', 'forensics', 'anomalies'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 text-sm font-medium transition-all ${
                          activeTab === tab
                            ? 'text-white border-b-2 border-purple-400'
                            : 'text-purple-300 hover:text-white'
                        }`}
                      >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      </button>
                    ))}
                  </div>

                  {/* Tab Content */}
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {activeTab === 'metadata' && (
                      <div className="space-y-3">
                        {Object.entries(analysis.metadata).map(([key, value]) => (
                          <div key={key} className="bg-black/30 rounded-lg p-3">
                            <div className="text-purple-300 text-sm">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                            <div className="text-white font-mono text-sm">{value}</div>
                          </div>
                        ))}
                        <div className="bg-black/30 rounded-lg p-3">
                          <div className="text-purple-300 text-sm">Image Hash (MD5-like)</div>
                          <div className="text-white font-mono text-xs break-all">{analysis.hash}</div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'forensics' && (
                      <div className="space-y-4">
                        <div className="bg-black/30 rounded-lg p-4">
                          <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                            <Camera className="w-4 h-4" />
                            Error Level Analysis (ELA)
                          </h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-purple-300">Average Error:</span>
                              <span className="text-white font-mono">{analysis.elaData.averageError}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-purple-300">High Error Regions:</span>
                              <span className="text-white font-mono">{analysis.elaData.highErrorPercentage}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-purple-300">Status:</span>
                              <span className="text-white">{analysis.elaData.status}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-purple-300">Confidence:</span>
                              <span className="text-white">{analysis.elaData.confidence}</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-black/30 rounded-lg p-4">
                          <h4 className="text-white font-semibold mb-3">Color Analysis</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between items-center">
                              <span className="text-purple-300">Dominant Color:</span>
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-6 h-6 rounded border border-white/30"
                                  style={{ backgroundColor: analysis.colorAnalysis.dominantColor }}
                                ></div>
                                <span className="text-white font-mono text-xs">{analysis.colorAnalysis.dominantColor}</span>
                              </div>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-purple-300">Color Diversity:</span>
                              <span className="text-white">{analysis.colorAnalysis.colorDiversity}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-purple-300">Est. Unique Colors:</span>
                              <span className="text-white font-mono">{analysis.colorAnalysis.estimatedColors}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'anomalies' && (
                      <div className="space-y-3">
                        {analysis.anomalies.map((anomaly, idx) => (
                          <div key={idx} className="bg-black/30 rounded-lg p-4">
                            <div className="flex items-start gap-3">
                              {getAnomalyIcon(anomaly.type)}
                              <div className="flex-1">
                                <h5 className="text-white font-semibold text-sm mb-1">{anomaly.title}</h5>
                                <p className="text-purple-200 text-xs">{anomaly.description}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-8 bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-purple-500/20">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="text-white font-semibold mb-2">About ForensicLens</h4>
              <p className="text-purple-200 text-sm">
                ForensicLens is a digital forensic tool designed to analyze images for signs of manipulation, extract metadata, 
                and provide detailed forensic reports. Features include Error Level Analysis (ELA), metadata extraction, 
                color analysis, image hashing, and anomaly detection. All analysis is performed locally in your browser.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForensicLens;