import { Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { useAuth } from './contexts/AuthContext';
import AuthGatePage from './pages/AuthGatePage';
import SimulatorPage from './pages/SimulatorPage';
import RiskPage from './pages/RiskPage';
import PfDiagnosisSimplePage from './pages/PfDiagnosisSimplePage';
import MonthlyAdvisorPage from './pages/MonthlyAdvisorPage';
import RebalancePage from './pages/RebalancePage';
import PortfolioCustomizePage from './pages/PortfolioCustomizePage';
import AboutPage from './pages/AboutPage';
import FreeSignupPage from './pages/FreeSignupPage';
import FreeThanksPage from './pages/FreeThanksPage';
import { captureAttribution } from './lib/attribution';

// 最初に来たときの出どころを全ページで1回だけ残す（FI_project #201）。モジュール読み込み時＝最初のページ
if (typeof window !== 'undefined') {
  captureAttribution(window.location.search, document.referrer, window.location.hostname);
}
import PreorderPage, { ProgramPage } from './pages/PreorderPage';
import TermsPage from './pages/TermsPage';
import ApplyPage from './pages/ApplyPage';
import ApplyThanksPage from './pages/ApplyThanksPage';
import RiskToleranceLPPage from './pages/tools/RiskToleranceLPPage';
import RetirementSimulationLPPage from './pages/tools/RetirementSimulationLPPage';
import Age50sLPPage from './pages/tools/Age50sLPPage';
import RetirementLPPage from './pages/tools/RetirementLPPage';
import ToolsHubPage from './pages/tools/ToolsHubPage';
import DataIndexPage from './pages/data/DataIndexPage';
import BourakuYametaTsuzuketaPage from './pages/data/BourakuYametaTsuzuketaPage';
import HoyuuNensuuGenponwarePage from './pages/data/HoyuuNensuuGenponwarePage';
import SaikouNoTsukiNogasuPage from './pages/data/SaikouNoTsukiNogasuPage';
import EndakaBeikokukabuPage from './pages/data/EndakaBeikokukabuPage';
import BourakuKaifukuNannenPage from './pages/data/BourakuKaifukuNannenPage';
import KabuWariaiSaiakuGerakuPage from './pages/data/KabuWariaiSaiakuGerakuPage';
import IkkatsuTsumitateDotchiPage from './pages/data/IkkatsuTsumitateDotchiPage';
import RebalanceShinaiPage from './pages/data/RebalanceShinaiPage';
import SaikenTowaPage from './pages/data/SaikenTowaPage';
import Sp500OrukanDakePage from './pages/data/Sp500OrukanDakePage';
import PremiumGate from './components/PremiumGate';
import ResetPasswordPage from './pages/ResetPasswordPage';
// 有料版で復活予定
// import AssessmentPage from './pages/AssessmentPage';
// import PortfolioDiagnosisPage from './pages/PortfolioDiagnosisPage';
// import PortfolioDiagnosisResultPage from './pages/PortfolioDiagnosisResultPage';

function App() {
  const { user, loading } = useAuth();

  // 読み込み中はローディング表示
  if (loading) {
    return (
      <>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <p className="text-sm text-gray-500">読み込み中...</p>
        </div>
        <Analytics />
      </>
    );
  }

  // /risk・/pf は認証不要（結果はその場で出す。ログインのメールは挟まない、FI_project #215）
  // ログイン中だけ、保存・7段階・モデル配分が加わる
  if (!user) {
    return (
      <>
        <Routes>
          <Route path="/risk" element={<RiskPage />} />
          <Route path="/pf" element={<PfDiagnosisSimplePage />} />
          <Route path="/tools" element={<ToolsHubPage />} />
          <Route path="/tools/risk" element={<RiskToleranceLPPage />} />
          <Route path="/tools/retirement-simulation" element={<RetirementSimulationLPPage />} />
          <Route path="/tools/age50s" element={<Age50sLPPage />} />
          <Route path="/tools/retirement" element={<RetirementLPPage />} />
          <Route path="/data" element={<DataIndexPage />} />
          <Route path="/data/bouraku-yameta-tsuzuketa" element={<BourakuYametaTsuzuketaPage />} />
          <Route path="/data/hoyuu-nensuu-genponware" element={<HoyuuNensuuGenponwarePage />} />
        <Route path="/data/saikou-no-tsuki-nogasu" element={<SaikouNoTsukiNogasuPage />} />
          <Route path="/data/bouraku-kaifuku-nannen" element={<BourakuKaifukuNannenPage />} />
          <Route path="/data/endaka-beikokukabu" element={<EndakaBeikokukabuPage />} />
          <Route path="/data/kabu-wariai-saiaku-geraku" element={<KabuWariaiSaiakuGerakuPage />} />
          <Route path="/data/ikkatsu-tsumitate-dotchi" element={<IkkatsuTsumitateDotchiPage />} />
          <Route path="/data/rebalance-shinai" element={<RebalanceShinaiPage />} />
          <Route path="/data/saiken-towa" element={<SaikenTowaPage />} />
          <Route path="/data/sp500-orukan-dake" element={<Sp500OrukanDakePage />} />
          <Route path="/free" element={<FreeSignupPage />} />
          <Route path="/free/thanks" element={<FreeThanksPage />} />
          <Route path="/preorder" element={<PreorderPage />} />
          <Route path="/program" element={<ProgramPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/apply/thanks" element={<ApplyThanksPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="*" element={<AuthGatePage />} />
        </Routes>
        <Analytics />
      </>
    );
  }

  // メール確認がまだの場合 → 確認を促す画面（ただし公開のページと /risk・/pf は許可）
  if (!user.email_confirmed_at) {
    return (
      <>
        <Routes>
          <Route path="/risk" element={<RiskPage />} />
          <Route path="/pf" element={<PfDiagnosisSimplePage />} />
          <Route path="/tools" element={<ToolsHubPage />} />
          <Route path="/tools/risk" element={<RiskToleranceLPPage />} />
          <Route path="/tools/retirement-simulation" element={<RetirementSimulationLPPage />} />
          <Route path="/tools/age50s" element={<Age50sLPPage />} />
          <Route path="/tools/retirement" element={<RetirementLPPage />} />
          <Route path="/data" element={<DataIndexPage />} />
          <Route path="/data/bouraku-yameta-tsuzuketa" element={<BourakuYametaTsuzuketaPage />} />
          <Route path="/data/hoyuu-nensuu-genponware" element={<HoyuuNensuuGenponwarePage />} />
        <Route path="/data/saikou-no-tsuki-nogasu" element={<SaikouNoTsukiNogasuPage />} />
          <Route path="/data/bouraku-kaifuku-nannen" element={<BourakuKaifukuNannenPage />} />
          <Route path="/data/endaka-beikokukabu" element={<EndakaBeikokukabuPage />} />
          <Route path="/data/kabu-wariai-saiaku-geraku" element={<KabuWariaiSaiakuGerakuPage />} />
          <Route path="/data/ikkatsu-tsumitate-dotchi" element={<IkkatsuTsumitateDotchiPage />} />
          <Route path="/data/rebalance-shinai" element={<RebalanceShinaiPage />} />
          <Route path="/data/saiken-towa" element={<SaikenTowaPage />} />
          <Route path="/data/sp500-orukan-dake" element={<Sp500OrukanDakePage />} />
          <Route path="/free" element={<FreeSignupPage />} />
          <Route path="/free/thanks" element={<FreeThanksPage />} />
          <Route path="/preorder" element={<PreorderPage />} />
          <Route path="/program" element={<ProgramPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/apply/thanks" element={<ApplyThanksPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="*" element={<EmailConfirmationPending email={user.email ?? ''} />} />
        </Routes>
        <Analytics />
      </>
    );
  }

  // ログイン済み＆メール確認済み → 全ルートにアクセス可
  return (
    <>
      <Routes>
        <Route path="/" element={<SimulatorPage />} />
        <Route path="/risk" element={<RiskPage />} />
        <Route path="/pf" element={<PfDiagnosisSimplePage />} />
        <Route path="/ma" element={<PremiumGate title="月次投資アドバイザー" description="市場環境に応じた月次の投資配分を計算します"><MonthlyAdvisorPage /></PremiumGate>} />
        <Route path="/rb" element={<PremiumGate title="リバランスツール" description="ポートフォリオの乖離チェックとリバランス計画を作成します"><RebalancePage /></PremiumGate>} />
        <Route path="/portfolio" element={<PremiumGate title="ポートフォリオ カスタマイズ" description="アセット配分をカスタマイズし、リスク・リターンをシミュレーションできます"><PortfolioCustomizePage /></PremiumGate>} />
        <Route path="/tools" element={<ToolsHubPage />} />
        <Route path="/tools/risk" element={<RiskToleranceLPPage />} />
        <Route path="/tools/retirement-simulation" element={<RetirementSimulationLPPage />} />
        <Route path="/tools/age50s" element={<Age50sLPPage />} />
        <Route path="/tools/retirement" element={<RetirementLPPage />} />
        <Route path="/data" element={<DataIndexPage />} />
          <Route path="/data/bouraku-yameta-tsuzuketa" element={<BourakuYametaTsuzuketaPage />} />
        <Route path="/data/hoyuu-nensuu-genponware" element={<HoyuuNensuuGenponwarePage />} />
        <Route path="/data/saikou-no-tsuki-nogasu" element={<SaikouNoTsukiNogasuPage />} />
        <Route path="/data/bouraku-kaifuku-nannen" element={<BourakuKaifukuNannenPage />} />
          <Route path="/data/endaka-beikokukabu" element={<EndakaBeikokukabuPage />} />
          <Route path="/data/kabu-wariai-saiaku-geraku" element={<KabuWariaiSaiakuGerakuPage />} />
          <Route path="/data/ikkatsu-tsumitate-dotchi" element={<IkkatsuTsumitateDotchiPage />} />
          <Route path="/data/rebalance-shinai" element={<RebalanceShinaiPage />} />
          <Route path="/data/saiken-towa" element={<SaikenTowaPage />} />
          <Route path="/data/sp500-orukan-dake" element={<Sp500OrukanDakePage />} />
        <Route path="/free"element={<FreeSignupPage />} />
        <Route path="/free/thanks" element={<FreeThanksPage />} />
          <Route path="/preorder" element={<PreorderPage />} />
          <Route path="/program" element={<ProgramPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/apply" element={<ApplyPage />} />
          <Route path="/apply/thanks" element={<ApplyThanksPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        {/* 有料版で復活予定 */}
        {/* <Route path="/assessment" element={<AssessmentPage />} /> */}
        {/* <Route path="/portfolio-diagnosis" element={<PortfolioDiagnosisPage />} /> */}
        {/* <Route path="/portfolio-diagnosis/result" element={<PortfolioDiagnosisResultPage />} /> */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Analytics />
    </>
  );
}

// メール確認待ち画面
function EmailConfirmationPending({ email }: { email: string }) {
  const { signOut } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <div className="text-4xl mb-4">📬</div>
        <h2 className="text-lg font-bold text-gray-800 mb-2">メールを確認してください</h2>
        <p className="text-sm text-gray-600 mb-2">
          <span className="font-medium">{email}</span> に確認メールを送信しています。
        </p>
        <p className="text-sm text-gray-600 mb-6">
          メール内のリンクをクリックして登録を完了してください。<br />
          完了後、このページを再読み込みしてください。
        </p>
        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-600 text-white rounded py-3 md:py-2 text-sm font-semibold hover:bg-blue-700 min-h-[44px]"
          >
            ページを再読み込み
          </button>
          <button
            onClick={signOut}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            別のアカウントでログインする
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
