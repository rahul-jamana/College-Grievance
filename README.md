# Bhubaneswar Engineering College (BEC) - Grievance Redressal Portal

This is the official student grievance reporting and redressal portal for **Bhubaneswar Engineering College (BEC)**. It provides a simple, clean, and mobile-responsive interface for students to submit complaints directly to the Director without requiring a database or login system.

---

## Features

1. **Simple Form Fields**: Student Name, Roll Number, Department, Mobile Number, Email, Subject, Description, and File Attachment support (PDF, DOC, DOCX, JPG, PNG).
2. **Sequential Complaint ID**: Automatically generates a unique Complaint ID (e.g., `CGS-2026-0001`) by persisting the counter locally on the server (`data/counter.json`).
3. **SMTP Email Routing**:
   - Forwards complete student information + the attached file to the Director's email (`rahuljamana04@gmail.com`).
   - Automatically shoots a success confirmation email containing the Complaint ID back to the student's email.
4. **Development Sandbox Mode**: If no SMTP configuration is loaded in `.env`, the portal will run using an Ethereal SMTP test account and log preview URLs to the server terminal, allowing local testing without configuration.

---

## Tech Stack

- **Core**: Next.js 16 (App Router) + TypeScript + React
- **Styling**: Vanilla CSS (specifically built for the Bhubaneswar Engineering College Blue/Gold palette)
- **Mailing**: Nodemailer (SMTP)

---

## Getting Started

### 1. Installation
Install project dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Rename the template `.env.example` in the root folder to `.env` and fill in your Gmail login and App Password credentials:
```ini
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=rahuljamana04@gmail.com
SMTP_PASS=your-16-character-gmail-app-password
SENDER_EMAIL="Bhubaneswar Engineering College Grievance Cell" <rahuljamana04@gmail.com>
DIRECTOR_EMAIL=rahuljamana04@gmail.com
```

### 3. Run Locally
Start the development server:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** (or port `3001` if `3000` is in use) in your browser.

### 4. Build for Production
To build the optimized package for deployment:
```bash
npm run build
```
Start the production server:
```bash
npm run start
```

