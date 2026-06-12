'use client';

import React, { useState, useRef } from 'react';

const DEPARTMENTS = [
  "Computer Science & Engineering (CSE)",
  "Electronics & Communication Engineering (ECE)",
  "Electrical Engineering (EE)",
  "Electrical & Electronics Engineering (EEE)",
  "Mechanical Engineering (ME)",
  "Civil Engineering (CE)",
  "Master of Computer Applications (MCA)",
  "Master of Business Administration (MBA)",
  "Basic Sciences & Humanities",
  "Other"
];

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png'
];
const MAX_FILE_SIZE_MB = 10;

interface SuccessDetails {
  complaintId: string;
  date: string;
  subject: string;
  testMailUrl?: string;
}

export default function Home() {
  // Form State
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [complaintSubject, setComplaintSubject] = useState('');
  const [complaintDescription, setComplaintDescription] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);

  // UI State
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successDetails, setSuccessDetails] = useState<SuccessDetails | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Validate file
  const validateFile = (file: File): string | null => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    const isExtensionAllowed = ALLOWED_EXTENSIONS.includes(fileExtension);
    const isMimeAllowed = ALLOWED_MIME_TYPES.includes(file.type);

    if (!isExtensionAllowed && !isMimeAllowed) {
      return `Invalid file type. Allowed formats: PDF, DOC, DOCX, JPG, PNG.`;
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      return `File is too large. Maximum size allowed is ${MAX_FILE_SIZE_MB}MB. Your file is ${fileSizeMB.toFixed(2)}MB.`;
    }

    return null;
  };

  // File Input Change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const error = validateFile(file);
      if (error) {
        setErrorMessage(error);
        setAttachment(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        setErrorMessage('');
        setAttachment(file);
      }
    }
  };

  // Drag and Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const error = validateFile(file);
      if (error) {
        setErrorMessage(error);
        setAttachment(null);
      } else {
        setErrorMessage('');
        setAttachment(file);
      }
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Verification
    if (!name.trim()) return setErrorMessage('Student Name is required.');
    if (!rollNumber.trim()) return setErrorMessage('Roll Number is required.');
    if (!department) return setErrorMessage('Please select your Department.');
    
    // Mobile number check (10 digits)
    const mobileRegex = /^[6-9]\d{9}$/;
    if (!mobileRegex.test(mobileNumber.replace(/\s+/g, ''))) {
      return setErrorMessage('Please enter a valid 10-digit Indian mobile number.');
    }

    // Email check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailAddress)) {
      return setErrorMessage('Please enter a valid email address.');
    }

    if (!complaintSubject.trim()) return setErrorMessage('Complaint Subject is required.');
    if (!complaintDescription.trim()) return setErrorMessage('Complaint Description is required.');

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('rollNumber', rollNumber.trim().toUpperCase());
      formData.append('department', department);
      formData.append('mobileNumber', mobileNumber.trim());
      formData.append('emailAddress', emailAddress.trim().toLowerCase());
      formData.append('complaintSubject', complaintSubject.trim());
      formData.append('complaintDescription', complaintDescription.trim());
      if (attachment) {
        formData.append('attachment', attachment);
      }

      const response = await fetch('/api/grievance', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit grievance. Please try again.');
      }

      // Show success modal
      setSuccessDetails({
        complaintId: data.complaintId,
        date: data.date,
        subject: data.subject,
        testMailUrl: data.testMailUrl,
      });

      // Clear Form on success
      resetForm();
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during submission. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setRollNumber('');
    setDepartment('');
    setMobileNumber('');
    setEmailAddress('');
    setComplaintSubject('');
    setComplaintDescription('');
    setAttachment(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCloseModal = () => {
    setSuccessDetails(null);
  };

  return (
    <>
      {/* College Branded Header */}
      <header className="college-header">
        <div className="header-container">
          <div className="college-name">Bhubaneswar Engineering College</div>
          <div className="portal-title">Grievance Redressal Portal</div>
          <div className="portal-subtitle">Managed by College Grievance Cell | Official Student Support Service</div>
        </div>
      </header>

      <main className="main-container">
        <div className="form-card">
          <h1 className="form-title">Submit a Grievance</h1>
          <p className="form-description">
            Please fill in the form below to report your grievance. Your complaint will be directly forwarded to the Director's office. Fields marked with <span style={{ color: 'var(--color-error)' }}>*</span> are mandatory.
          </p>

          {errorMessage && (
            <div className="error-banner" role="alert">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Student Name */}
              <div className="form-group">
                <label htmlFor="student-name">Student Name <span className="required">*</span></label>
                <input
                  id="student-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              {/* Roll Number */}
              <div className="form-group">
                <label htmlFor="roll-number">Roll Number <span className="required">*</span></label>
                <input
                  id="roll-number"
                  type="text"
                  placeholder="Enter college roll number"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              {/* Department */}
              <div className="form-group">
                <label htmlFor="department">Department <span className="required">*</span></label>
                <select
                  id="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={isLoading}
                  required
                >
                  <option value="" disabled>Select Department</option>
                  {DEPARTMENTS.map((dept, index) => (
                    <option key={index} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Mobile Number */}
              <div className="form-group">
                <label htmlFor="mobile-number">Mobile Number <span className="required">*</span></label>
                <input
                  id="mobile-number"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              {/* Email Address */}
              <div className="form-group full-width">
                <label htmlFor="email-address">Email Address <span className="required">*</span></label>
                <input
                  id="email-address"
                  type="email"
                  placeholder="Enter your registered email address"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              {/* Complaint Subject */}
              <div className="form-group full-width">
                <label htmlFor="complaint-subject">Complaint Subject <span className="required">*</span></label>
                <input
                  id="complaint-subject"
                  type="text"
                  placeholder="Brief summary of the issue"
                  value={complaintSubject}
                  onChange={(e) => setComplaintSubject(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              {/* Complaint Description */}
              <div className="form-group full-width">
                <label htmlFor="complaint-desc">Complaint Description <span className="required">*</span></label>
                <textarea
                  id="complaint-desc"
                  placeholder="Provide detailed description of your grievance..."
                  value={complaintDescription}
                  onChange={(e) => setComplaintDescription(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              {/* File Upload (PDF, DOC, DOCX, JPG, PNG) */}
              <div className="form-group full-width">
                <label>Supporting Document / Attachment</label>
                <div
                  className={`file-dropzone ${isDragging ? 'drag-active' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={triggerFileInput}
                >
                  <div className="file-icon">📎</div>
                  <div className="file-label-text">
                    Drag and drop file here, or <span style={{ color: 'var(--color-primary-light)', textDecoration: 'underline', fontWeight: 600 }}>browse</span>
                  </div>
                  <div className="file-support-text">
                    Supported formats: PDF, DOC, DOCX, JPG, PNG (Max size: 10MB)
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    disabled={isLoading}
                  />
                  {attachment && (
                    <div className="selected-file-badge">
                      <span>📄 {attachment.name} ({(attachment.size / 1024).toFixed(1)} KB)</span>
                      <button type="button" className="remove-file-btn" onClick={removeFile} title="Remove file">
                        &times;
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="spinner" />
                  Submitting Grievance...
                </>
              ) : (
                'Submit Grievance'
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="college-footer">
        <div>Bhubaneswar Engineering College (BEC)</div>
        <div>
          Official Portal for Grievance Redressal | Visit college website at <a href="https://becbbsr.ac.in/" target="_blank" rel="noopener noreferrer">becbbsr.ac.in</a>
        </div>
        <div style={{ marginTop: '0.5rem', color: '#94a3b8', fontSize: '0.75rem' }}>
          &copy; {new Date().getFullYear()} BEC. All rights reserved.
        </div>
      </footer>

      {/* Success Modal */}
      {successDetails && (
        <div className="modal-overlay">
          <div className="success-modal">
            <div className="success-icon-container">
              <span className="success-icon">✓</span>
            </div>
            
            <h2 className="success-title">Your grievance has been submitted successfully.</h2>
            
            <div className="success-id-box">
              <div className="success-id-label">Generated Complaint ID</div>
              <div className="success-id-value">{successDetails.complaintId}</div>
            </div>

            <div className="success-copy-text">
              A confirmation email containing your Complaint ID has been sent to your registered email address. Please save this ID for future reference.
            </div>

            {successDetails.testMailUrl && (
              <div className="dev-banner">
                <strong>Development Email Sandbox Notice:</strong>
                <span>SMTP credentials not configured. An Ethereal sandbox email was sent.</span>
                <a href={successDetails.testMailUrl} target="_blank" rel="noopener noreferrer">
                  👉 Click here to view the sent email in Ethereal
                </a>
              </div>
            )}

            <button
              type="button"
              className="btn-secondary"
              onClick={handleCloseModal}
            >
              Submit Another Grievance
            </button>
          </div>
        </div>
      )}
    </>
  );
}
