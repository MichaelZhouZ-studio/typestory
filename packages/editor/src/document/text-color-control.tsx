/**
 * Tylina 底座原子（MIT，见 NOTICE.md）：DocumentTextColorControl。
 *
 * v0.1.2 P0-4 从 selection-toolbar.tsx 原样抽取为独立模块，行为与 DOM 结构不变：
 * 色板 swatches + HSV 调色盘 + 十六进制输入 + RGB 三通道 + ✓ 应用。
 * 选区工具条与 TypeStory Ribbon 字色按钮共用这同一原子——同一取色能力不存在第二套实现。
 * 文案由调用方经 labels 传入（本模块不依赖 locale 上下文）。
 */
import IconCheck from '@tabler/icons-react/dist/esm/icons/IconCheck.mjs'
import IconPalette from '@tabler/icons-react/dist/esm/icons/IconPalette.mjs'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type JSX,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode
} from 'react'

export const TEXT_COLOR_SWATCHES = [
  '#24292f',
  '#6e7781',
  '#cf222e',
  '#bc4c00',
  '#1a7f37',
  '#0969da',
  '#8250df',
  '#bf3989'
] as const

export interface TextColorControlLabels {
  trigger: string
  palette: string
  hue: string
  hexColor: string
  applyColor: string
  red: string
  green: string
  blue: string
}

export interface TextColorControlProps {
  /** 选区/上下文变化时关闭浮层并复位。 */
  contextKey: string
  labels: TextColorControlLabels
  onColor: (color: string) => void
  onPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void
  triggerClassName?: string
  triggerTestId?: string
  triggerContent?: ReactNode
}

interface TextColorInputs {
  hex: string
  red: string
  green: string
  blue: string
  source: 'hex' | 'rgb'
}

interface HsvColor {
  hue: number
  saturation: number
  value: number
}

export function TextColorControl({
  contextKey,
  labels,
  onColor,
  onPointerDown,
  triggerClassName,
  triggerTestId,
  triggerContent
}: TextColorControlProps): JSX.Element {
  const controlRef = useRef<HTMLSpanElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const [isPaletteOpen, setIsPaletteOpen] = useState(false)
  const [hsv, setHsv] = useState<HsvColor>({ hue: 212, saturation: 96, value: 85 })
  const [inputs, setInputs] = useState<TextColorInputs>({
    hex: '#0969da',
    red: '9',
    green: '105',
    blue: '218',
    source: 'hex'
  })

  useEffect(() => {
    setIsOpen(false)
    setIsPaletteOpen(false)
    setInvalid(false)
  }, [contextKey])

  useEffect(() => {
    if (!isOpen) return
    const close = (): void => {
      setIsOpen(false)
      setIsPaletteOpen(false)
      setInvalid(false)
    }
    const closeOutside = (event: globalThis.PointerEvent): void => {
      if (event.target instanceof Node && controlRef.current?.contains(event.target)) return
      close()
    }
    const closeOnEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      close()
    }
    window.addEventListener('pointerdown', closeOutside, true)
    window.addEventListener('keydown', closeOnEscape, true)
    window.addEventListener('blur', close)
    return () => {
      window.removeEventListener('pointerdown', closeOutside, true)
      window.removeEventListener('keydown', closeOnEscape, true)
      window.removeEventListener('blur', close)
    }
  }, [isOpen])

  const applyColor = (color: string): void => {
    const normalized = normalizeTextColorInput(color)
    if (!normalized) {
      setInvalid(true)
      return
    }
    const rgb = textColorHexToRgb(normalized)
    setHsv(textColorHexToHsv(normalized))
    setInputs({
      hex: normalized,
      red: String(rgb.red),
      green: String(rgb.green),
      blue: String(rgb.blue),
      source: 'hex'
    })
    setInvalid(false)
    setIsOpen(false)
    setIsPaletteOpen(false)
    onColor(normalized)
  }
  const applyInputs = (): void => {
    if (inputs.source === 'hex') {
      applyColor(inputs.hex)
      return
    }
    const color = textColorRgbToHex(inputs)
    if (!color) {
      setInvalid(true)
      return
    }
    applyColor(color)
  }
  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    event.stopPropagation()
    if (event.key === 'Enter') {
      event.preventDefault()
      applyInputs()
    }
  }
  const handleHexChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const hex = event.currentTarget.value
    const normalized = normalizeTextColorInput(hex)
    setInvalid(false)
    setInputs((current) => {
      if (!normalized) return { ...current, hex, source: 'hex' }
      const rgb = textColorHexToRgb(normalized)
      setHsv(textColorHexToHsv(normalized))
      return {
        hex,
        red: String(rgb.red),
        green: String(rgb.green),
        blue: String(rgb.blue),
        source: 'hex'
      }
    })
  }
  const handleRgbChange = (
    channel: 'red' | 'green' | 'blue',
    event: ChangeEvent<HTMLInputElement>
  ): void => {
    const value = event.currentTarget.value
    setInvalid(false)
    setInputs((current) => {
      const next = { ...current, [channel]: value, source: 'rgb' as const }
      const hex = textColorRgbToHex(next)
      if (hex) setHsv(textColorHexToHsv(hex))
      return hex ? { ...next, hex } : next
    })
  }
  const updatePaletteColor = (next: HsvColor): void => {
    const hex = textColorHsvToHex(next)
    const rgb = textColorHexToRgb(hex)
    setHsv(next)
    setInvalid(false)
    setInputs({
      hex,
      red: rgb.red,
      green: rgb.green,
      blue: rgb.blue,
      source: 'hex'
    })
  }
  const updatePalettePoint = (event: PointerEvent<HTMLSpanElement>): void => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    updatePaletteColor({
      ...hsv,
      saturation: clampColorPercent(((event.clientX - rect.left) / rect.width) * 100),
      value: clampColorPercent((1 - ((event.clientY - rect.top) / rect.height)) * 100)
    })
  }

  return (
    <span className="documentTextColorControl" ref={controlRef}>
      <button
        type="button"
        className={triggerClassName}
        data-selection-action="setTextColor"
        data-testid={triggerTestId}
        data-active={isOpen ? 'true' : undefined}
        aria-pressed={isOpen}
        title={labels.trigger}
        aria-label={labels.trigger}
        onPointerDown={onPointerDown}
        onClick={() => {
          setInvalid(false)
          setIsPaletteOpen(false)
          setIsOpen((current) => !current)
        }}
      >
        {triggerContent ?? <IconPalette size={15} stroke={1.8} />}
      </button>
      {isOpen ? (
        <span
          aria-label={labels.trigger}
          className="documentTextColorPopover"
          data-document-interactive="true"
          role="dialog"
        >
          <span className="documentTextColorSwatches">
            {TEXT_COLOR_SWATCHES.map((color) => (
              <button
                aria-label={color}
                key={color}
                style={{ '--text-color-swatch': color } as CSSProperties}
                type="button"
                onPointerDown={onPointerDown}
                onClick={() => applyColor(color)}
              />
            ))}
          </span>
          {isPaletteOpen ? (
            <span className="documentTextColorPalette">
              <span
                aria-label={labels.palette}
                aria-valuetext={inputs.hex}
                className="documentTextColorPaletteField"
                role="slider"
                style={{ '--text-color-hue': hsv.hue } as CSSProperties}
                tabIndex={0}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId)
                  updatePalettePoint(event)
                }}
                onPointerMove={(event) => {
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    updatePalettePoint(event)
                  }
                }}
              >
                <span
                  className="documentTextColorPaletteMarker"
                  style={{
                    left: `${hsv.saturation}%`,
                    top: `${100 - hsv.value}%`
                  }}
                />
              </span>
              <input
                aria-label={labels.hue}
                className="documentTextColorHueInput"
                max="359"
                min="0"
                type="range"
                value={hsv.hue}
                onChange={(event) => updatePaletteColor({
                  ...hsv,
                  hue: Number(event.currentTarget.value)
                })}
                onKeyDown={(event) => event.stopPropagation()}
              />
            </span>
          ) : null}
          <span className="documentTextColorHexRow">
            <button
              aria-label={labels.palette}
              aria-pressed={isPaletteOpen}
              className="documentTextColorPaletteButton"
              type="button"
              onPointerDown={onPointerDown}
              onClick={() => setIsPaletteOpen((current) => !current)}
            >
              <IconPalette size={14} stroke={1.8} />
            </button>
            <input
              aria-invalid={invalid && inputs.source === 'hex'}
              aria-label={labels.hexColor}
              className="documentTextColorHexInput"
              maxLength={7}
              placeholder="#0969DA"
              spellCheck={false}
              value={inputs.hex}
              onChange={handleHexChange}
              onKeyDown={handleInputKeyDown}
            />
            <button
              aria-label={labels.applyColor}
              className="documentTextColorApplyButton"
              type="button"
              onPointerDown={onPointerDown}
              onClick={applyInputs}
            >
              <IconCheck size={14} stroke={2} />
            </button>
          </span>
          <span className="documentTextColorRgbRow">
            {(['red', 'green', 'blue'] as const).map((channel) => (
              <label key={channel}>
                <span>{channel[0].toUpperCase()}</span>
                <input
                  aria-invalid={invalid && inputs.source === 'rgb'}
                  aria-label={labels[channel]}
                  inputMode="numeric"
                  maxLength={3}
                  value={inputs[channel]}
                  onChange={(event) => handleRgbChange(channel, event)}
                  onKeyDown={handleInputKeyDown}
                />
              </label>
            ))}
          </span>
        </span>
      ) : null}
    </span>
  )
}

function normalizeTextColorInput(value: string): string | null {
  const trimmed = value.trim()
  const hex = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed
  if (hex.length !== 6 || !Array.from(hex).every(isHexDigit)) return null
  return `#${hex.toLowerCase()}`
}

function isHexDigit(value: string): boolean {
  const code = value.charCodeAt(0)
  return (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 70) ||
    (code >= 97 && code <= 102)
}

function textColorHexToRgb(color: string): Pick<TextColorInputs, 'red' | 'green' | 'blue'> {
  return {
    red: parseInt(color.slice(1, 3), 16).toString(),
    green: parseInt(color.slice(3, 5), 16).toString(),
    blue: parseInt(color.slice(5, 7), 16).toString()
  }
}

function textColorHexToHsv(color: string): HsvColor {
  const rgb = textColorHexToRgb(color)
  const red = Number(rgb.red) / 255
  const green = Number(rgb.green) / 255
  const blue = Number(rgb.blue) / 255
  const maximum = Math.max(red, green, blue)
  const minimum = Math.min(red, green, blue)
  const delta = maximum - minimum
  let hue = 0
  if (delta > 0) {
    if (maximum === red) hue = 60 * (((green - blue) / delta) % 6)
    else if (maximum === green) hue = 60 * (((blue - red) / delta) + 2)
    else hue = 60 * (((red - green) / delta) + 4)
  }
  if (hue < 0) hue += 360
  return {
    hue: Math.round(hue),
    saturation: maximum === 0 ? 0 : (delta / maximum) * 100,
    value: maximum * 100
  }
}

function textColorHsvToHex(color: HsvColor): string {
  const chroma = (color.value / 100) * (color.saturation / 100)
  const section = color.hue / 60
  const intermediate = chroma * (1 - Math.abs((section % 2) - 1))
  const [red, green, blue] = section < 1 ? [chroma, intermediate, 0]
    : section < 2 ? [intermediate, chroma, 0]
      : section < 3 ? [0, chroma, intermediate]
        : section < 4 ? [0, intermediate, chroma]
          : section < 5 ? [intermediate, 0, chroma]
            : [chroma, 0, intermediate]
  const match = (color.value / 100) - chroma
  return `#${[red, green, blue]
    .map((channel) => Math.round((channel + match) * 255).toString(16).padStart(2, '0'))
    .join('')}`
}

function clampColorPercent(value: number): number {
  return Math.max(0, Math.min(100, value))
}

function textColorRgbToHex(
  color: Pick<TextColorInputs, 'red' | 'green' | 'blue'>
): string | null {
  const channels = [color.red, color.green, color.blue].map(parseTextColorChannel)
  if (channels.some((channel) => channel === null)) return null
  return `#${channels.map((channel) => channel!.toString(16).padStart(2, '0')).join('')}`
}

function parseTextColorChannel(value: string): number | null {
  if (!/^\d{1,3}$/.test(value)) return null
  const parsed = Number(value)
  return parsed >= 0 && parsed <= 255 ? parsed : null
}
