import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id')
    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Post ID is required'
      })
    }

    const supabase = await serverSupabaseClient(event)
    
    // Delete post from database
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Database error:', error)
      throw createError({
        statusCode: 500,
        statusMessage: 'Error deleting post'
      })
    }

    return {
      success: true,
      message: 'Post deleted successfully'
    }

  } catch (error: any) {
    console.error('Error deleting post:', error)
    
    if (error.statusCode) {
      throw error
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Error deleting post'
    })
  }
}) 