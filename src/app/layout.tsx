import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Student Grievance Redressal Portal | Bhubaneswar Engineering College",
  description: "Official student grievance reporting and redressal portal for Bhubaneswar Engineering College (BEC). Submit your concerns directly and securely to the Director.",
  keywords: ["Bhubaneswar Engineering College", "BEC BBSR", "Grievance Portal", "Student Complaint", "College Redressal"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

