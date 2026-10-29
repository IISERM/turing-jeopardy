import React, { useState } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { QuestionPack } from '../../types/game';
import { SAMPLE_PACK } from '../../data/samplePack';
import { X, Download, Upload, Save, Sparkles, RotateCcw } from 'lucide-react';

interface Props {
  onClose?: () => void;
}

export const PackEditorModal: React.FC<Props> = ({ onClose }) => {
  const { pack, loadPack } = useGameStore();
  const [draft, setDraft] = useState<QuestionPack>(() => JSON.parse(JSON.stringify(pack)));
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const currentCat = draft.round1[activeCatIdx] || draft.round1[0];

  const updateCategoryTitle = (title: string) => {
    const next = { ...draft };
    next.round1[activeCatIdx].title = title;
    setDraft(next);
  };

  const updateClueField = (clueIdx: number, field: string, value: string | number | boolean) => {
    const next = { ...draft };
    const clue = next.round1[activeCatIdx].clues[clueIdx];
    (clue as Record<string, unknown>)[field] = value;
    setDraft(next);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.id || 'turing-jeopardy-pack'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Exported JSON Pack!');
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
          setActiveCatIdx(0);
          setStatusMsg('Loaded JSON into Editor! Click "Apply to Live Game" to activate.');
        } else {
          setStatusMsg('Invalid Pack JSON format.');
        }
      } catch {
        setStatusMsg('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleApplyToGame = () => {
    loadPack(draft);
    setStatusMsg('Applied Pack to Live Game & Reset Board!');
    if (onClose) setTimeout(onClose, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-5xl bg-slate-900 border-2 border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div>
            <h2 className="font-black text-base uppercase tracking-wider text-cyan-300">
              TURING PACK EDITOR & JSON LOADER
            </h2>
            {statusMsg && <p className="text-xs font-mono text-emerald-400 mt-0.5">{statusMsg}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-cyan-400" /> Import JSON
              <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
            </label>

            <button
              onClick={handleExportJson}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>

            <button
              onClick={() => setDraft(JSON.parse(JSON.stringify(SAMPLE_PACK)))}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1"
              title="Restore Default Turing Sample Pack"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Sample Pack
            </button>

            <button
              onClick={handleApplyToGame}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" /> Apply to Live Game
            </button>

            {onClose && (
              <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Pack Title & Final Jeopardy Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div>
              <label className="text-[10px] font-mono uppercase text-slate-400">PACK TITLE</label>
              <input
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full mt-1 px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs font-bold text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono uppercase text-amber-400">FINAL JEOPARDY CATEGORY</label>
              <input
                value={draft.finalJeopardy.categoryTitle}
                onChange={(e) =>
                  setDraft({ ...draft, finalJeopardy: { ...draft.finalJeopardy, categoryTitle: e.target.value } })
                }
                className="w-full mt-1 px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono uppercase text-emerald-400">FINAL JEOPARDY ANSWER</label>
              <input
                value={draft.finalJeopardy.answerText}
                onChange={(e) =>
                  setDraft({ ...draft, finalJeopardy: { ...draft.finalJeopardy, answerText: e.target.value } })
                }
                className="w-full mt-1 px-3 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs text-emerald-300"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {draft.round1.map((cat, idx) => (
              <button
                key={cat.id}
                onClick={() => setActiveCatIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase border transition ${
                  idx === activeCatIdx
                    ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                Cat {idx + 1}: {cat.title}
              </button>
            ))}
          </div>

          {/* Active Category Editor */}
          {currentCat && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-cyan-400 uppercase">Category Title:</span>
                <input
                  value={currentCat.title}
                  onChange={(e) => updateCategoryTitle(e.target.value)}
                  className="flex-1 max-w-md px-3 py-1.5 rounded bg-slate-950 border border-cyan-500/40 text-sm font-black text-white uppercase"
                />
              </div>

              <div className="space-y-2.5">
                {currentCat.clues.map((clue, cIdx) => (
                  <div
                    key={clue.id}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 items-start"
                  >
                    <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start justify-between gap-2">
                      <span className="font-mono font-black text-lg text-amber-400">{clue.points} PTS</span>
                      <label className="flex items-center gap-1.5 text-xs font-mono text-amber-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!clue.isDailyDouble}
                          onChange={(e) => updateClueField(cIdx, 'isDailyDouble', e.target.checked)}
                          className="accent-amber-400"
                        />
                        <Sparkles className="w-3.5 h-3.5" /> Daily Double
                      </label>
                    </div>

                    <div className="lg:col-span-4">
                      <label className="text-[10px] font-mono text-slate-400">CLUE TEXT</label>
                      <textarea
                        rows={2}
                        value={clue.clueText}
                        onChange={(e) => updateClueField(cIdx, 'clueText', e.target.value)}
                        className="w-full mt-0.5 p-2 rounded bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>

                    <div className="lg:col-span-3">
                      <label className="text-[10px] font-mono text-emerald-400">SECRET ANSWER</label>
                      <textarea
                        rows={2}
                        value={clue.answerText}
                        onChange={(e) => updateClueField(cIdx, 'answerText', e.target.value)}
                        className="w-full mt-0.5 p-2 rounded bg-slate-900 border border-slate-700 text-xs text-emerald-300 font-bold"
                      />
                    </div>

                    <div className="lg:col-span-3 space-y-1.5">
                      <input
                        placeholder="Optional code snippet..."
                        value={clue.codeSnippet || ''}
                        onChange={(e) => updateClueField(cIdx, 'codeSnippet', e.target.value)}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-[11px] text-cyan-300"
                      />
                      <input
                        placeholder="Image/Audio URL (/packs/media/...)"
                        value={clue.imageUrl || ''}
                        onChange={(e) => updateClueField(cIdx, 'imageUrl', e.target.value)}
                        className="w-full px-2 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-[11px] text-slate-300"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
