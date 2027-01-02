import { describe, expect, test, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  showOpenDialog: vi.fn()
}))

vi.mock('electron', () => ({
  dialog: {
    showOpenDialog: mocks.showOpenDialog,
    showSaveDialog: vi.fn(),
    showMessageBox: vi.fn()
  }
}))

import { TYPESTORY_PACKAGE_CHANNELS } from '@tylina/editor-host/typestory-package'
import { registerTypestoryPackageIpc } from '../../../src/main/typestory-package/ipc'

describe('TypeStory package IPC', () => {
  test('Backstage open picker accepts both .typ and .typk files', async () => {
    const handlers = new Map<string, (event: unknown, value: unknown) => unknown>()
    const service = {
      open: vi.fn(),
      save: vi.fn(),
      saveAs: vi.fn(),
      getActive: vi.fn(),
      listFiles: vi.fn()
    }
    mocks.showOpenDialog.mockResolvedValue({
      canceled: false,
      filePaths: ['C:\\docs\\plain.typ']
    })
    const window = { isDestroyed: () => false }
    registerTypestoryPackageIpc({
      handle(channel: string, handler: (event: unknown, value: unknown) => unknown) {
        handlers.set(channel, handler)
      }
    } as never, service as never, () => window as never)

    const pickOpen = handlers.get(TYPESTORY_PACKAGE_CHANNELS.pickOpen)
    expect(pickOpen).toBeDefined()
    await expect(pickOpen?.({}, undefined)).resolves.toBe('C:\\docs\\plain.typ')

    expect(mocks.showOpenDialog).toHaveBeenCalledWith(
      window,
      expect.objectContaining({
        properties: ['openFile'],
        filters: expect.arrayContaining([
          expect.objectContaining({ extensions: expect.arrayContaining(['typ', 'typk']) }),
          expect.objectContaining({ extensions: ['typ'] }),
          expect.objectContaining({ extensions: ['typk'] })
        ])
      })
    )
  })
})
