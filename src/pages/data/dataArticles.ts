/**
 * データのページ（記事）の題・1行の答え・URL をここに1つにまとめる（FI_project #236）。
 * 一覧（/data）と、記事の終わりの「次に読む」の両方で使う。
 * 並び・題・答えは 集客/下書き/記事の一覧とメニュー_見本.html のとおり。
 */

export type DataSlug =
  | 'bouraku-yameta-tsuzuketa'
  | 'saikou-no-tsuki-nogasu'
  | 'bouraku-kaifuku-nannen'
  | 'kabu-wariai-saiaku-geraku'
  | 'rebalance-shinai'
  | 'hoyuu-nensuu-genponware'
  | 'ikkatsu-tsumitate-dotchi'
  | 'endaka-beikokukabu'
  | 'saiken-towa'
  | 'sp500-orukan-dake'

export type DataArticle = {
  slug: DataSlug
  /** 記事の題（質問の形） */
  title: string
  /** 1行の答え */
  answer: string
  path: string
}

function a(slug: DataSlug, title: string, answer: string): DataArticle {
  return { slug, title, answer, path: `/data/${slug}` }
}

export const DATA_ARTICLES: Record<DataSlug, DataArticle> = {
  'bouraku-yameta-tsuzuketa': a(
    'bouraku-yameta-tsuzuketa',
    '暴落したら、積立は止める？続ける？',
    '続けた人は8,558万円、リーマンの底で降りた人は205万円',
  ),
  'saikou-no-tsuki-nogasu': a(
    'saikou-no-tsuki-nogasu',
    '暴落が怖い。いったん売る？',
    '待った人は、売ったときより高く買い直していました',
  ),
  'bouraku-kaifuku-nannen': a(
    'bouraku-kaifuku-nannen',
    '暴落したら、戻るまで何年？',
    '15%以上の下落は12回。真ん中で1.8年、最長6.6年',
  ),
  'kabu-wariai-saiaku-geraku': a(
    'kabu-wariai-saiaku-geraku',
    '株は何割まで持っていい？',
    '「何割」より先に、いくらまで減っても売らずにいられるかを決める',
  ),
  'rebalance-shinai': a(
    'rebalance-shinai',
    'リバランスって、本当に必要？',
    'この10年、放っておいた人は、株6割が9割になっていました',
  ),
  'hoyuu-nensuu-genponware': a(
    'hoyuu-nensuu-genponware',
    '15年持てば、本当に負けない？',
    '一括なら0人。でも積立は、100人のうち5〜6人が負け',
  ),
  'ikkatsu-tsumitate-dotchi': a(
    'ikkatsu-tsumitate-dotchi',
    'まとまったお金。一度に入れる？分ける？',
    '理屈では一度に。でも、暴落に耐えられないなら、分ける',
  ),
  'endaka-beikokukabu': a(
    'endaka-beikokukabu',
    '円高になったら、結局、損をする？',
    '円高か円安かは、専門家でも当てられない。15年持つと、元本割れは0回',
  ),
  'saiken-towa': a(
    'saiken-towa',
    '債券って、そもそも何？',
    '国や会社にお金を貸す投資。金利が上がると、値段は下がる',
  ),
  'sp500-orukan-dake': a(
    'sp500-orukan-dake',
    'S&P500やオルカンだけで、大丈夫？',
    '半分以下になっても、売らずにいられるかで決まる。2つの中身は約6割が同じ',
  ),
}

/** 一覧の分け方と並び */
export const DATA_GROUPS: { heading: string; slugs: DataSlug[] }[] = [
  {
    heading: '暴落が怖い',
    slugs: ['bouraku-yameta-tsuzuketa', 'saikou-no-tsuki-nogasu', 'bouraku-kaifuku-nannen'],
  },
  {
    heading: 'どれくらい持つか迷う',
    slugs: ['kabu-wariai-saiaku-geraku', 'sp500-orukan-dake', 'rebalance-shinai', 'hoyuu-nensuu-genponware'],
  },
  {
    heading: '始め方と為替で迷う',
    slugs: ['ikkatsu-tsumitate-dotchi', 'endaka-beikokukabu'],
  },
  {
    heading: '資産の種類がよく分からない',
    slugs: ['saiken-towa'],
  },
]

/**
 * 最後の見出し「何から考えればいいか迷う」の読み物4本（FI_project #245）。
 * 記事（DATA_ARTICLES・DataSlug）には混ぜない。「全10本」の数・prerender・テストが DATA_ARTICLES の件数を使うため。
 */
export type DataGuide = Omit<DataArticle, 'slug'>

export const DATA_GUIDE_HEADING = '何から考えればいいか迷う'

export const DATA_GUIDES: DataGuide[] = [
  {
    title: '資産運用、まず何を決めればいい？',
    answer: '自分が、どこまでの下落に耐えられるか。売ってしまった体験から',
    path: '/tools/risk',
  },
  {
    title: '老後資金の計算、その利回りで大丈夫？',
    answer: '「いくら必要か」の前に、自分の許容度の範囲内かを見る',
    path: '/tools/retirement-simulation',
  },
  {
    title: '50代からでは、もう遅い？',
    answer: '運用期間は、まだ20〜30年。年齢別の定型ではなく、自分に合わせて設計する',
    path: '/tools/age50s',
  },
  {
    title: '老後のお金、長くもたせるには？',
    answer: '攻めすぎも、守りすぎも、資産の寿命を縮める',
    path: '/tools/retirement',
  },
]

/** 記事の終わりの「次に読む」3本（自分自身を含まない） */
export const NEXT_READS: Record<DataSlug, [DataSlug, DataSlug, DataSlug]> = {
  'bouraku-yameta-tsuzuketa': ['saikou-no-tsuki-nogasu', 'bouraku-kaifuku-nannen', 'kabu-wariai-saiaku-geraku'],
  'saikou-no-tsuki-nogasu': ['bouraku-yameta-tsuzuketa', 'bouraku-kaifuku-nannen', 'kabu-wariai-saiaku-geraku'],
  'bouraku-kaifuku-nannen': ['bouraku-yameta-tsuzuketa', 'saikou-no-tsuki-nogasu', 'hoyuu-nensuu-genponware'],
  'kabu-wariai-saiaku-geraku': ['rebalance-shinai', 'sp500-orukan-dake', 'ikkatsu-tsumitate-dotchi'],
  'rebalance-shinai': ['kabu-wariai-saiaku-geraku', 'bouraku-yameta-tsuzuketa', 'saiken-towa'],
  'hoyuu-nensuu-genponware': ['bouraku-kaifuku-nannen', 'ikkatsu-tsumitate-dotchi', 'endaka-beikokukabu'],
  'ikkatsu-tsumitate-dotchi': ['hoyuu-nensuu-genponware', 'bouraku-yameta-tsuzuketa', 'rebalance-shinai'],
  'endaka-beikokukabu': ['hoyuu-nensuu-genponware', 'saiken-towa', 'ikkatsu-tsumitate-dotchi'],
  'saiken-towa': ['kabu-wariai-saiaku-geraku', 'rebalance-shinai', 'sp500-orukan-dake'],
  'sp500-orukan-dake': ['bouraku-yameta-tsuzuketa', 'kabu-wariai-saiaku-geraku', 'hoyuu-nensuu-genponware'],
}

export const DATA_INDEX_PATH = '/data'
export const DATA_INDEX_NAME = '長期運用に役立つ記事'
