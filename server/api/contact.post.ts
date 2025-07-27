import { sendEmail } from '../utils/mailer'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { name, email, phone, subject, message } = body

    // Validate required fields
    if (!name || !email || !phone || !subject || !message) {
      throw createError({
        statusCode: 400,
        statusMessage: 'All fields are required'
      })
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid email format'
      })
    }

    // Create email content
    const emailSubject = `New Contact Form Submission: ${subject}`
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #01265B; border-bottom: 2px solid #01265B; padding-bottom: 10px;">
          New Contact Form Submission
        </h2>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #01265B; margin-top: 0;">Contact Information</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}" style="color: #01265B;">${email}</a></p>
          <p><strong>Phone:</strong> <a href="tel:${phone}" style="color: #01265B;">${phone}</a></p>
          <p><strong>Subject:</strong> ${subject}</p>
        </div>
        
        <div style="background-color: #ffffff; padding: 20px; border: 1px solid #e9ecef; border-radius: 8px;">
          <h3 style="color: #01265B; margin-top: 0;">Message</h3>
          <p style="line-height: 1.6; white-space: pre-wrap;">${message}</p>
        </div>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef; font-size: 12px; color: #6c757d;">
          <p>This message was sent from the contact form on your website.</p>
          <p>Sent on: ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `

    // Send email to the registered email address
    const registeredEmail = process.env.CONTACT_EMAIL || process.env.EMAIL_FROM_ADDRESS
    
    if (!registeredEmail) {
      console.error('No contact email configured. Please set CONTACT_EMAIL or EMAIL_FROM_ADDRESS environment variable.')
      throw createError({
        statusCode: 500,
        statusMessage: 'Email configuration error'
      })
    }

    await sendEmail({
      to: registeredEmail,
      subject: emailSubject,
      html: emailHtml
    })

    console.log(`Contact form submission sent from ${email} to ${registeredEmail}`)

    return {
      success: true,
      message: 'Contact form submitted successfully'
    }

  } catch (error) {
    console.error('Error processing contact form:', error)
    
    if (error.statusCode) {
      throw error
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to process contact form'
    })
  }
}) 