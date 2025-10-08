import React from 'react';
import './video-consultation.css';

const VideoConsultation: React.FC = () => {
  return (
    <section className="video-consultation">
      <div className="container">
        <div className="consultation-grid">
          {/* Left side - Video consultation info */}
          <div className="consultation-content">
            <h2 className="consultation-title">
              Virtual Consultations Made Simple
            </h2>
            
            <div className="features-list">
              {/* Feature 1 */}
              <div className="feature-item">
                <div className="feature-icon-container">
                  <svg className="feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="feature-content">
                  <h3>HD Video Quality</h3>
                  <p>Crystal clear video and audio for an in-person experience</p>
                </div>
              </div>
              
              {/* Feature 2 */}
            
              
              {/* Feature 3 */}
              <div className="feature-item">
                <div className="feature-icon-container">
                  <svg className="feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="feature-content">
                  <h3>Flexible Scheduling</h3>
                  <p>Book appointments that fit your busy lifestyle</p>
                </div>
              </div>
            </div>
            
            <button className="demo-button">
              Schedule a Demo
            </button>
          </div>
          
          {/* Right side - Video consultation preview */}
          <div className="preview-container">
            <div className="preview-card">
              <div className="video-container">
                {/* Video placeholder */}
                <div className="video-overlay">
                  <img 
                    src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                    alt="Doctor video consultation" 
                    className="video-image"
                  />
                  
                  {/* Play button overlay */}
                  <div className="play-button">
                      <svg className="play-icon" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                  </div>
                </div>
              </div>
              
              {/* Video call interface elements */}
              <div className="call-interface">
                <div className="doctor-info">
                  <img 
                    src="https://ui-avatars.com/api/?name=Sarah+Johnson&size=80&background=4F46E5&color=fff&rounded=true&bold=true" 
                    alt="Doctor" 
                    className="doctor-avatar"
                  />
                  <div>
                    <p className="doctor-name">Dr. Sarah Johnson</p>
                    <p className="doctor-specialty">Cardiologist</p>
                  </div>
                </div>
                
                <div className="call-controls">
                  <button className="control-button end-call">
                    <svg className="control-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <button className="control-button toggle">
                    <svg className="control-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15.536a5 5 0 001.414 1.414m2.828-9.9a9 9 0 012.728-2.728" />
                    </svg>
                  </button>
                  <button className="control-button toggle">
                    <svg className="control-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="decorative-circle bottom-right"></div>
            <div className="decorative-circle top-left"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VideoConsultation;