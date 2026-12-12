import type { SimulationInput } from '../../types';

/** 資産シミュレーター（/）の初期値。保存した値が無い・読めないときはこれで開く */
export function makeDefaultInput(): SimulationInput {
  return {
    currentAge: 53,
    retireAge: 60,
    deathAge: 100,
    taxableAssets: 8000000,
    nisaAssets: 2000000,
    idecoAssets: 0,
    cashAssets: 2000000,
    annualLivingExpense: 3840000,
    legacyAmount: 0,
    monthlyTaxable: 0,
    monthlyNisa: 100000,
    monthlyIdeco: 20000,
    monthlyCash: 20000,
    savingsStartAge: 53,
    savingsEndAge: 60,
    preRetirementROI: 0.05,
    postRetirementROI: 0.03,
    cashInterestRate: 0.001,
    investmentTaxRate: 0.20,
    inflationRate: 0.02,
    reductionStartAge: 70,
    reductionInterval: 10,
    reductionRate: 0.10,
    oneTimeEvents: Array.from({ length: 5 }, () => ({ name: '', amount: 0, age: 0 })),
    retirementIncomes: Array.from({ length: 5 }, () => ({
      name: '',
      monthlyAmount: 0,
      startAge: 0,
      endAge: 0,
      growthRate: 0,
      growthStartMode: 'receiveStart' as const,
    })),
    currentMonth: new Date().getMonth() + 1,
  };
}
