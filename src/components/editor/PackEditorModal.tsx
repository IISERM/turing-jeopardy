import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '../../store/useGameStore';
import { usePackEditorDraft } from '../../hooks/usePackEditorDraft';
import { PackEditorHeader } from './PackEditorHeader';
import { RoundTabBar } from './RoundTabBar';
import { CategoryTabBar } from './CategoryTabBar';
import { RoundCategoryEditor } from './RoundCategoryEditor';
import { FinalJeopardyEditor } from './FinalJeopardyEditor';
import { X } from 'lucide-react';

interface Props {
  onClose?: () => void;
}

export const PackEditorModal: React.FC<Props> = ({ onClose }) => {
  const { pack, loadPack } = useGameStore();
  const {
    draft, setDraft, activeRound, activeCategories, safeCatIdx, currentCat,
    availableRounds, statusMsg, dismissStatus,
    setActiveCatIdx, selectRound, addRound, removeRound,
    updateCategoryTitle, updateClueField, updateFinalJeopardy,
    exportJson, importJson, resetToSample, applyToGame,
  } = usePackEditorDraft(pack, loadPack, onClose);

  return (
    <div
      data-theme="host"
      className="theme-host fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0F]/85 backdrop-blur-md p-5"
    >
      <div
        className="w-full max-w-5xl relative flex flex-col max-h-[92vh] overflow-hidden shadow-2xl"
        style={{ background: 'var(--host-bg)', borderRadius: 'var(--radius-lg)', boxShadow: '0 24px 64px rgba(0, 0, 0, 0.75)' }}
      >
        <PackEditorHeader
          title={draft.title}
          onTitleChange={(title) => setDraft({ ...draft, title })}
          onImport={importJson}
          onExport={exportJson}
          onReset={resetToSample}
          onApply={applyToGame}
          onClose={onClose}
        />

        <RoundTabBar
          rounds={availableRounds}
          activeRound={activeRound}
          onSelectRound={selectRound}
          onAddRound={addRound}
          onRemoveRound={removeRound}
        />

        {activeRound !== 'final' && (
          <CategoryTabBar
            categories={activeCategories}
            activeTab={safeCatIdx}
            onSelectTab={setActiveCatIdx}
          />
        )}

        <div className="p-6 overflow-y-auto space-y-6 flex-1" style={{ scrollbarWidth: 'thin' }}>
          {activeRound === 'final' ? (
            <FinalJeopardyEditor finalJeopardy={draft.finalJeopardy} onUpdate={updateFinalJeopardy} />
          ) : currentCat ? (
            <RoundCategoryEditor
              category={currentCat}
              onUpdateTitle={updateCategoryTitle}
              onUpdateClue={updateClueField}
            />
          ) : null}
        </div>

        <AnimatePresence>
          {statusMsg && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`absolute bottom-5 right-6 z-30 max-w-md px-4 py-2.5 rounded-full text-xs font-bold shadow-2xl backdrop-blur-md border flex items-center gap-3 ${
                statusMsg.isError
                  ? 'bg-rose-950/90 border-rose-500/40 text-deduct'
                  : 'bg-slate-900/90 border-white/15 text-emerald-300'
              }`}
            >
              <span>{statusMsg.text}</span>
              <button
                onClick={dismissStatus}
                aria-label="Dismiss notification"
                className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
