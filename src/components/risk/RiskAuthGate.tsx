// FI_project #215：/risk は結果の前にログインのメールを挟まなくなったため、画面の部品は無くした。
// 回答の保存・読み出しは src/lib/riskAnswersStorage.ts へ移した。このファイルは削除してよい（クラウドの CC は rm が許可されず残した）。
export {
  saveAnswersToStorage,
  loadAnswersFromStorage,
  clearAnswersStorage,
} from '../../lib/riskAnswersStorage';
