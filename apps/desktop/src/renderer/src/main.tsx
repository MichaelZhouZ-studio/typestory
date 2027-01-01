import { StrictMode, useEffect, useRef, type JSX } from 'react'
import { createRoot } from 'react-dom/client'
import { mountEditorWindow } from '@tylina/editor'
import { ShellSkeleton } from './shell/ShellSkeleton'

const version = typeof __TYPESTORY_VERSION__ === 'string' ? __TYPESTORY_VERSION__ : '0.0.0'

/**
 * Thin mount adapter: the real Tylina editor (source-backed Document surface) is
 * mounted unchanged inside the TypeStory shell. No second document model lives here.
 */
function EditorMount(): JSX.Element {
  const hostRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const mounted = mountEditorWindow(host, window.tylina ?? {})
    return () => mounted.dispose()
  }, [])
  return <div ref={hostRef} className="tsEditorMount" data-testid="typestory-editor-mount" />
}

function TypeStoryRenderer(): JSX.Element {
  return (
    <ShellSkeleton version={version}>
      <EditorMount />
    </ShellSkeleton>
  )
}

const root = createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <StrictMode>
    <TypeStoryRenderer />
  </StrictMode>
)
