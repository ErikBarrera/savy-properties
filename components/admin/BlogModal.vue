<template>
  <v-dialog
    :model-value="isOpen"
    @update:model-value="handleOverlayClick"
    max-width="1200px"
  >
    <v-card class="rounded-lg">
      <v-card-title class="px-6 py-4 rounded-t-lg">
        <span class="text-lg font-semibold">
          {{ editingPost ? 'Editar Publicación' : 'Crear Nueva Publicación' }}
        </span>
      </v-card-title>
      
      <v-card-text class="px-6 py-4">
        <form @submit.prevent="savePost" class="space-y-6">
          <!-- Title -->
          <v-text-field
            v-model="form.title"
            label="Título"
            variant="outlined"
            placeholder="Enter post title..."
          />



          <!-- Summary -->
          <v-textarea
            v-model="form.summary"
            label="Descripción"
            variant="outlined"
            rows="3"
            placeholder="Brief description of the post..."
          />

          <!-- Content Editor -->
          <div>
            <label class="block text-m font-medium mb-2">
              Contenido
            </label>
            <div class="border border-gray-300 rounded-md bg-white">
              <!-- Toolbar -->
              <div class="border-b flex flex-wrap gap-1 bg-gray-50">
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().toggleBold().run()"
                  :color="editor?.isActive('bold') ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-format-bold</v-icon>
                </v-btn>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().toggleItalic().run()"
                  :color="editor?.isActive('italic') ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-format-italic</v-icon>
                </v-btn>
                <div class="w-px h-6 bg-gray-300 mx-1"></div>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().toggleHeading({ level: 1 }).run()"
                  :color="editor?.isActive('heading', { level: 1 }) ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  H1
                </v-btn>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()"
                  :color="editor?.isActive('heading', { level: 2 }) ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  H2
                </v-btn>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()"
                  :color="editor?.isActive('heading', { level: 3 }) ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  H3
                </v-btn>
                <div class="w-px h-6 bg-gray-300 mx-1"></div>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().toggleBulletList().run()"
                  :color="editor?.isActive('bulletList') ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-format-list-bulleted</v-icon>
                </v-btn>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().toggleOrderedList().run()"
                  :color="editor?.isActive('orderedList') ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-format-list-numbered</v-icon>
                </v-btn>
                <div class="w-px h-6 bg-gray-300 mx-1"></div>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().setTextAlign('left').run()"
                  :color="editor?.isActive({ textAlign: 'left' }) ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-format-align-left</v-icon>
                </v-btn>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().setTextAlign('center').run()"
                  :color="editor?.isActive({ textAlign: 'center' }) ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-format-align-center</v-icon>
                </v-btn>
                <v-btn
                  size="small"
                  variant="text"
                  @click="editor?.chain().focus().setTextAlign('right').run()"
                  :color="editor?.isActive({ textAlign: 'right' }) ? 'primary' : undefined"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-format-align-right</v-icon>
                </v-btn>
                <div class="w-px h-6 bg-gray-300 mx-1"></div>
                <v-btn
                  size="small"
                  variant="text"
                  @click="insertImage"
                  :disabled="!editor"
                >
                  <v-icon size="16">mdi-image</v-icon>
                </v-btn>
              </div>
              
              <!-- Editor -->
              <div class="p-4 min-h-[400px]">
                <ClientOnly>
                  <editor-content :editor="editor" class="prose max-w-none" />
                </ClientOnly>
              </div>
            </div>
          </div>

          <!-- Featured Image -->
          <div>
            <v-file-input
              v-model="selectedImage"
              accept="image/*"
              variant="outlined"
              prepend-icon="mdi-image"
              label="Imagen destacada"
              hint="Imagen que se mostrará en la parte superior de la publicación"
              persistent-hint
              :show-size="true"
              :chips="true"
            />
            
            <!-- Image Preview -->
            <div v-if="imagePreview" class="mt-4">
              <img 
                :src="imagePreview" 
                alt="Preview" 
                class="max-w-full h-48 object-cover rounded-lg border border-gray-200"
              />
              <div class="flex items-center justify-between mt-2">
                <span class="text-sm text-gray-600">
                  {{ selectedImage ? 'Nueva imagen seleccionada' : 'Imagen actual del post' }}
                </span>
                <v-btn
                  size="small"
                  variant="text"
                  color="error"
                  @click="removeImage"
                >
                  Eliminar imagen
                </v-btn>
              </div>
            </div>
          </div>

          <!-- Hidden file input for inline images -->
          <input
            ref="inlineImageInput"
            type="file"
            accept="image/*"
            @change="handleInlineImageUpload"
            class="hidden"
          />

          <!-- PDF Attachment (Optional) -->
          <div>
            <v-file-input
              v-model="selectedFile"
              accept=".pdf"
              variant="outlined"
              prepend-icon="mdi-file-pdf-box"
              label="Archivo PDF (Opcional)"
              hint="Subir un archivo PDF para proporcionar una opción de descarga para los lectores"
              persistent-hint
            />
            
            <!-- Existing PDF File Display -->
            <div v-if="props.editingPost?.file_url && !selectedFile" class="mt-4">
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div class="flex items-center">
                  <v-icon class="mr-3 text-red-500">mdi-file-pdf-box</v-icon>
                  <div>
                    <span class="text-sm font-medium text-gray-900">
                      Archivo PDF actual
                    </span>
                    <div class="text-xs text-gray-500">
                      {{ props.editingPost.file_url.split('/').pop() }}
                    </div>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <v-btn
                    size="small"
                    variant="text"
                    color="primary"
                    @click="downloadExistingFile"
                  >
                    <v-icon size="16">mdi-download</v-icon>
                  </v-btn>
                  <v-btn
                    size="small"
                    variant="text"
                    color="error"
                    @click="removeExistingFile"
                  >
                    <v-icon size="16">mdi-delete</v-icon>
                  </v-btn>
                </div>
              </div>
            </div>
          </div>
        </form>
      </v-card-text>

      <v-card-actions class="px-6 py-4 rounded-b-lg">
        <v-spacer />
        <v-btn
          variant="text"
          @click="closeModal"
        >
          Cancel
        </v-btn>
        <v-btn
          color="primary"
          @click="savePost"
          :disabled="saving || !form.title"
          class="bg-blue-600 hover:bg-blue-700"
        >
          <v-progress-circular
            v-if="saving"
            indeterminate
            size="16"
            color="white"
            class="mr-2"
          />
          {{ saving ? 'Saving...' : 'Guardar' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import TextAlign from '@tiptap/extension-text-align'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  editingPost: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'saved'])

const saving = ref(false)
const selectedFile = ref(null)
const selectedImage = ref(null)
const imagePreview = ref(null)
const inlineImageInput = ref(null)
const removeExistingFileFlag = ref(false)

const form = ref({
  title: '',
  summary: '',
  content_html: ''
})

// Initialize Tiptap editor using useEditor composable
const editor = useEditor({
  extensions: [
    StarterKit,
    Link,
    Image,
    TextAlign.configure({
      types: ['heading', 'paragraph']
    })
  ],
  content: '',
  onUpdate: ({ editor }) => {
    if (editor) {
      form.value.content_html = editor.getHTML()
    }
  },
  editorProps: {
    attributes: {
      class: 'prose max-w-none focus:outline-none',
    },
  }
})

// Watch for selectedImage changes to handle file selection
watch(selectedImage, (newValue) => {
  if (newValue) {
    // Handle both single file and array of files
    const file = Array.isArray(newValue) ? newValue[0] : newValue
    // Create preview URL for new uploads
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  } else {
    // If file is cleared, only clear the preview if we're not editing an existing post with an image
    if (!props.editingPost?.image_url) {
      imagePreview.value = null
    } 
  }
})

// Watch for selectedFile changes to handle PDF file selection
watch(selectedFile, (newValue) => {
  if (newValue) {
    // Handle both single file and array of files
    const file = Array.isArray(newValue) ? newValue[0] : newValue
  } 
})

// Watch for modal opening to update editor content
watch(() => props.isOpen, async (newValue) => {
  if (newValue) {
    await nextTick()
    if (props.editingPost) {
      // Editing existing post
      form.value = {
        title: props.editingPost.title,
        summary: props.editingPost.summary || '',
        content_html: props.editingPost.content_html || ''
      }
      // Set image preview if post has an image (but don't set as file input)
      if (props.editingPost.image_url) {
        imagePreview.value = props.editingPost.image_url
      } else {
        imagePreview.value = null
      }
      // Clear any selected files when editing
      selectedImage.value = null
      selectedFile.value = null
      removeExistingFileFlag.value = false
    } else {
      // Creating new post
      form.value = {
        title: '',
        summary: '',
        content_html: ''
      }
      imagePreview.value = null
      selectedImage.value = null
      selectedFile.value = null
      removeExistingFileFlag.value = false
    }
    
    // Update editor content
    if (editor.value) {
      setTimeout(() => {
        if (props.editingPost && props.editingPost.content_html) {
          editor.value.commands.setContent(props.editingPost.content_html)
        } else {
          editor.value.commands.clearContent()
        }
      }, 100)
    }
  }
})

const closeModal = () => {
  emit('close')
  // Reset form
  form.value = {
    title: '',
    summary: '',
    content_html: ''
  }
  if (editor.value) {
    editor.value.commands.clearContent()
  }
  selectedFile.value = null
  selectedImage.value = null
  imagePreview.value = null
}

const handleOverlayClick = () => {
  // Same functionality as closeModal when clicking outside
  closeModal()
}





const removeImage = () => {
  selectedImage.value = null
  imagePreview.value = null
  // Force the file input to update by triggering a re-render
  nextTick(() => {
    // This ensures the v-file-input reflects the cleared state
  })
}

const downloadExistingFile = () => {
  if (props.editingPost?.file_url) {
    window.open(props.editingPost.file_url, '_blank')
  }
}

const removeExistingFile = () => {
  // Set flag to remove the existing file when saving
  removeExistingFileFlag.value = true
}

const insertImage = () => {
  inlineImageInput.value?.click()
}

const handleInlineImageUpload = async (event) => {
  const file = event.target.files[0]
  if (!file || !editor.value) return

  try {
    // Create a temporary URL for preview
    const tempUrl = URL.createObjectURL(file)
    
    // Insert the image into the editor immediately for better UX
    editor.value.chain().focus().setImage({ src: tempUrl }).run()
    
    // Upload the image to Supabase
    const formData = new FormData()
    formData.append('image', file)
    
    const response = await $fetch('/api/media/upload-inline', {
      method: 'POST',
      body: formData
    })
    
    if (response.link) {
      // Replace the temporary URL with the actual uploaded URL
      const currentContent = editor.value.getHTML()
      const updatedContent = currentContent.replace(tempUrl, response.link)
      editor.value.commands.setContent(updatedContent)
    }
    
    // Clean up the temporary URL
    URL.revokeObjectURL(tempUrl)
    
  } catch (error) {
    console.error('Error uploading inline image:', error)
    // Remove the image if upload failed
    editor.value.chain().focus().deleteSelection().run()
  }
  
  // Reset the file input
  event.target.value = ''
}

const savePost = async () => {
  try {
    saving.value = true
    
    // Get the latest content from the editor
    if (editor.value) {
      form.value.content_html = editor.value.getHTML()
    }
    
    const formData = new FormData()
    formData.append('title', form.value.title)
    formData.append('summary', form.value.summary)
    formData.append('content_html', form.value.content_html)
    
    if (selectedImage.value) {
      // Handle both single file and array of files
      const imageFile = Array.isArray(selectedImage.value) ? selectedImage.value[0] : selectedImage.value
      formData.append('image', imageFile)
    } 
    
    if (selectedFile.value) {
      // Handle both single file and array of files
      const pdfFile = Array.isArray(selectedFile.value) ? selectedFile.value[0] : selectedFile.value
      formData.append('file', pdfFile)
    } else if (removeExistingFileFlag.value) {
      // User wants to remove the existing file
      formData.append('remove_file', 'true')
    } 
    
    const url = props.editingPost 
      ? `/api/blog/posts/${props.editingPost.id}`
      : '/api/blog/posts'
    
    const method = props.editingPost ? 'PUT' : 'POST'
    
    
    const { data, error } = await $fetch(url, {
      method,
      body: formData
    })
    
    if (error) {
      console.error('Error saving post:', error)
      // You might want to show an error message to the user
    } else {
      emit('saved', data)
      closeModal()
    }
  } catch (error) {
    console.error('Error saving post:', error)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.prose {
  line-height: 1.6;
  color: #374151;
}

.prose h1, .prose h2, .prose h3, .prose h4, .prose h5, .prose h6 {
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  font-weight: 600;
  color: #111827;
}

.prose h1 {
  font-size: 2em;
}

.prose h2 {
  font-size: 1.5em;
}

.prose h3 {
  font-size: 1.25em;
}

.prose p {
  margin-bottom: 1em;
}

.prose ul, .prose ol {
  margin-bottom: 1em;
  padding-left: 1.5em;
}

.prose li {
  margin-bottom: 0.25em;
}

.prose strong {
  font-weight: 600;
}

.prose em {
  font-style: italic;
}

/* Tiptap Editor Styles */
:deep(.ProseMirror) {
  outline: none;
  min-height: 400px;
  padding: 1rem;
  line-height: 1.6;
  background-color: white !important;
  color: #374151 !important;
}

:deep(.ProseMirror p.is-editor-empty:first-child::before) {
  color: #adb5bd;
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
}

:deep(.ProseMirror h1) {
  font-size: 2em;
  font-weight: 700;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  color: #111827;
}

:deep(.ProseMirror h2) {
  font-size: 1.5em;
  font-weight: 600;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  color: #111827;
}

:deep(.ProseMirror h3) {
  font-size: 1.25em;
  font-weight: 600;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
  color: #111827;
}

:deep(.ProseMirror p) {
  margin-bottom: 1em;
  line-height: 1.7;
}

:deep(.ProseMirror ul), :deep(.ProseMirror ol) {
  padding-left: 1.5em;
  margin-bottom: 1em;
}

:deep(.ProseMirror li) {
  margin-bottom: 0.5em;
  line-height: 1.6;
}

:deep(.ProseMirror strong) {
  font-weight: 700;
  color: #111827;
}

:deep(.ProseMirror em) {
  font-style: italic;
  color: #4b5563;
}

:deep(.ProseMirror blockquote) {
  border-left: 4px solid #e5e7eb;
  padding-left: 1rem;
  margin: 1rem 0;
  font-style: italic;
  color: #6b7280;
}

:deep(.ProseMirror img) {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 1rem 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

:deep(.ProseMirror img.ProseMirror-selectednode) {
  outline: 2px solid #3b82f6;
}
</style> 