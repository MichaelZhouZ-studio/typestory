import { useEffect, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

import type { TemplateGalleryApi } from '@tylina/editor-host/template-gallery'
import {
  createRenderedEventDetail,
  emitRenderedEvent,
  subscribeRenderedSnapshotRequests,
  type EditorState
} from '../editor/state'
import { createWindowDocumentTitle } from './chrome'

export function useWindowEditorEffects({
  activeWorkspaceTitle,
  editorState,
  templateGallery,
  setTemplateGalleryInitialSelectedSpec,
  setIsTemplateGalleryOpen
}: {
  activeWorkspaceTitle: string
  editorState: EditorState
  templateGallery: TemplateGalleryApi | undefined
  setTemplateGalleryInitialSelectedSpec: Dispatch<SetStateAction<string | null>>
  setIsTemplateGalleryOpen: Dispatch<SetStateAction<boolean>>
}): void {
  const [typkTitle, setTypkTitle] = useState<string | null>(null)
  useEffect(() => {
    const onTypkOpened = (event: Event) => {
      const packagePath = (event as CustomEvent<{ packagePath?: string }>).detail?.packagePath
      if (!packagePath) return
      const segments = packagePath.split(/[\\/]/)
      const name = segments[segments.length - 1]
      setTypkTitle(name.replace(/\.typk$/i, ''))
    }
    window.addEventListener('typestory:typk-opened', onTypkOpened)
    return () => window.removeEventListener('typestory:typk-opened', onTypkOpened)
  }, [])

  useEffect(() => {
    // v0.1.3 普通用户单文件视图：标题栏显示文档名，不暴露 main.typ 源码文件名。
    document.title = typkTitle ? `${typkTitle} - TypeStory` : createWindowDocumentTitle(activeWorkspaceTitle)
  }, [activeWorkspaceTitle, typkTitle])

  useEffect(() => {
    if (!templateGallery) return
    return templateGallery.onShowBrowser((payload) => {
      setTemplateGalleryInitialSelectedSpec(payload?.spec ?? null)
      setIsTemplateGalleryOpen(true)
    })
  }, [
    setIsTemplateGalleryOpen,
    setTemplateGalleryInitialSelectedSpec,
    templateGallery
  ])

  useEffect(() => {
    emitRenderedEvent(window, createRenderedEventDetail(editorState))
  }, [editorState])

  useEffect(() => subscribeRenderedSnapshotRequests(
    window,
    () => createRenderedEventDetail(editorState)
  ), [editorState])
}
