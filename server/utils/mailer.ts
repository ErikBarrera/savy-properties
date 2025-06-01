import nodemailer from 'nodemailer'

// Email configuration interface
interface EmailConfig {
  to: string | string[]
  subject: string
  text?: string
  html?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
    contentType?: string
  }>
}

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
})

/**
 * Send an email using the configured transporter
 * @param config Email configuration object
 * @returns Promise that resolves with the send info
 */
export const sendEmail = async (config: EmailConfig) => {
  try {
    const info = await transporter.sendMail({
      from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM_ADDRESS}>`,
      to: Array.isArray(config.to) ? config.to.join(', ') : config.to,
      subject: config.subject,
      text: config.text,
      html: config.html,
      attachments: config.attachments,
    })

    console.log('Email sent:', info.messageId)
    return info
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}

// Verify transporter connection
transporter.verify((error) => {
  if (error) {
    console.error('Error verifying email configuration:', error)
  } 
})

export const sendInviteEmail = async (to: string, userType: string) => {
  const loginUrl = `${process.env.BASE_URL}/admin/login`
  
  const mailOptions = {
    from: process.env.SMTP_FROM,
    to,
    subject: `You've been invited to join as ${userType}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to the Admin Portal!</h2>
        <p>You have been invited to join as a ${userType}.</p>
        <p>Please visit the following link to sign in and complete your profile:</p>
        <p>
          <a href="${loginUrl}" 
             style="display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 4px;">
            Sign In Now
          </a>
        </p>
        <p>If you have any questions, please contact the administrator.</p>
      </div>
    `
  }

  try {
    await transporter.sendMail(mailOptions)
    return { success: true }
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}

export default transporter 