function calculateYearOneSavings(monthlyBill: number, savingsPercentage: number) {
  return monthlyBill * 12 * (savingsPercentage / 100);
}

function calculateTotalSavings(
  yearOneSavings: number,
  annualIncreasePct: number,
  lifespanYears: number,
) {
  if (yearOneSavings <= 0) return 0;

  const r = annualIncreasePct / 100;
  if (r === 0) return yearOneSavings * lifespanYears;

  const total =
    yearOneSavings * ((Math.pow(1 + r, lifespanYears) - 1) / r);

  return Number.isFinite(total) ? total : 0;
}

function calculateNetProfit(totalSavings: number, systemCost: number) {
  return totalSavings - systemCost;
}

function calculateROI(netProfit: number, systemCost: number) {
  if (!(systemCost > 0)) return 0;
  const roi = (netProfit / systemCost) * 100;
  return Number.isFinite(roi) ? roi : 0;
}

function calculatePaybackPeriod(
  yearOneSavings: number,
  systemCost: number,
  annualIncreasePct: number,
  lifespanYears: number,
) {
  if (!(yearOneSavings > 0) || !(systemCost > 0)) return null;

  const r = annualIncreasePct / 100;
  let years: number;

  if (r === 0) {
    years = systemCost / yearOneSavings;
  } else {
    const arg = 1 + (systemCost * r) / yearOneSavings;
    years = Math.log(arg) / Math.log(1 + r);
  }

  if (!Number.isFinite(years) || years < 0 || years > lifespanYears) {
    return null;
  }

  return years;
}

export function estimateSolarSavings(input: {
  monthlyBill: number;
  savingsPercentage: number;
  annualBillIncrease: number;
  systemLifespan: number;
  systemCost: number;
}) {
  const { monthlyBill, savingsPercentage, annualBillIncrease, systemLifespan, systemCost } = input;
  const yearOne = calculateYearOneSavings(monthlyBill, savingsPercentage);
  const totalSavings = calculateTotalSavings(yearOne, annualBillIncrease, systemLifespan);
  const netProfit = calculateNetProfit(totalSavings, systemCost);
  const roi = calculateROI(netProfit, systemCost);
  const payback = calculatePaybackPeriod(yearOne, systemCost, annualBillIncrease, systemLifespan);
  return { yearOne, totalSavings, netProfit, roi, payback };
}
