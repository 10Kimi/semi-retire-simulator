import type { RiskMode } from '../../logic/riskCouple';

interface Props {
  onSelect: (mode: RiskMode) => void;
}

const OPTIONS: { mode: RiskMode; label: string; note: string }[] = [
  { mode: 'self', label: 'A：自分のお金だけ', note: '20問' },
  {
    mode: 'couple_proxy',
    label: 'B：ご夫婦・パートナーのお金（運用は自分が任されている）',
    note: '20問',
  },
  {
    mode: 'couple_both',
    label: 'C：ご夫婦・パートナーのお金（2人で決めている）',
    note: '31問。あとで配偶者・パートナーの方にも答えてもらいます',
  },
];

export default function RiskModeSelect({ onSelect }: Props) {
  return (
    <div className="animate-fade-in" data-testid="risk-mode-select">
      <h2 className="text-base md:text-lg font-bold text-gray-800 mb-1">
        これから運用を考えるお金は、どれですか？
      </h2>
      <p className="text-xs text-gray-500 mb-4">
        お金の質問は、選んだ範囲で答えます。ご夫婦・パートナーの2人で答える場合は31問です。
      </p>
      <div className="space-y-2">
        {OPTIONS.map((o) => (
          <button
            key={o.mode}
            onClick={() => onSelect(o.mode)}
            className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 bg-white text-sm text-gray-700 hover:border-gray-300 hover:bg-gray-50 transition-colors min-h-[44px]"
          >
            <span className="block font-medium">{o.label}</span>
            <span className="block text-xs text-gray-500 mt-0.5">{o.note}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
