// ML-based Certificate Verification Service
const fs = require('fs');
const path = require('path');

// Mock ML verification service (in production, integrate with actual ML API)
class CertificateVerificationService {
  constructor() {
    this.verificationThreshold = 0.85; // 85% confidence threshold
  }

  // Extract text from PDF (mock implementation)
  async extractTextFromPDF(filePath) {
    try {
      // In production, use pdf-parse or similar library
      // For now, return mock data
      const mockText = `
        MEDICAL DEGREE CERTIFICATE
        This is to certify that
        Dr. [Doctor Name] has successfully completed
        Bachelor of Medicine and Bachelor of Surgery (MBBS)
        from [University Name]
        Date of Issue: [Date]
        Registration Number: [Reg Number]
        This certificate is authentic and verified.
      `;
      
      return mockText;
    } catch (error) {
      console.error('Error extracting text from PDF:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }

  // Analyze certificate authenticity using ML
  async analyzeCertificate(filePath, fileName) {
    try {
      console.log('🔍 Starting ML-based certificate verification...');
      
      // Extract text from PDF
      const extractedText = await this.extractTextFromPDF(filePath);
      
      // ML Analysis (mock implementation)
      const analysisResult = await this.performMLAnalysis(extractedText, fileName);
      
      console.log('✅ ML Analysis completed:', analysisResult);
      
      return analysisResult;
      
    } catch (error) {
      console.error('❌ ML verification failed:', error);
      return {
        isAuthentic: false,
        confidenceScore: 0,
        verificationMethod: 'ml',
        analysisDetails: {
          error: error.message,
          status: 'failed'
        }
      };
    }
  }

  // Mock ML analysis function
  async performMLAnalysis(text, fileName) {
    // Simulate ML processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock ML analysis based on text patterns
    const analysis = {
      textPatterns: this.analyzeTextPatterns(text),
      documentStructure: this.analyzeDocumentStructure(fileName),
      authenticityIndicators: this.checkAuthenticityIndicators(text),
      riskFactors: this.identifyRiskFactors(text, fileName)
    };
    
    // Calculate confidence score
    const confidenceScore = this.calculateConfidenceScore(analysis);
    
    // Determine authenticity
    const isAuthentic = confidenceScore >= this.verificationThreshold;
    
    return {
      isAuthentic,
      confidenceScore,
      verificationMethod: 'ml',
      analysisDetails: {
        textPatterns: analysis.textPatterns,
        documentStructure: analysis.documentStructure,
        authenticityIndicators: analysis.authenticityIndicators,
        riskFactors: analysis.riskFactors,
        confidenceScore,
        threshold: this.verificationThreshold,
        status: isAuthentic ? 'verified' : 'rejected'
      }
    };
  }

  // Analyze text patterns for authenticity
  analyzeTextPatterns(text) {
    const patterns = {
      hasMedicalKeywords: /(medical|doctor|mbbs|md|degree|certificate|university|college)/i.test(text),
      hasRegistrationNumber: /\b[A-Z0-9]{6,}\b/.test(text),
      hasDatePattern: /\b\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/.test(text),
      hasUniversityName: /university|college|institute|medical school/i.test(text),
      hasOfficialLanguage: /this is to certify|authentic|verified|genuine/i.test(text),
      textLength: text.length > 100, // Minimum text length
      hasDoctorTitle: /dr\.|doctor/i.test(text)
    };
    
    const score = Object.values(patterns).filter(Boolean).length / Object.keys(patterns).length;
    
    return {
      patterns,
      score,
      status: score > 0.7 ? 'good' : 'suspicious'
    };
  }

  // Analyze document structure
  analyzeDocumentStructure(fileName) {
    const structure = {
      hasValidExtension: fileName.toLowerCase().endsWith('.pdf'),
      fileNameLength: fileName.length > 5,
      hasNoSpecialChars: !/[<>:"|?*]/.test(fileName),
      hasMedicalKeywords: /(certificate|degree|medical|doctor)/i.test(fileName)
    };
    
    const score = Object.values(structure).filter(Boolean).length / Object.keys(structure).length;
    
    return {
      structure,
      score,
      status: score > 0.75 ? 'valid' : 'invalid'
    };
  }

  // Check authenticity indicators
  checkAuthenticityIndicators(text) {
    const indicators = {
      hasOfficialSeal: /seal|stamp|official/i.test(text),
      hasSignature: /signature|signed/i.test(text),
      hasRegistrationAuthority: /medical council|health ministry|authority/i.test(text),
      hasUniqueIdentifier: /\b[A-Z]{2,3}\d{4,}\b/.test(text),
      hasIssuingDate: /\b(issued|dated|date of issue)\b/i.test(text),
      hasExpiryDate: /\b(valid|expires|expiry)\b/i.test(text)
    };
    
    const score = Object.values(indicators).filter(Boolean).length / Object.keys(indicators).length;
    
    return {
      indicators,
      score,
      status: score > 0.5 ? 'authentic' : 'questionable'
    };
  }

  // Identify risk factors
  identifyRiskFactors(text, fileName) {
    const riskFactors = {
      suspiciousKeywords: /(fake|copy|duplicate|sample|test)/i.test(text),
      missingEssentialInfo: !/(degree|certificate|university|doctor)/i.test(text),
      inconsistentFormatting: /[A-Z]{10,}/.test(text), // Too many caps
      suspiciousFileName: /(temp|copy|new|document)/i.test(fileName),
      veryShortText: text.length < 50,
      noRegistrationNumber: !/\b[A-Z0-9]{6,}\b/.test(text)
    };
    
    const riskScore = Object.values(riskFactors).filter(Boolean).length / Object.keys(riskFactors).length;
    
    return {
      riskFactors,
      riskScore,
      status: riskScore > 0.3 ? 'high_risk' : 'low_risk'
    };
  }

  // Calculate overall confidence score
  calculateConfidenceScore(analysis) {
    const weights = {
      textPatterns: 0.3,
      documentStructure: 0.2,
      authenticityIndicators: 0.3,
      riskFactors: 0.2
    };
    
    let totalScore = 0;
    
    // Add positive indicators
    totalScore += analysis.textPatterns.score * weights.textPatterns;
    totalScore += analysis.documentStructure.score * weights.documentStructure;
    totalScore += analysis.authenticityIndicators.score * weights.authenticityIndicators;
    
    // Subtract risk factors
    totalScore -= analysis.riskFactors.riskScore * weights.riskFactors;
    
    // Ensure score is between 0 and 1
    return Math.max(0, Math.min(1, totalScore));
  }

  // Generate verification report
  generateVerificationReport(analysisResult) {
    const { isAuthentic, confidenceScore, analysisDetails } = analysisResult;
    
    const report = {
      status: isAuthentic ? 'VERIFIED' : 'REJECTED',
      confidenceScore: Math.round(confidenceScore * 100),
      verificationMethod: 'ML_Analysis',
      timestamp: new Date().toISOString(),
      summary: {
        textPatterns: analysisDetails.textPatterns.status,
        documentStructure: analysisDetails.documentStructure.status,
        authenticityIndicators: analysisDetails.authenticityIndicators.status,
        riskFactors: analysisDetails.riskFactors.status
      },
      recommendations: this.generateRecommendations(analysisResult)
    };
    
    return report;
  }

  // Generate recommendations based on analysis
  generateRecommendations(analysisResult) {
    const recommendations = [];
    const { analysisDetails } = analysisResult;
    
    if (analysisDetails.textPatterns.score < 0.7) {
      recommendations.push('Document lacks essential medical certificate keywords');
    }
    
    if (analysisDetails.documentStructure.score < 0.75) {
      recommendations.push('Document structure appears invalid');
    }
    
    if (analysisDetails.authenticityIndicators.score < 0.5) {
      recommendations.push('Missing authenticity indicators (seal, signature, etc.)');
    }
    
    if (analysisDetails.riskFactors.riskScore > 0.3) {
      recommendations.push('High risk factors detected - manual review recommended');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Certificate appears authentic based on ML analysis');
    }
    
    return recommendations;
  }
}

// Export singleton instance
module.exports = new CertificateVerificationService();
