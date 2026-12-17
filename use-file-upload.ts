import { useCallback, useRef, useState } from 'react'

/**
 * Remplace `useFileUpload` de @softr/sdk : même forme (files, isUploading, upload, remove), mais les fichiers
 * partent vers /api/upload (stockés dans la base). Le premier argument n'est plus utilisé.
 */

export type UploadedFile = {
  status: 'done'
  id: string
  url: string
  filename: string
  type: string
}

type Item =
  | UploadedFile
  | { status: 'uploading'; id: string; filename: string; progress: number; cancel: () => void }
  | { status: 'error'; id: string; filename: string; error: Error }

type Dispatch = (update: (previous: Item[]) => Item[]) => void

function send(file: File, onProgress: (percent: number) => void, signal: AbortSignal): Promise<Omit<UploadedFile, 'status'>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const body = new FormData()
    body.append('file', file)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    signal.addEventListener('abort', () => {
      xhr.abort()
      reject(new DOMException('Upload cancelled', 'AbortError'))
    })
    xhr.onload = () => {
      let answer: any = null
      try {
        answer = JSON.parse(xhr.responseText)
      } catch {
        answer = null
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error(answer?.error ?? `L’envoi a échoué (${xhr.status}).`))
        return
      }
      if (!answer || typeof answer.url !== 'string') {
        reject(new Error('Réponse inattendue du serveur.'))
        return
      }
      resolve(answer)
    }
    xhr.onerror = () => reject(new Error('L’envoi a échoué : problème de réseau.'))
    xhr.open('POST', '/api/upload')
    xhr.send(body)
  })
}

export function useFileUpload(
  _action?: unknown,
  options?: { initialAttachments?: Array<Omit<UploadedFile, 'status'>> },
) {
  const [files, setFiles] = useState<Item[]>(() =>
    (options?.initialAttachments ?? []).map((a) => ({ ...a, status: 'done' as const })),
  )
  const counter = useRef(0)
  const dispatch = setFiles as Dispatch

  const upload = useCallback(
    (file: File) => {
      const id = String(++counter.current)
      const controller = new AbortController()
      const cancel = () => {
        controller.abort()
        dispatch((previous) => previous.filter((item) => item.id !== id))
      }
      dispatch((previous) => [
        ...previous,
        { status: 'uploading', id, filename: file.name, progress: 0, cancel },
      ])
      send(
        file,
        (progress) =>
          dispatch((previous) =>
            previous.map((item) =>
              item.id === id && item.status === 'uploading' ? { ...item, progress } : item,
            ),
          ),
        controller.signal,
      )
        .then((attachment) =>
          dispatch((previous) =>
            previous.map((item) => (item.id === id ? { ...attachment, status: 'done' as const } : item)),
          ),
        )
        .catch((error) => {
          if (controller.signal.aborted) return
          dispatch((previous) =>
            previous.map((item) =>
              item.id === id
                ? {
                    status: 'error' as const,
                    id,
                    filename: file.name,
                    error: error instanceof Error ? error : new Error('Upload failed'),
                  }
                : item,
            ),
          )
        })
    },
    [dispatch],
  )

  const remove = useCallback(
    (id: string) => dispatch((previous) => previous.filter((item) => item.id !== id)),
    [dispatch],
  )

  return { files, isUploading: files.some((f) => f.status === 'uploading'), upload, remove }
}
