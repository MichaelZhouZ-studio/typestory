/**
 * TypeStory `.typk` single-file lifecycle bridge (BSL 1.1, v0.1.3).
 * Shell only invokes package open/save IPC; it never creates a second document model.
 */
import type { IpcRenderer } from 'electron'
import {
  TYPESTORY_PACKAGE_CHANNELS,
  type TypeStoryPackageApi
} from '@tylina/editor-host/typestory-package'

export function createTypeStoryPackagePreloadApi(
  ipcRenderer: Pick<IpcRenderer, 'invoke'>
): TypeStoryPackageApi {
  return {
    open(packagePath) {
      return ipcRenderer.invoke(TYPESTORY_PACKAGE_CHANNELS.open, packagePath)
    },
    save() {
      return ipcRenderer.invoke(TYPESTORY_PACKAGE_CHANNELS.save)
    },
    saveAs(targetPath) {
      return ipcRenderer.invoke(TYPESTORY_PACKAGE_CHANNELS.saveAs, targetPath)
    },
    pickOpen() {
      return ipcRenderer.invoke(TYPESTORY_PACKAGE_CHANNELS.pickOpen)
    },
    pickSaveAs() {
      return ipcRenderer.invoke(TYPESTORY_PACKAGE_CHANNELS.pickSaveAs)
    },
    getActive() {
      return ipcRenderer.invoke(TYPESTORY_PACKAGE_CHANNELS.getActive)
    },
    listFiles() {
      return ipcRenderer.invoke(TYPESTORY_PACKAGE_CHANNELS.listFiles)
    }
  }
}
