import { createClient } from '@supabase/supabase-js'

// Log environment variables (without exposing the full key)
console.log('SUPABASE_URL:', process.env.SUPABASE_URL ? 'Set' : 'Not set')
console.log('SUPABASE_SERVICE_KEY:', process.env.SUPABASE_SERVICE_KEY ? 'Set' : 'Not set')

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

    const file = formData.find(item => item.name === 'file')
    const propertyId = formData.find(item => item.name === 'propertyId')
    const type = formData.find(item => item.name === 'type')

    if (!file || !propertyId || !type || !file.filename) {
      throw new Error('Missing required fields')
    }

    // Generate a unique filename
    const fileExt = file.filename.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${propertyId.data.toString()}/${fileName}`

    // Upload file
    const { error: uploadError } = await supabase.storage
      .from('properties')
      .upload(filePath, file.data)

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
      throw uploadError
    }

    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('properties')
      .getPublicUrl(filePath)

    // Insert into media table using service role to bypass RLS
    const { data: mediaData, error: mediaError } = await supabase
      .from('media')
      .insert({
        property: propertyId.data.toString(),
        type: type.data.toString(),
        name: file.filename,
        link: filePath
      })
      .select()
      .single()

    if (mediaError) {
      console.error('Media table insert error:', mediaError)
      throw mediaError
    }

    return {
      id: mediaData.id,
      name: file.filename,
      type: type.data.toString(),
      link: publicUrl
    }
  } catch (error: any) {
    console.error('Error uploading file:', error)
    throw createError({
      statusCode: 500,
      message: error?.message || 'Error uploading file'
    })
  }
}) 