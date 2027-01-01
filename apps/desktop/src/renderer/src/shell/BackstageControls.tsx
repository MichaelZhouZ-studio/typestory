/**
 * TypeStory v0.1.3 Backstage real actions for v0.1.3-owned slots (BSL 1.1).
 * Only slots whose `data-owner` is `v0.1.3` render interactive controls;
 * every other position remains an aria-disabled placeholder.
 */
import { useCallback, useEffect, useState, type ReactElement } from 'react'
import type { TypkActivePackage } from '@tylina/editor-host/typestory-package'

export interface TypkBackstageController {
  active: TypkActivePackage | null
  status: string
  refresh(): Promise<void>
  openTypk(): Promise<void>
  save(): Promise<void>
  saveAs(): Promise<void>
}

export function useTypkBackstage(): TypkBackstageController {
  const [active, setActive] = useState<TypkActivePackage | null>(null)
  const [status, setStatus] = useState('')

  const refresh = useCallback(async () => {
    try {
      setActive(await window.tylina?.typestoryPackage?.getActive() ?? null)
    } catch (error) {
      setStatus(`读取文档信息失败：${(error as Error).message}`)
    }
  }, [])

  useEffect(() => {
    const sync = () => void refresh()
    window.addEventListener('typestory:typk-opened', sync)
    window.addEventListener('typestory:typk-saved', sync)
    return () => {
      window.removeEventListener('typestory:typk-opened', sync)
      window.removeEventListener('typestory:typk-saved', sync)
    }
  }, [refresh])

  const openTypk = useCallback(async () => {
    try {
      const chosen = await window.tylina?.typestoryPackage?.pickOpen()
      if (chosen) {
        setStatus('')
        window.dispatchEvent(new CustomEvent('typestory:open-typk-path', { detail: { path: chosen } }))
      }
    } catch (error) {
      setStatus(`打开失败：${(error as Error).message}`)
    }
  }, [])

  const save = useCallback(async () => {
    try {
      const result = await window.tylina?.typestoryPackage?.save()
      if (!result) return
      setStatus(`已保存 ${result.fileCount} 个文件（写后校验通过）`)
      await refresh()
      window.dispatchEvent(new CustomEvent('typestory:typk-saved', { detail: result }))
    } catch (error) {
      setStatus(`保存失败：${(error as Error).message}`)
    }
  }, [refresh])

  const saveAs = useCallback(async () => {
    try {
      const chosen = await window.tylina?.typestoryPackage?.pickSaveAs()
      if (!chosen) return
      const result = await window.tylina?.typestoryPackage?.saveAs(chosen)
      setStatus(`已另存为 ${chosen}（写后校验通过）`)
      await refresh()
      window.dispatchEvent(new CustomEvent('typestory:typk-saved', { detail: result }))
    } catch (error) {
      setStatus(`另存为失败：${(error as Error).message}`)
    }
  }, [refresh])

  return { active, status, refresh, openTypk, save, saveAs }
}

export function BackstageProperties({ active }: { active: TypkActivePackage | null }): ReactElement {
  if (!active) {
    return (
      <div className="tsBackstageAction" data-testid="ts-backstage-info-properties">
        <span className="tsBackstageSlotLabel">属性</span>
        <span>尚未打开 .typk 单文件文档</span>
      </div>
    )
  }
  const name = active.manifest.metadata.name || active.packagePath.split(/[\\/]/).pop() || '未命名'
  return (
    <div className="tsBackstageAction" data-testid="ts-backstage-info-properties" data-active-package="true">
      <span className="tsBackstageSlotLabel">属性</span>
      <dl className="tsBackstageProperties">
        <div><dt>文档名</dt><dd>{name}</dd></div>
        <div><dt>Typst 版本</dt><dd>{active.manifest.typstVersion}</dd></div>
        <div><dt>包 / 字体</dt><dd>{active.manifest.packages.length} / {active.manifest.fonts.length}</dd></div>
        <div><dt>状态</dt><dd>{active.dirty ? '有未保存更改' : '已与单文件同步'}</dd></div>
      </dl>
    </div>
  )
}
