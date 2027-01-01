import { useEffect, useRef, useState } from 'react'
import type { ApplicationLifecycleApi } from '@tylina/editor-host/application-lifecycle'
import type { WorkspacePersistenceApi, PersistedRecentEntry, PersistedWorkspaceOpenResult } from '@tylina/editor-host/workspace-persistence'
import { createWorkspacePathRelative } from '@tylina/editor-host/workspace-path'
import { isTypkPath } from '@tylina/editor-host/typestory-package'
import { createDraftWorkspaceOpenResult } from './open-result'
import { createWorkspaceOpening, type WorkspaceOpeningOptions } from './workspace-opening'

export function useWorkspaceOpening(options: WorkspaceOpeningOptions & {
  persistence: WorkspacePersistenceApi | undefined
  lifecycle: ApplicationLifecycleApi | undefined
}) {
  const latest = useRef(options)
  latest.current = options
  const [opening] = useState(() => createWorkspaceOpening(() => latest.current))
  useEffect(() => () => { opening.invalidate() }, [opening])
  useEffect(() => options.lifecycle?.onOpenWorkspace?.((request, load = undefined) =>
    opening.open(load ?? (() => 'entry' in request ? latest.current.persistence?.openRecentEntry(request.entry) ?? null : null), request)
  ), [options.lifecycle, opening])
  useEffect(() => options.lifecycle?.onCancelWorkspaceOpen?.(opening.invalidate), [options.lifecycle, opening])
  useEffect(() => options.lifecycle?.onCanChangeWorkspace?.(() => latest.current.canNavigate()), [options.lifecycle])
  useEffect(() => options.lifecycle?.onReadWorkspace?.(() => ({
    workspace: latest.current.current(),
    sourceRevision: latest.current.sourceRevision()
  })), [options.lifecycle])
  const report = (error: unknown) => console.error('Open workspace failed', error)
  const openTypkPathRef = useRef<(path: string) => void>(() => {})
  useEffect(() => {
    const listener = (event: Event) => {
      const path = (event as CustomEvent<{ path?: string }>).detail?.path
      if (typeof path === 'string') openTypkPathRef.current(path)
    }
    window.addEventListener('typestory:open-typk-path', listener)
    return () => window.removeEventListener('typestory:open-typk-path', listener)
  }, [])
  useEffect(() => {
    const listener = (event: Event) => {
      const rel = (event as CustomEvent<{ path?: string }>).detail?.path
      if (typeof rel !== 'string' || rel.includes('..')) return
      void (async () => {
        const active = await window.tylina?.typestoryPackage?.getActive()
        if (!active) return
        const fullPath = `${active.workspaceRoot}/${rel.replace(/^\/+/, '')}`
        await opening.open(() => latest.current.persistence?.openTypstPath(fullPath) ?? null)
      })().catch(report)
    }
    window.addEventListener('typestory:open-internal-file', listener)
    return () => window.removeEventListener('typestory:open-internal-file', listener)
  }, [])
  const openingResult = {
    invalidate: opening.invalidate,
    handleOpenPreparedWorkspace(result: PersistedWorkspaceOpenResult) {
      const { workspace } = result
      const relative = (path: string | null | undefined) => path == null ? path
        : createWorkspacePathRelative({ rootPath: workspace.rootPath, path })
      void opening.open(() => result, { main: relative(workspace.mainFilePath),
        file: relative(workspace.activeSourceFilePath) }).catch(report)
    },
    async handleRequestOpenItem(kind: 'file' | 'workspace' = 'file'): Promise<'file' | 'workspace' | null> {
      const persistence = latest.current.persistence
      if (!persistence) return null
      let openedKind: 'file' | 'workspace' = kind
      try {
        const success = await opening.open(async () => {
          const result = await (kind === 'workspace' ? persistence.openWorkspaceFolder() : persistence.openTypstFile())
          if (result) openedKind = result.recentEntry.kind === 'workspace' ? 'workspace' : 'file'
          return result
        })
        return success ? openedKind : null
      } catch (error) { report(error); return null }
    },
    handleOpenTypstPath(path: string) {
      const location: { main?: string; file?: string } = {}
      void (async () => {
        // v0.1.3 单文件红线：.typk 先由 TypeStory 解到 C 盘内部临时工作区，
        // 再以内部 entrypoint 打开 Tylina workspace；临时目录对用户不可见。
        let entry = path
        if (isTypkPath(path)) {
          const packageApi = window.tylina?.typestoryPackage
          if (!packageApi) throw new Error('TypeStory 单文件桥接不可用')
          const opened = await packageApi.open(path)
          entry = opened.entrypointPath
        }
        const result = await opening.open(async () => {
          const openedResult = await latest.current.persistence?.openTypstPath(entry)
          if (openedResult?.workspace.mainFilePath) {
            const relative = createWorkspacePathRelative({
              rootPath: openedResult.workspace.rootPath,
              path: openedResult.workspace.mainFilePath
            })
            if (relative) location.main = location.file = relative
          }
          return openedResult ?? null
        }, location)
        if (isTypkPath(path) && result) {
          window.dispatchEvent(new CustomEvent('typestory:typk-opened', { detail: { packagePath: path } }))
        }
      })().catch(report)
    },
    handleCreateDraftWorkspace() {
      void opening.open(() => createDraftWorkspaceOpenResult({ source: '', now: Date.now() })).catch(report)
    },
    handleOpenRecentEntry(entry: PersistedRecentEntry) {
      void opening.open(() => latest.current.persistence?.openRecentEntry(entry) ?? null).catch(report)
    }
  }
  openTypkPathRef.current = openingResult.handleOpenTypstPath
  return openingResult
}
