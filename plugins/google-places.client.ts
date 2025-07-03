/// <reference types="@types/google.maps" />

declare global {
  interface Window {
    google: typeof google
  }
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const apiKey = config.public.googleMapsApiKey
  let scriptPromise: Promise<void> | null = null

  const loadGoogleMapsScript = () => {
    if (scriptPromise) {
      return scriptPromise
    }

    scriptPromise = new Promise<void>((resolve) => {
      if (window.google) {
        resolve()
        return
      }

      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      script.setAttribute('loading', 'async')
      script.async = true
      script.defer = true
      document.head.appendChild(script)

      script.onload = () => {
        resolve()
      }

      script.onerror = () => {
        scriptPromise = null
        console.error('Failed to load Google Maps script')
      }
    })

    return scriptPromise
  }

  return {
    provide: {
      places: {
        async initAutocomplete(input: HTMLInputElement, options: any) {
          await loadGoogleMapsScript()
          return new google.maps.places.Autocomplete(input, options)
        }
      }
    }
  }
}) 