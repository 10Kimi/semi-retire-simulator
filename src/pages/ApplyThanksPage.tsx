import Layout from '../components/Layout'
import { SEOHead } from '../components/seo/SEOHead'

// Stripe Checkout で支払いが済んだあとの戻り先（FI_project #184）。
// 招待コードは Webhook が作り、MailerLite のメールで届く。文はオーナーが決める（仮の文）
export default function ApplyThanksPage() {
  return (
    <>
      <SEOHead
        title="お申し込みありがとうございます | お金の仕組み化プログラム"
        description="お支払いが完了しました。受け取りのご案内をメールでお送りします。"
        canonical="/apply/thanks"
        noindex
      />
      <Layout>
        <main className="py-12 md:py-16">
          <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-6 text-gray-800">
            <h1 className="text-2xl md:text-3xl font-bold">お申し込みありがとうございます</h1>
            <p className="leading-relaxed">
              お支払いが完了しました。お支払いのときに入力したメールアドレスに、受け取りのご案内（招待コードと始め方）をお送りします。
            </p>
            <p className="leading-relaxed">
              数分たっても届かないときは、迷惑メールのフォルダもご確認ください。
            </p>
          </div>
        </main>
      </Layout>
    </>
  )
}
