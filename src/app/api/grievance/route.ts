import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getNextComplaintId } from '@/lib/counter';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const name = formData.get('name') as string;
    const rollNumber = formData.get('rollNumber') as string;
    const department = formData.get('department') as string;
    const mobileNumber = formData.get('mobileNumber') as string;
    const emailAddress = formData.get('emailAddress') as string;
    const complaintSubject = formData.get('complaintSubject') as string;
    const complaintDescription = formData.get('complaintDescription') as string;
    const file = formData.get('attachment') as File | null;

    // Validation
    if (!name || !rollNumber || !department || !mobileNumber || !emailAddress || !complaintSubject || !complaintDescription) {
      return NextResponse.json(
        { error: 'All fields except the file upload are required.' },
        { status: 400 }
      );
    }

    // Generate unique complaint ID
    const complaintId = getNextComplaintId();
    const submissionTime = new Date();
    const formattedDate = submissionTime.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' (IST)';

    // Parse the file attachment if present
    const attachments = [];
    if (file && file.size > 0 && file.name) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      attachments.push({
        filename: file.name,
        content: buffer,
        contentType: file.type,
      });
    }

    // SMTP setup
    let transporter;
    let isTestAccount = false;
    let testAccountPreviewUrl = '';
    let senderEmail = process.env.SENDER_EMAIL;

    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 465;
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const directorEmail = process.env.DIRECTOR_EMAIL || 'rahuljaman04@gmail.com';

    if (user && pass) {
      transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      });
      if (!senderEmail) {
        senderEmail = `"Bhubaneswar Engineering College Grievance Cell" <${user}>`;
      }
    } else {
      // Create a test SMTP service account from Ethereal for testing
      isTestAccount = true;
      try {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: testAccount.smtp.host,
          port: testAccount.smtp.port,
          secure: testAccount.smtp.secure,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
        if (!senderEmail) {
          senderEmail = `"Bhubaneswar Engineering College Grievance Cell" <${testAccount.user}>`;
        }
      } catch (testAccountError) {
        console.error('Failed to create Ethereal test account, logging emails to console only:', testAccountError);
        if (!senderEmail) {
          senderEmail = '"Bhubaneswar Engineering College Grievance Cell" <noreply@becbbsr.ac.in>';
        }
      }
    }

    // Compile student email content
    const studentSubject = 'Grievance Submitted Successfully';
    
    // Plain text student confirmation (matching the required text exactly)
    const studentText = `Dear Student,

Your grievance has been submitted successfully and forwarded to the Director for review.

Complaint ID: ${complaintId}

Please keep this Complaint ID for future reference and communication regarding your grievance.

Complaint Subject: ${complaintSubject}

Date & Time: ${formattedDate}

You will be notified if any further action or information is required.

Thank you.

College Grievance Cell`;

    // Beautiful HTML student confirmation matching BEC theme (Blue & Gold)
    const studentHtml = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        <div style="background-color: #0B3C5D; color: #ffffff; padding: 24px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px; letter-spacing: 1px;">BHUBANESWAR ENGINEERING COLLEGE</h2>
          <p style="margin: 4px 0 0 0; font-size: 14px; color: #D9B310; font-weight: bold; text-transform: uppercase;">Grievance Redressal Portal</p>
        </div>
        <div style="padding: 30px; background-color: #fcfcfc; color: #333333; line-height: 1.6;">
          <p style="font-size: 16px; margin-top: 0;">Dear Student,</p>
          <p>Your grievance has been submitted successfully and forwarded to the Director for review.</p>
          
          <div style="background-color: #f0f4f8; border-left: 4px solid #D9B310; padding: 15px; margin: 20px 0; border-radius: 4px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 4px 0; font-weight: bold; width: 140px; color: #0B3C5D;">Complaint ID:</td>
                <td style="padding: 4px 0; font-weight: bold; color: #0B3C5D; font-size: 16px;">${complaintId}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #555555;">Subject:</td>
                <td style="padding: 4px 0; color: #333333;">${complaintSubject}</td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #555555;">Date & Time:</td>
                <td style="padding: 4px 0; color: #333333;">${formattedDate}</td>
              </tr>
            </table>
          </div>
          
          <p style="font-size: 14px; color: #666666;">Please keep this Complaint ID for future reference and communication regarding your grievance.</p>
          <p>You will be notified if any further action or information is required.</p>
          <p style="margin-bottom: 0;">Thank you.</p>
        </div>
        <div style="background-color: #f1f1f1; padding: 15px; text-align: center; font-size: 12px; color: #777777; border-top: 1px solid #e0e0e0;">
          <strong>College Grievance Cell</strong><br>
          Bhubaneswar Engineering College (BEC), Odisha<br>
          <a href="https://becbbsr.ac.in/" style="color: #0B3C5D; text-decoration: none;">www.becbbsr.ac.in</a>
        </div>
      </div>
    `;

    // Compile Director email content
    const directorSubject = `[New Grievance] ${complaintId} - ${complaintSubject}`;
    const directorText = `A new grievance has been submitted on the BEC Grievance Portal.

COMPLAINT DETAILS:
----------------------------------------
Complaint ID: ${complaintId}
Date & Time: ${formattedDate}
Complaint Subject: ${complaintSubject}

STUDENT INFORMATION:
----------------------------------------
Student Name: ${name}
Roll Number: ${rollNumber}
Department: ${department}
Mobile Number: ${mobileNumber}
Email Address: ${emailAddress}

COMPLAINT DESCRIPTION:
----------------------------------------
${complaintDescription}

Attachment: ${file && file.size > 0 ? `${file.name} (${(file.size / 1024).toFixed(1)} KB)` : 'No attachment uploaded.'}

This email was auto-generated by the BEC Grievance Portal.`;

    const directorHtml = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #0B3C5D; color: #ffffff; padding: 20px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px; font-weight: 500;">NEW STUDENT GRIEVANCE SUBMITTED</h2>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #D9B310; text-transform: uppercase;">Reference ID: ${complaintId}</p>
        </div>
        <div style="padding: 25px; background-color: #ffffff; color: #333333;">
          <h3 style="color: #0B3C5D; border-bottom: 2px solid #f0f4f8; padding-bottom: 8px; margin-top: 0;">Student Profile</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; width: 150px; border-bottom: 1px solid #f0f4f8; color: #666666;">Student Name:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f0f4f8; font-weight: 500;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f0f4f8; color: #666666;">Roll Number:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f0f4f8;">${rollNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f0f4f8; color: #666666;">Department:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f0f4f8;">${department}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f0f4f8; color: #666666;">Mobile Number:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f0f4f8;">${mobileNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; border-bottom: 1px solid #f0f4f8; color: #666666;">Email Address:</td>
              <td style="padding: 8px 0; border-bottom: 1px solid #f0f4f8;"><a href="mailto:${emailAddress}" style="color: #0B3C5D;">${emailAddress}</a></td>
            </tr>
          </table>

          <h3 style="color: #0B3C5D; border-bottom: 2px solid #f0f4f8; padding-bottom: 8px;">Grievance details</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; width: 150px; color: #666666;">Complaint ID:</td>
              <td style="padding: 8px 0; font-weight: bold; color: #0B3C5D;">${complaintId}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #666666;">Subject:</td>
              <td style="padding: 8px 0; font-weight: 500;">${complaintSubject}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #666666;">Submitted On:</td>
              <td style="padding: 8px 0;">${formattedDate}</td>
            </tr>
          </table>

          <div style="background-color: #fcfcfc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 15px; margin-bottom: 20px;">
            <p style="margin: 0 0 8px 0; font-weight: bold; color: #0B3C5D; font-size: 14px; text-transform: uppercase;">Description:</p>
            <p style="margin: 0; white-space: pre-wrap; font-size: 14.5px; line-height: 1.6; color: #2d3748;">${complaintDescription}</p>
          </div>

          <div style="border-top: 1px solid #e0e0e0; padding-top: 15px; margin-top: 20px;">
            <p style="margin: 0; font-size: 13.5px; color: #555555;">
              <strong>Attached File:</strong> 
              ${file && file.size > 0 ? `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)` : 'No file uploaded.'}
            </p>
          </div>
        </div>
      </div>
    `;

    // Send emails using Nodemailer
    if (transporter) {
      // 1. Send email to Director
      const directorMailOptions = {
        from: senderEmail,
        to: directorEmail,
        subject: directorSubject,
        text: directorText,
        html: directorHtml,
        attachments: attachments,
      };

      // 2. Send confirmation email to Student
      const studentMailOptions = {
        from: senderEmail,
        to: emailAddress,
        subject: studentSubject,
        text: studentText,
        html: studentHtml,
      };

      // Execute both sends
      const results = await Promise.all([
        transporter.sendMail(directorMailOptions),
        transporter.sendMail(studentMailOptions)
      ]);

      if (isTestAccount) {
        // Log Ethereal URL preview to console so developer can click it
        const directorPreview = nodemailer.getTestMessageUrl(results[0]);
        const studentPreview = nodemailer.getTestMessageUrl(results[1]);
        console.log('\n--- DEVELOPMENT EMAIL SENT ---');
        console.log(`Director Email Preview: ${directorPreview}`);
        console.log(`Student Email Preview:  ${studentPreview}`);
        console.log('-------------------------------\n');
        if (directorPreview) {
          testAccountPreviewUrl = directorPreview;
        }
      }
    } else {
      // SMTP credentials not configured AND test transporter failed
      console.warn('\n--- SMTP EMAIL LOG (NO CREDENTIALS SET) ---');
      console.log('TO DIRECTOR:', directorEmail);
      console.log('SUBJECT:', directorSubject);
      console.log('CONTENT:', directorText);
      console.log('ATTACHMENTS:', attachments.map(a => a.filename).join(', ') || 'None');
      console.log('--------------------');
      console.log('TO STUDENT:', emailAddress);
      console.log('SUBJECT:', studentSubject);
      console.log('CONTENT:', studentText);
      console.log('-------------------------------------------\n');
    }

    return NextResponse.json({
      success: true,
      complaintId,
      date: formattedDate,
      subject: complaintSubject,
      testMailUrl: testAccountPreviewUrl,
    });

  } catch (error: any) {
    console.error('Error handling grievance submission:', error);
    return NextResponse.json(
      { error: 'An unexpected server error occurred while processing your grievance.' },
      { status: 500 }
    );
  }
}
