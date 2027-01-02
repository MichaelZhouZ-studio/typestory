import { ViewControlContext } from '../document-tools/use-view-control'
import { WorkspaceLinks } from '../workspace/links-ui'
import { TYLINA_RENDERED_EVENT, activateSourceEditingSurface } from "../editor/state";
import { isFeatureEnabled } from '@tylina/editor-host/typestory-feature-registry';
import { SplitSurface } from "../split/surface-ui";
import { ConnectedSourcePane } from "../source-editor/connected-pane";
import { ConnectedTemplateGallery } from "../templates/gallery/connected";
import { ExportToolModal } from "../export/tool-ui";
import { QuickExportNotice } from "../export/quick-notice";
import { SymbolPalettePopover } from "../symbols/ui";
import { useCompactViewport, useVisibleViewport } from './compact-viewport'
import { WorkspaceSessionRestoringSurface } from "../workspace/session-surface";
import { WorkspaceNoMainDocumentSurface } from "../document/preview-pane";
import { EditorAvailabilityNotices } from "../app/editor-availability-notices";
import { WorkspaceSaveNotice } from "../workspace/save-notice";
import { ConnectedWorkspaceHistoryRuntime } from "../history/connected-runtime";
import { ConnectedEditorToolsRuntime } from "../app/editor-tools-runtime";
import { VisualSourceToolModals } from "../editor-tools/visual-source-tools";
import { ImagePasteNotice } from "../images/notice";
import { PresenterSpeakerView } from "../presenter/speaker-view";
import { ConnectedContentImportTool } from "../content-import/runtime";
import { ConnectedQuickInsertRuntime } from "../quick-insert/connected-runtime";
import { EditorInteractionShell } from "../workspace/editor-interaction-shell";
import { AppSettingsSurface } from "../settings/surface";
import { SlidesModeSuggestionNotice } from "../workspace/slides-mode-suggestion";
import { useCallback, type JSX } from 'react'
import { HistoryNavigationContext } from '../history/navigation'
import type { GitParagraphHistoryAnchor } from '../git/paragraph-history'
import type { useAppViewModel } from '../App'
import { useEditorHost } from './editor-host'
import { GettingStarted } from './getting-started'
import { SuggestionNotices } from './suggestion-notice'
import { ExternalEditTransitionStatus } from '../workspace/external-edit-transition-status'
import { MainlessSourceSurface } from '../workspace/mainless-source-surface'
import { DocumentPreambleOpenSuggestion } from '../document/preamble-area/open-suggestion'
import { WorkspaceSidebarTools } from '../workspace/sidebar-tools'

export function AppSurface(view: ReturnType<typeof useAppViewModel>): JSX.Element {
  const host = useEditorHost()
  const {
    workspaceEntryIssue, dismissWorkspaceEntryIssue,
    activeWorkspaceTitle, applicationUpdate, applyPersistedWorkspaceOpenResult, browsingWorkspaceRecord,
    clipboardController, colorThemePreference, contentImportApi,
    document, documentIntelligence, documentPane, documentPreambleArea,
    documentSourceCommandsRef, editorSettings, editorSourceRuntimeRef,
    editorState, editorStateRef, editorTools,
    exportApi, exportController, handleCopyWorkspacePath,
    handleCopyWorkspaceText, handleCreateDraftWorkspace, handleCreateWorkspaceEntry,
    handleDeleteRecentEntry, handleDeleteWorkspaceEntry, handleEditorHistory,
    handleImportWorkspaceEntries, handleImportWorkspaceFiles, handleKeepCurrentConflictVersion, handleLocateWorkspaceEntry,
    handleMoveWorkspaceEntry, handleOpenRecentEntry, handleOpenWorkspacePath,
    handleOpenWorkspaceSourceFile, handleRenameRecentEntry, handleRenameWorkspaceEntry,
    handleRequestOpenItem, handleRevealWorkspacePath, handleSaveWorkspace,
    handleSaveWorkspaceAs, prepareWorkspaceSave, handleShowWorkspacePathInfo, handleSourceSelection,
    handleSwitchWorkspaceMainFile, handleToggleDocumentFileFocus, handleToggleDocumentFileInvisible,
    handleToggleWorkspaceMainFile, handleUseExternalConflictVersion, imagePasteController,
    insertMarkup, isProviderUnavailable, isTemplateGalleryOpen,
    isWorkspaceHistoryAvailable, isWorkspaceSidebarCollapsed, locale,
    localePreference, mathConversionMode, navigationPane, nodesOpenRequestId,
    outlineSidebarView, presenterController, quickInsertDefaultInvocation,
    quickInsertOpenRequest, renderDocumentChromeSurface, resolveFileSearchContent,
    resolvedTheme, setEditorState, setIsTemplateGalleryOpen,
    setIsWorkspaceAgentOpen, setIsWorkspaceTerminalMaximized, setIsWorkspaceTerminalOpen,
    setMathConversionMode, setTemplateGalleryInitialSelectedSpec, shouldShowCompileNotice,
    shouldShowSplitSurface, slidesModeSuggestion, slidesWorkspace,
    smoothCaretAnimationEnabled, sourceEditorDiagnosticMarkers, sourceEditorLanguageServiceSession,
    sourceLensDraft, sourcePaneModel, sourcePaneState,
    sourceRepository, symbolPalette, symbolPaletteController,
    syncedSourceEditorDocument, t, templateGallery,
    templateGalleryInitialSelectedSpec, tinymistCompileStatus, visualSourceTools,
    workspaceAgent, workspaceAgentContext, workspaceAgentSelection,
    workspaceFileRevealRequest, workspaceHistory, workspaceHistoryRequests,
    workspacePersistence, workspaceSaveIssue, workspaceSaveIssueMessage,
    workspaceSessionSurfaceKind, workspaceSidebarModel, workspaceSidebarTooling, setWorkspaceSidebarCollapsed,
    workspaceTerminal
  } = view
  const activeWorkspaceRootPath = browsingWorkspaceRecord?.rootPath ?? editorState.workspace.rootPath
  const openGitHistory = useCallback((
    rootPath: string,
    oid?: string,
    paragraph?: GitParagraphHistoryAnchor
  ) => {
    if (activeWorkspaceRootPath === rootPath) {
      workspaceHistoryRequests.requestOpen(undefined, {
        view: 'git',
        gitCommit: oid ?? null,
        gitParagraph: paragraph ?? null
      })
    }
  }, [activeWorkspaceRootPath, workspaceHistoryRequests.requestOpen])
  const compact = useCompactViewport()
  useVisibleViewport()
  const handleAgentOpenChange = useCallback((open: boolean) => {
    setIsWorkspaceAgentOpen(open)
    if (open && compact) setWorkspaceSidebarCollapsed(true)
  }, [compact, setIsWorkspaceAgentOpen, setWorkspaceSidebarCollapsed])
  const editorSurface = workspaceSessionSurfaceKind === 'restoring' ? (
    renderDocumentChromeSurface(<WorkspaceSessionRestoringSurface />)
  ) : workspaceSessionSurfaceKind === 'workspace-empty' ? (
    <MainlessSourceSurface workspace={browsingWorkspaceRecord} repository={sourceRepository}
      showSource={isFeatureEnabled('split-source-surface') && shouldShowSplitSurface} documentPane={renderDocumentChromeSurface(
        <WorkspaceNoMainDocumentSurface title={activeWorkspaceTitle} />
      )} />
  ) : isFeatureEnabled('split-source-surface') && shouldShowSplitSurface && sourcePaneModel ? (
    <SplitSurface
      sourcePane={
        <ConnectedSourcePane
          sourcePaneState={sourcePaneState}
          model={sourcePaneModel}
          diagnosticMarkers={sourceEditorDiagnosticMarkers}
          languageServiceSession={sourceEditorLanguageServiceSession}
          syncedDocument={syncedSourceEditorDocument}
          isActive={editorState.activeEditingSurface === 'source'}
          repository={sourceRepository}
          visualTools={visualSourceTools}
          symbolPalette={symbolPaletteController}
          onActivate={() => setEditorState(activateSourceEditingSurface)}
          onHistory={handleEditorHistory}
          onSelectSourceRange={handleSourceSelection}
        />
      }
      documentPane={documentPane}
    />
  ) : (
    documentPane
  )
  // v0.1.5 阶段一：导航窗格（视图 → 显示 → 导航窗格）。内容直接复用底座 WorkspaceSidebarTools 的
  // 大纲 / 页面缩略图零件，不另写第二份大纲解析或缩略图实现；目录型「工作区」侧栏仍不渲染。
  const navPane = navigationPane.visible ? (
    <div className="tsNavPaneLayout" data-testid="ts-nav-pane-layout">
      <aside
        className="tsNavPane"
        data-testid="ts-nav-pane"
        data-view={navigationPane.view}
        aria-label="导航窗格"
      >
        <WorkspaceSidebarTools
          tooling={workspaceSidebarTooling}
          slides={slidesWorkspace}
          outlineView={outlineSidebarView.view}
          onOutlineViewChange={outlineSidebarView.setView}
          initialTool="outline"
        />
      </aside>
      <div className="tsNavPaneMain">{editorSurface}</div>
    </div>
  ) : editorSurface
  return (
    <ViewControlContext value={view.viewControl}>
    <HistoryNavigationContext value={openGitHistory}>
    <main
      className={`app mode-${editorState.mode}`}
      data-testid="tylina-root"
      data-preview-kind={editorState.preview.kind}
      data-compile-status={editorState.compileStatus}
      data-provider-status={isProviderUnavailable ? 'unavailable' : 'available'}
      data-rendered-event={TYLINA_RENDERED_EVENT}
      data-workspace-sidebar-collapsed="true"
      data-color-theme={resolvedTheme}
      data-color-theme-preference={colorThemePreference}
      data-locale={locale}
      data-locale-preference={localePreference}
      data-smooth-caret-animation={smoothCaretAnimationEnabled ? 'true' : 'false'}
    >
      {/* TypeStory v0.1.2 P0-3：移除「工作区」侧栏（底座目录型工作区泄漏 UI）与抽屉。*/}
      {/* 文档生命周期归 Backstage 位置骨架；内部临时工作目录对用户完全不可见。*/}
      <EditorInteractionShell
        terminalApi={isFeatureEnabled('ai-assistant') ? workspaceTerminal : undefined}
        agentApi={isFeatureEnabled('ai-assistant') ? workspaceAgent : undefined}
        agentSelectionContext={isFeatureEnabled('ai-assistant') ? workspaceAgentSelection.context : null}
        agentAutomaticContext={workspaceAgentContext.automaticContext}
        agentOpenRequest={workspaceAgentSelection.openRequest}
        workspaceAgentAttachmentCandidates={workspaceAgentContext.attachmentCandidates}
        workspaceAgentLinkEntries={workspaceAgentContext.linkNavigationEntries}
        workspaceAgentDocumentContext={workspaceAgentContext.documentContext}
        workspaceAgentHistoryContext={workspaceHistoryRequests.agentContext}
        workspaceRootPath={editorState.workspace.rootPath} resolvedTheme={resolvedTheme}
        onShowWorkspaceHistory={isWorkspaceHistoryAvailable
          ? workspaceHistoryRequests.requestOpen
          : undefined}
        onLocateWorkspaceEntry={handleLocateWorkspaceEntry}
        onOpenWorkspaceSource={handleOpenWorkspaceSourceFile}
        onManageAgentConnections={editorSettings
          ? () => void editorSettings.showSettings('agent')
          : undefined}
        onAgentOpenChange={handleAgentOpenChange}
        onTerminalOpenChange={setIsWorkspaceTerminalOpen} onTerminalMaximizedChange={setIsWorkspaceTerminalMaximized}
        externalEditTransition={editorState.externalEditTransition} onCopy={clipboardController.handleCopyCapture}
        onCut={clipboardController.handleCutCapture}
        onPaste={(event) => {
          imagePasteController.handlePasteCapture(event) || clipboardController.handlePasteCapture(event)
        }}
      >
        <EditorAvailabilityNotices
          compileError={shouldShowCompileNotice ? editorState.compileError : null}
          providerUnavailable={isProviderUnavailable}
          showEngineOperations={presenterController.stage === "idle"}
        />
        {navPane}
      </EditorInteractionShell>
      {templateGallery ? (
        <ConnectedTemplateGallery
          stateRef={editorStateRef} setState={setEditorState} provider={documentIntelligence}
          repository={() => editorSourceRuntimeRef.current.repository}
          api={templateGallery}
          initialSelectedSpec={templateGalleryInitialSelectedSpec}
          isOpen={isTemplateGalleryOpen}
          onClose={() => setIsTemplateGalleryOpen(false)}
          onOpenResult={applyPersistedWorkspaceOpenResult}
        />
      ) : null}
      {exportApi ? (
        <ExportToolModal
          delivery={exportApi.delivery}
          isOpen={exportController.isExportToolOpen}
          onClose={exportController.closeExportTool}
          onChooseDestination={exportController.chooseDestination}
          onExport={exportController.runExport}
          onPreview={exportController.previewExport}
        />
      ) : null}
      <WorkspaceLinks />
      <ConnectedContentImportTool
        api={contentImportApi}
        documentIntelligence={documentIntelligence}
        workspacePersistence={workspacePersistence}
        locale={locale}
        mathConversionMode={mathConversionMode}
        onMathConversionModeChange={setMathConversionMode}
        state={editorState}
        sourceCommands={documentSourceCommandsRef.current}
        hasSourceLens={Boolean(sourceLensDraft)}
      />
      <ConnectedEditorToolsRuntime
        api={editorTools}
        updateApi={applicationUpdate}
        session={sourceEditorLanguageServiceSession}
        workspace={editorState.workspace}
        document={sourcePaneState.document}
        compileStatus={tinymistCompileStatus}
        fontPreamble={visualSourceTools.fontPreamble}
        onImportFontFiles={workspacePersistence?.importWorkspaceFiles ? handleImportWorkspaceFiles : undefined}
        onLocateWorkspaceFile={handleLocateWorkspaceEntry}
        onCopy={handleCopyWorkspaceText}
      />
      <VisualSourceToolModals tools={visualSourceTools} />
      <ConnectedQuickInsertRuntime
        api={editorTools}
        documentIntelligence={documentIntelligence}
        editorStateRef={editorStateRef}
        sourceRepository={() => editorSourceRuntimeRef.current.repository}
        documentSourceCommands={documentSourceCommandsRef}
        request={{ ...quickInsertOpenRequest, defaultInvocation: quickInsertDefaultInvocation }}
        visualTools={visualSourceTools}
        symbolPalette={symbolPaletteController}
        sourceLensOwned={Boolean(sourceLensDraft)}
        onInsertMarkup={insertMarkup}
        onOpenAgent={workspaceAgent
          ? workspaceAgentSelection.requestOpenWithAttachment
          : undefined}
      />
      <ConnectedWorkspaceHistoryRuntime
        api={workspaceHistory}
        gitRootPath={activeWorkspaceRootPath}
        documentIntelligence={documentIntelligence}
        state={editorState}
        stateRef={editorStateRef}
        setState={setEditorState}
        repository={sourceRepository}
        available={isWorkspaceHistoryAvailable}
        openRequest={workspaceHistoryRequests.openRequest}
        sourceLensActive={Boolean(sourceLensDraft)}
        recoveryRequired={workspaceSaveIssue?.kind === 'missing'}
      />
      {symbolPalette ? (
        <SymbolPalettePopover
          isOpen={symbolPaletteController.isOpen}
          anchorRect={symbolPaletteController.anchorRect}
          sourceLensOwned={symbolPaletteController.sourceLensOwned}
          loadSymbols={symbolPaletteController.loadSymbols}
          onClose={symbolPaletteController.close}
          onInsert={symbolPaletteController.insertSymbol}
        />
      ) : null}
      <AppSettingsSurface
        api={editorSettings}
        agentApi={workspaceAgent}
        workspaceRootPath={activeWorkspaceRootPath}
      />
      <QuickExportNotice notice={exportController.quickExportNotice} />
      <ImagePasteNotice notice={imagePasteController.notice} />
      <WorkspaceSaveNotice
        issue={workspaceSaveIssue}
        message={workspaceSaveIssueMessage}
        saveLabel={t('workspace.restoreFile')}
        saveAsLabel={t('menu.saveAs')}
        retryLabel={t('common.retry')}
        useExternalVersionLabel={t('workspace.useExternalVersion')}
        keepCurrentChangesLabel={t('workspace.keepCurrentChanges')}
        onSave={() => void handleSaveWorkspace()}
        onSaveAs={host?.workspaceNavigation === false ? undefined : () => void handleSaveWorkspaceAs()}
        onRetry={() => void prepareWorkspaceSave()}
        onUseExternalVersion={() => void handleUseExternalConflictVersion()}
        onKeepCurrentChanges={() => void handleKeepCurrentConflictVersion()}
      />
      <SuggestionNotices>
        <DocumentPreambleOpenSuggestion
          visible={Boolean(documentPreambleArea.pendingOpenPrompt)}
          onOpen={documentPreambleArea.confirmOpenPrompt}
          onStay={documentPreambleArea.dismissOpenPrompt}
        />
        {workspaceSessionSurfaceKind === 'editor' && isFeatureEnabled('document-editing-core') ? <GettingStarted locale={locale}
          onWorkspace={undefined}
          onTemplates={isFeatureEnabled('template-gallery-onboarding') && templateGallery ? () => {
            setTemplateGalleryInitialSelectedSpec(null)
            setIsTemplateGalleryOpen(true)
          } : undefined}
          onAgent={isFeatureEnabled('ai-assistant') && workspaceAgent ? workspaceAgentSelection.requestOpen : undefined}
        /> : null}
        {isFeatureEnabled('slides-mode') ? <SlidesModeSuggestionNotice suggestion={slidesModeSuggestion} /> : null}
        {editorState.externalEditTransition
          ? <ExternalEditTransitionStatus transition={editorState.externalEditTransition} />
          : null}
      </SuggestionNotices>
      <PresenterSpeakerView controller={presenterController} />
    </main>
    </HistoryNavigationContext>
    </ViewControlContext>
  )
}
