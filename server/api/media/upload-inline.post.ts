import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing required environment variables for Supabase')
}

// Create admin client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

export default defineEventHandler(async (event) => {
  try {
    const formData = await readMultipartFormData(event)
    if (!formData) {
      throw new Error('No form data received')
    }

    const file = formData.find(item => item.name === 'image')

    if (!file || !file.filename) {
      throw new Error('No image file provided')
    }

    // Generate a unique filename
    const fileExt = file.filename.split('.').pop()
    const timestamp = Date.now()
    const fileName = `inline-${timestamp}.${fileExt}`
    const filePath = `blog-inline/${fileName}`

    // Upload file to blog-inline bucket
    const { error: uploadError } = await supabase.storage
      .from('blog-inline')
      .upload(filePath, file.data, {
        contentType: file.type,
        cacheControl: '3600'
      })

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      throw uploadError
    }

    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('blog-inline')
      .getPublicUrl(filePath)

    return {
      success: true,
      link: publicUrl,
      name: file.filename
    }
  } catch (error: any) {
    console.error('Error uploading inline image:', error)
    throw createError({
      statusCode: 500,
      message: error?.message || 'Error uploading image'
    })
  }
}) 