import { EngineOperationNotice } from './engine-operation-notice'
import type { JSX } from 'react'
import { useI18n } from './locale'
import { describeCompileDiagnostic } from './compile-diagnostic'

export function EditorAvailabilityNotices({
  compileError,
  providerUnavailable,
  showEngineOperations = true
}: {
  compileError: string | null
  providerUnavailable: boolean
  showEngineOperations?: boolean
}): JSX.Element {
  const { t } = useI18n()
  // v0.1.5 阶段一：富错误诊断。错误原文经纯函数翻译成中文位置 + 类别 + 解释 + 建议，
  // 原始英文诊断折叠保留；页面保留上一次成功编译的结果（由预览层沿用上一帧），仍然可继续输入。
  const diagnostic = compileError ? describeCompileDiagnostic(compileError) : null
  return (
    <>
      {showEngineOperations ? <EngineOperationNotice /> : null}
      {diagnostic ? (
        <div
          className="compileNotice"
          data-testid="compile-notice"
          role="status"
          data-diagnostic-category={diagnostic.category}
          data-diagnostic-location={diagnostic.location ?? ''}
        >
          <strong>{t('status.compileFailed')}</strong>
          <span className="compileNoticeSummary" data-testid="compile-diagnostic-summary">
            {diagnostic.location ? `${diagnostic.location} · ` : ''}
            {diagnostic.category}类问题：{diagnostic.explanation}
          </span>
          <span className="compileNoticeHint" data-testid="compile-diagnostic-hint">
            {diagnostic.hint}
          </span>
          <span className="compileNoticeRetain">已保留上一次成功编译的页面，可以继续编辑。</span>
          <details className="compileNoticeRaw">
            <summary>原始诊断</summary>
            <code data-testid="compile-diagnostic-raw">{diagnostic.raw}</code>
          </details>
        </div>
      ) : null}
      {providerUnavailable ? (
        <div
          className="providerNotice"
          data-testid="provider-notice"
          role="status"
          aria-label={`${t('status.engineUnavailable')} ${t('status.engineUnavailableDetail')}`}
        >
          <strong>{t('status.engineUnavailable')}</strong>
          <span>{t('status.engineUnavailableDetail')}</span>
        </div>
      ) : null}
    </>
  )
}
