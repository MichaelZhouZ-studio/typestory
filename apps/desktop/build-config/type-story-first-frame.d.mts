export function createTypeStoryFirstFramePlugin(): {
  name: string
  transformIndexHtml(html: string): string
}
