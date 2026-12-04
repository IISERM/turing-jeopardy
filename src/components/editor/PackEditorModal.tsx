import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { QuestionPack, Clue, FinalJeopardyClue } from '../../types/game';
import { SAMPLE_PACK } from '../../data/samplePack';
import { PackEditorHeader } from './PackEditorHeader';
import { CategoryTabBar } from './CategoryTabBar';
import { ClueEditorCard } from './ClueEditorCard';
import { FinalJeopardyEditor } from './FinalJeopardyEditor';
import { X } from 'lucide-react';

interface Props {
  onClose?: () => void;
}

export const PackEditorModal: React.FC<Props> = ({ onClose }) => {
  const { pack, loadPack } = useGameStore();
  const [draft, setDraft] = useState<QuestionPack>(() => JSON.parse(JSON.stringify(pack)));
  const [activeTab, setActiveTab] = useState<number | 'final'>(0);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const currentCat = typeof activeTab === 'number' ? draft.round1[activeTab] || draft.round1[0] : null;

  const showNotification = (text: string, isError = false) => {
    setStatusMsg({ text, isError });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const updateCategoryTitle = (title: string) => {
    if (typeof activeTab !== 'number') return;
    const next = { ...draft };
    next.round1[activeTab] = { ...next.round1[activeTab], title };
    setDraft(next);
  };

  const updateClueField = <K extends keyof Clue>(clueIdx: number, field: K, value: Clue[K]) => {
    if (typeof activeTab !== 'number') return;
    const next = { ...draft };
    const clues = [...next.round1[activeTab].clues];
    clues[clueIdx] = { ...clues[clueIdx], [field]: value };
    next.round1[activeTab] = { ...next.round1[activeTab], clues };
    setDraft(next);
  };

  const updateFinalJeopardy = <K extends keyof FinalJeopardyClue>(field: K, value: FinalJeopardyClue[K]) => {
    setDraft((prev) => ({
      ...prev,
      finalJeopardy: { ...prev.finalJeopardy, [field]: value },
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.id || 'turing-jeopardy-pack'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Exported pack JSON successfully.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string) as QuestionPack;
        if (parsed.round1 && parsed.finalJeopardy) {
          setDraft(parsed);
          setActiveTab(0);
          showNotification('Pack loaded into editor. Click "Apply to Game" to activate.');
        } else {
          showNotification('Invalid pack format: Missing round1 or finalJeopardy.', true);
        }
      } catch {
        showNotification('Failed to parse JSON file.', true);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyToGame = () => {
    loadPack(draft);
    showNotification('Applied pack to live game & reset board.');
    if (onClose) setTimeout(onClose, 600);
  };

  return (
    <div
      data-theme="host"
      className="theme-host fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0F]/85 backdrop-blur-md p-5"
    >
      <div
        className="w-full max-w-5xl flex flex-col max-h-[92vh] overflow-hidden shadow-2xl"
        style={{
          background: 'var(--host-bg)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.75)',
        }}
      >
        {/* Top Control Bar */}
        <PackEditorHeader
          title={draft.title}
          onTitleChange={(title) => setDraft({ ...draft, title })}
          onImport={handleImportJson}
          onExport={handleExportJson}
          onReset={() => {
            setDraft(JSON.parse(JSON.stringify(SAMPLE_PACK)));
            showNotification('Reset to sample pack.');
          }}
          onApply={handleApplyToGame}
          onClose={onClose}
        />

        {/* Status notification banner if active */}
        {statusMsg && (
          <div
            className={`mx-5 mt-4 px-4 py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-between ${
              statusMsg.isError
                ? 'bg-rose-500/15 text-deduct'
                : 'bg-emerald-500/15 text-award'
            }`}
          >
            <span>{statusMsg.text}</span>
            <button
              onClick={() => setStatusMsg(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Navigation Strip (Categories + Final Jeopardy) */}
        <CategoryTabBar
          categories={draft.round1}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1" style={{ scrollbarWidth: 'thin' }}>
          {activeTab === 'final' ? (
            <FinalJeopardyEditor
              finalJeopardy={draft.finalJeopardy}
              onUpdate={updateFinalJeopardy}
            />
          ) : currentCat ? (
            <div className="space-y-5">
              {/* Category Title Editor */}
              <div
                className="flex flex-wrap items-center gap-3"
                style={{
                  background: 'var(--host-surface-1)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--host-card-padding)',
                }}
              >
                <span className="text-xs font-extrabold uppercase tracking-wider text-white shrink-0">
                  Category Title
                </span>
                <input
                  type="text"
                  value={currentCat.title}
                  onChange={(e) => updateCategoryTitle(e.target.value)}
                  className="flex-1 min-w-[200px] rounded-full px-4 py-2 text-sm font-extrabold text-white uppercase tracking-wide outline-none focus:ring-2 focus:ring-turing-hotpink/60"
                  style={{ background: 'var(--host-surface-2)' }}
                />
              </div>

              {/* Clues List */}
              <div className="space-y-4">
                {currentCat.clues.map((clue, cIdx) => (
                  <ClueEditorCard
                    key={clue.id}
                    clue={clue}
                    clueIdx={cIdx}
                    onUpdate={(field, val) => updateClueField(cIdx, field, val)}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
