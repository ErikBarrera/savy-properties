import { Storage } from '@google-cloud/storage'

// Initialize storage with credentials
const storage = new Storage({
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
  credentials: {
    client_email: process.env.GOOGLE_CLOUD_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_CLOUD_PRIVATE_KEY?.replace(/\\n/g, '\n')
  }
})

// Get reference to the bucket
const bucketName = process.env.GOOGLE_CLOUD_BUCKET_NAME
if (!bucketName) {
  throw new Error('GOOGLE_CLOUD_BUCKET_NAME environment variable is not set')
}

const bucket = storage.bucket(bucketName)

export const uploadToGCS = async (file: Buffer, path: string, contentType: string): Promise<string> => {
  try {
    const blob = bucket.file(path)
    const blobStream = blob.createWriteStream({
      metadata: {
        contentType
      }
    })

    return new Promise((resolve, reject) => {
      blobStream.on('error', (error) => {
        reject(error)
      })

      blobStream.on('finish', async () => {
        // Since UBLA is enabled, we don't need to make the file public
        // The bucket should already have public access configured through IAM
        const publicUrl = `https://storage.googleapis.com/${bucketName}/${blob.name}`
        resolve(publicUrl)
      })

      blobStream.end(file)
    })
  } catch (error) {
    console.error('Error uploading to GCS:', error)
    throw error
  }
}

export const deleteFromGCS = async (path: string): Promise<void> => {
  try {
    const file = bucket.file(path)
    await file.delete()
  } catch (error) {
    console.error('Error deleting from GCS:', error)
    throw error
  }
}

export const getFileUrl = async (filename: string) => {
  try {
    const [url] = await bucket.file(filename).getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    })
    return url
  } catch (error) {
    console.error('Error generating signed URL:', error)
    throw error
  }
}

export default storage 