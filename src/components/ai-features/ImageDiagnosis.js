import React, { useState, useRef } from "react";
import { motion } from "framer-motion";

const ImageDiagnosis = ({ onAnalyze, isLoading, result }) => {
  const [issueType, setIssueType] = useState("skin");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
      setSelectedFile(file);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) handleImageChange(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile) return;
    onAnalyze({ file: selectedFile, issueType });
  };

  const clearImage = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <motion.section
      className="ai-feature-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Section Header */}
      <div className="section-header">
        <div className="section-icon section-icon-secondary">
          <i className="fas fa-camera"></i>
        </div>
        <div>
          <h2 className="section-title">Visual Symptom Analysis</h2>
          <p className="section-subtitle">Upload images for AI-powered visual diagnosis</p>
        </div>
      </div>

      <div className="feature-content">
        {/* Input Form Card */}
        <div className="feature-card">
          <h3>
            <i className="fas fa-images"></i> Image Diagnosis
          </h3>
          <p>Upload clear photos of skin issues, eye problems, wounds, or any visible symptoms.</p>

          {/* File Upload Area */}
          <div
            className={`file-upload ${dragActive ? 'drag-active' : ''} ${previewUrl ? 'has-preview' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileInput}
              style={{ display: 'none' }}
            />
            
            {previewUrl ? (
              <div className="preview-container">
                <img src={previewUrl} alt="Preview" className="image-preview" />
                <button 
                  className="clear-image-btn" 
                  onClick={(e) => { e.stopPropagation(); clearImage(); }}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            ) : (
              <>
                <i className="fas fa-cloud-upload-alt upload-icon"></i>
                <p className="upload-text">Drag & drop or click to upload images</p>
                <p className="upload-hint">Max file size: 5MB. JPG, PNG formats.</p>
              </>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="issue-type">What are we looking at?</label>
            <select
              id="issue-type"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
            >
              <option value="skin">Skin condition / Rash</option>
              <option value="eye-ear">Eye / Ear issue</option>
              <option value="wound">Wound / Injury</option>
              <option value="mouth">Mouth / Teeth</option>
              <option value="lump">Lump / Bump</option>
              <option value="other">Other</option>
            </select>
          </div>

          <button
            className={`btn btn-primary ${isLoading || !selectedFile ? 'btn-disabled' : ''}`}
            onClick={handleSubmit}
            disabled={isLoading || !selectedFile}
          >
            {isLoading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> Analyzing...
              </>
            ) : (
              <>
                <i className="fas fa-search"></i> Analyze Images with AI
              </>
            )}
          </button>
        </div>

        {/* AI Response Card */}
        <div className="ai-response-card">
          {result ? (
            <div className="ai-response">
              {result.imagePreview && (
                <div className="result-image-container">
                  <img src={result.imagePreview} alt="Analyzed" className="result-image" />
                </div>
              )}
              <div className="ai-response-content" dangerouslySetInnerHTML={{ __html: result.content }} />
            </div>
          ) : (
            <div className="ai-response-placeholder">
              <i className="fas fa-camera"></i>
              <h4>Image Analysis Will Appear Here</h4>
              <p>Upload a clear photo of the affected area and click "Analyze Images with AI" for diagnosis.</p>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
};

export default ImageDiagnosis;
