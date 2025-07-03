import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing required environment variables for Supabase')
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw new Error('No file ID provided')
    }

    // Delete from Supabase Storage
    const { error } = await supabase.storage
      .from('properties')
      .remove([id])

    if (error) throw error

    return { success: true }
  } catch (error) {
    console.error('Error deleting file:', error)
    throw createError({
      statusCode: 500,
      message: 'Error deleting file'
    })
  }
}) 