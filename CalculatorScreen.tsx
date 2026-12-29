import { useRef, useState } from 'react';
import { ArrowLeft, Delete } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { evaluateExactExpression } from '../utils/chatEngine';

interface Props {
  t: TranslationDict;
  onBack: () => void;
}

const KEYS = [
  'C', '(', ')', '÷',
  '7', '8', '9', '×',
  '4', '5', '6', '−',
  '1', '2', '3', '+',
  '0', '.', '⌫', '=',
];

export function CalculatorScreen({ t, onBack }: Props) {
  const [expr, setExpr] = useState('');
  const [preview, setPreview] = useState('0');
  const [history, setHistory] = useState<{ expr: string; result: string }[]>([]);
  const exprRef = useRef('');

  const updateExpr = (next: string) => {
    exprRef.current = next;
    setExpr(next);
  };

  const compute = (input: string) => {
    const val = evaluateExactExpression(input);
    if (val === null) return null;
    return String(val);
  };

  const press = (key: string) => {
    const current = exprRef.current;
    if (key === 'C') {
      updateExpr('');
      setPreview('0');
      return;
    }
    if (key === '⌫') {
      const next = current.slice(0, -1);
      updateExpr(next);
      setPreview(next ? compute(next) ?? next : '0');
      return;
    }
    if (key === '=') {
      if (!current.trim()) return;
      const res = compute(current);
      if (res === null) {
        setPreview('Erro');
        return;
      }
      setHistory((h) => [{ expr: current, result: res }, ...h].slice(0, 8));
      updateExpr(res);
      setPreview(res);
      return;
    }
    const next = current + key;
    updateExpr(next);
    const val = compute(next);
    if (val !== null) setPreview(val);
  };

  const applyPercent = () => {
    const val = evaluateExactExpression(exprRef.current);
    if (val === null) return;
    const pct = String(Math.round((val / 100) * 10000) / 10000);
    updateExpr(pct);
    setPreview(pct);
  };

  return (
    <div className="screen-enter mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0f162b] px-3.5 text-sm font-semibold text-white hover:bg-[#16203d]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.back}
        </button>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{t.btnCalculator}</h1>
          <p className="text-sm text-slate-300">Rápida, exata e sempre disponível ({t.offlineLabel}).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#0f162b] p-5">
          <div className="rounded-xl border border-white/10 bg-[#070b17] p-4 text-right">
            <div className="min-h-[20px] font-mono text-sm text-slate-400 break-all">{expr || ' '}</div>
            <div data-testid="calc-display" className="mt-1 font-mono text-4xl font-bold text-white tabular-nums break-all">{preview}</div>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {KEYS.map((k) => {
              const isOp = ['÷', '×', '−', '+'].includes(k);
              const isEq = k === '=';
              const isClr = k === 'C' || k === '⌫';
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => press(k)}
                  aria-label={k === '⌫' ? 'Apagar dígito' : k}
                  className={`flex h-14 items-center justify-center rounded-xl font-mono text-xl font-bold transition-colors active:scale-95 ${
                    isEq
                      ? 'bg-violet-600 text-white hover:bg-violet-500'
                      : isOp
                        ? 'bg-blue-600/25 text-blue-200 hover:bg-blue-600/40'
                        : isClr
                          ? 'bg-[#16203d] text-rose-300 hover:bg-white/10'
                          : 'border border-white/10 bg-[#0b1124] text-white hover:bg-[#16203d]'
                  }`}
                >
                  {k === '⌫' ? <Delete className="h-5 w-5" /> : k}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={applyPercent}
            className="h-10 w-full rounded-xl border border-white/10 bg-[#16203d] text-xs font-semibold text-violet-200 hover:bg-white/10"
          >
            Converter para percentagem (÷ 100)
          </button>
        </div>

        <aside className="rounded-2xl border border-white/10 bg-[#0f162b] p-5">
          <h2 className="font-display text-base font-bold text-white">Histórico</h2>
          {history.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">Os teus cálculos recentes aparecem aqui.</p>
          ) : (
            <ul className="mt-3 divide-y divide-white/10">
              {history.map((item, i) => (
                <li key={`${item.expr}-${i}`} className="py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => { setExpr(item.result); setPreview(item.result); }}
                    className="w-full text-right hover:text-violet-300"
                  >
                    <div className="font-mono text-xs text-slate-400">{item.expr}</div>
                    <div className="font-mono text-lg font-bold text-violet-300 tabular-nums">= {item.result}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
