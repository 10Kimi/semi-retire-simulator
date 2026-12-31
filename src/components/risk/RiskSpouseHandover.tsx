interface Props {
  onContinue: () => void;
  onSkip: () => void;
}

export default function RiskSpouseHandover({ onContinue, onSkip }: Props) {
  return (
    <div className="text-center py-8 animate-fade-in" data-testid="risk-spouse-handover">
      <h2 className="text-lg font-bold text-gray-800 mb-3">
        ここから、配偶者・パートナーの方に代わってください
      </h2>
      <p className="text-sm text-gray-600 mb-6 leading-relaxed">
        相談せずに、お一人で答えてください。<br />
        正解はありません。直感でお答えください。
      </p>
      <button
        onClick={onContinue}
        className="px-8 py-3 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors min-h-[44px]"
      >
        代わりました。続ける
      </button>
      <div className="mt-4">
        <button
          onClick={onSkip}
          className="text-sm text-gray-500 hover:text-gray-700 underline min-h-[44px]"
        >
          今回は自分の分だけで結果を見る
        </button>
      </div>
    </div>
  );
}
