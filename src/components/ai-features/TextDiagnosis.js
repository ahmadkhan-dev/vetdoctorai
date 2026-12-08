import React, { useState } from "react";
import { motion } from "framer-motion";

const TextDiagnosis = ({ onAnalyze, isLoading, result }) => {
  const [petType, setPetType] = useState("dog");
  const [symptoms, setSymptoms] = useState("");

  const handleSubmit = () => {
    if (!symptoms.trim()) return;
    onAnalyze({ petType, symptoms });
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
        <div className="section-icon">
          <i className="fas fa-stethoscope"></i>
        </div>
        <div>
          <h2 className="section-title">AI Symptom Checker</h2>
          <p className="section-subtitle">Describe your pet's symptoms for AI-powered analysis</p>
        </div>
      </div>

      <div className="feature-content">
        {/* Input Form Card */}
        <div className="feature-card">
          <h3>
            <i className="fas fa-diagnoses"></i> Symptom Analysis
          </h3>
          <p>Tell us about your pet's condition. Our AI analyzes symptoms and provides possible conditions.</p>

          <div className="input-group">
            <label htmlFor="pet-type">Pet Type</label>
            <select
              id="pet-type"
              value={petType}
              onChange={(e) => setPetType(e.target.value)}
            >
              <option value="dog">Dog</option>
              <option value="cat">Cat</option>
              <option value="rabbit">Rabbit</option>
              <option value="bird">Bird</option>
              <option value="horse">Horse</option>
              <option value="cow">Cow</option>
              <option value="goat">Goat</option>
              <option value="sheep">Sheep</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="symptoms">Describe Symptoms</label>
            <textarea
              id="symptoms"
              rows="5"
              placeholder="Example: My dog has been vomiting for 2 days, seems lethargic, and isn't eating..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
            />
          </div>

          <button
            className={`btn btn-primary ${isLoading || !symptoms.trim() ? 'btn-disabled' : ''}`}
            onClick={handleSubmit}
            disabled={isLoading || !symptoms.trim()}
          >
            {isLoading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> Analyzing...
              </>
            ) : (
              <>
                <i className="fas fa-robot"></i> Analyze Symptoms
              </>
            )}
          </button>
        </div>

        {/* AI Response Card */}
        <div className="ai-response-card">
          {result ? (
            <div className="ai-response">
              <div className="ai-response-content" dangerouslySetInnerHTML={{ __html: result }} />
            </div>
          ) : (
            <div className="ai-response-placeholder">
              <i className="fas fa-robot"></i>
              <h4>AI Diagnosis Will Appear Here</h4>
              <p>Fill out the form and click "Analyze Symptoms" to get AI-powered veterinary insights.</p>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
};

export default TextDiagnosis;
