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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05050A]/85 backdrop-blur-sm p-4">
      <div className="w-full max-w-5xl bg-[#090A10] border border-[#1E2640] rounded-xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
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
            className={`px-5 py-2 text-xs font-bold border-b transition-all flex items-center justify-between ${
              statusMsg.isError
                ? 'bg-rose-950/60 border-rose-900 text-rose-300'
                : 'bg-emerald-950/60 border-emerald-900 text-emerald-300'
            }`}
          >
            <span>{statusMsg.text}</span>
            <button onClick={() => setStatusMsg(null)} className="text-slate-400 hover:text-white">
              <X className="w-3 h-3" />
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
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'final' ? (
            <FinalJeopardyEditor
              finalJeopardy={draft.finalJeopardy}
              onUpdate={updateFinalJeopardy}
            />
          ) : currentCat ? (
            <div className="space-y-4">
              {/* Category Title Editor */}
              <div className="flex items-center gap-3 bg-[#0D1333] border border-[#25389C] px-4 py-2.5 rounded-xl">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFD026] shrink-0">
                  Category Title:
                </span>
                <input
                  type="text"
                  value={currentCat.title}
                  onChange={(e) => updateCategoryTitle(e.target.value)}
                  className="flex-1 bg-transparent border-b border-[#25389C] focus:border-[#FFD026] text-sm font-black text-white uppercase tracking-wide outline-none px-1 py-0.5"
                />
              </div>

              {/* Clues List */}
              <div className="space-y-3">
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
