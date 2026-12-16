import Layout from '../components/Layout'
import { SEOHead } from '../components/seo/SEOHead'

// /free の登録フォームを送ったあとの戻り先（FI_project #201）。確認メールのボタンを押すと登録が済む（ダブルオプトイン）
export default function FreeThanksPage() {
  return (
    <>
      <SEOHead
        title="確認のメールを送りました | お金の仕組み化プログラム"
        description="確認のメールをお送りしました。メールの中のボタンを押すと登録が済みます。"
        canonical="/free/thanks"
        noindex
      />
      <Layout>
        <main className="py-12 md:py-16">
          <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-6 text-gray-800">
            <h1 className="text-2xl md:text-3xl font-bold">確認のメールを送りました</h1>
            <p className="leading-relaxed">メールの中のボタンを押すと、登録が済みます。</p>
            <p className="leading-relaxed">数分たっても届かないときは、迷惑メールのフォルダもご確認ください。</p>
          </div>
        </main>
      </Layout>
    </>
  )
}
