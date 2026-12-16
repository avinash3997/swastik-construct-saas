import {
  ComputedBOQItem,
  ComputedDailyComparison,
  ComputedMonthlySummary,
  DailyWorkEntry,
  FoodMiscEntry,
  LaborEntry,
  MachineFuelEntry,
  MaterialEntry,
  MBEntry,
  Project,
  ProjectSummary,
} from '@/types/construction';

export function formatNPR(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(abs));
  return amount < 0 ? `-Rs. ${formatted}` : `Rs. ${formatted}`;
}

export function formatNumber(val: number, decimals = 2): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function calcMBQuantity(entry: Pick<MBEntry, 'no' | 'length' | 'breadth' | 'height'>): number {
  const n = Number(entry.no) || 0;
  const l = Number(entry.length) || 0;
  const b = Number(entry.breadth) || 0;
  const h = Number(entry.height) || 0;
  if (n === 0 || l === 0) return 0;
  if (b === 0 && h === 0) return Number((n * l).toFixed(2));
  if (h === 0) return Number((n * l * b).toFixed(2));
  return Number((n * l * b * h).toFixed(2));
}

export function calcWorkQuantity(
  entry: Pick<DailyWorkEntry, 'unit' | 'no' | 'length' | 'breadth' | 'height'>
): number {
  const n = Number(entry.no) || 0;
  const l = Number(entry.length) || 0;
  const b = Number(entry.breadth) || 0;
  const h = Number(entry.height) || 0;
  if (entry.unit === 'cumec') return Number((n * l * b * h).toFixed(2));
  if (entry.unit === 'sqm') return Number((n * l * b).toFixed(2));
  if (entry.unit === 'rm') return Number((n * l).toFixed(2));
  return Number(n.toFixed(2));
}

export function calcLaborCost(entry: Pick<LaborEntry, 'headcount' | 'dailyRate' | 'otHours' | 'otRate'>) {
  const regularWage = (Number(entry.headcount) || 0) * (Number(entry.dailyRate) || 0);
  const otAmount = (Number(entry.otHours) || 0) * (Number(entry.otRate) || 0);
  return {
    regularWage,
    otAmount,
    totalCost: regularWage + otAmount,
  };
}

export function calcMaterialCost(entry: Pick<MaterialEntry, 'quantity' | 'unitRate' | 'transportCost'>) {
  const materialValue = (Number(entry.quantity) || 0) * (Number(entry.unitRate) || 0);
  const transport = Number(entry.transportCost) || 0;
  return {
    materialValue,
    totalCost: materialValue + transport,
  };
}

export function calcMachineFuelCost(
  entry: Pick<MachineFuelEntry, 'units' | 'rentalRate' | 'operatorCost' | 'fuelLiters' | 'fuelRate'>
) {
  const machineCost =
    (Number(entry.units) || 0) * (Number(entry.rentalRate) || 0) + (Number(entry.operatorCost) || 0);
  const fuelCost = (Number(entry.fuelLiters) || 0) * (Number(entry.fuelRate) || 0);
  return {
    machineCost,
    fuelCost,
    combinedCost: machineCost + fuelCost,
  };
}

export function calcFoodMiscCost(entry: Pick<FoodMiscEntry, 'quantity' | 'unitRate'>): number {
  return (Number(entry.quantity) || 0) * (Number(entry.unitRate) || 0);
}

export function getMonthLabel(dateStr: string): string {
  if (!dateStr || dateStr.length < 7) return 'Unknown';
  const [year, month] = dateStr.split('-');
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = parseInt(month, 10) - 1;
  if (idx < 0 || idx > 11) return dateStr;
  return `${monthNames[idx]}-${year}`;
}

export function computeProjectSummary(project: Project): ProjectSummary {
  const boqMap = new Map(project.boqItems.map((item) => [item.code, item]));

  // Executed qty per BOQ code from Daily Work Logs
  const executedByBoq = new Map<string, number>();
  for (const log of project.dailyWorkLogs) {
    const prev = executedByBoq.get(log.boqCode) || 0;
    executedByBoq.set(log.boqCode, prev + (Number(log.executedQty) || 0));
  }

  const computedBoq: ComputedBOQItem[] = project.boqItems.map((item) => {
    const contractQty = Number(item.contractQty) || 0;
    const unitRate = Number(item.unitRate) || 0;
    const totalAmount = contractQty * unitRate;
    const executedQty = executedByBoq.get(item.code) || 0;
    const remainingQty = Math.max(0, contractQty - executedQty);
    const earnedValue = executedQty * unitRate;
    const progressPct = contractQty > 0 ? Math.min(100, (executedQty / contractQty) * 100) : 0;
    return {
      ...item,
      totalAmount,
      executedQty,
      remainingQty,
      earnedValue,
      progressPct,
    };
  });

  const totalContractBoqValue = computedBoq.reduce((s, b) => s + b.totalAmount, 0);
  const earnedBoqValueToDate = computedBoq.reduce((s, b) => s + b.earnedValue, 0);

  // Aggregate by date
  const dateSet = new Set<string>();
  project.dailyWorkLogs.forEach((l) => l.date && dateSet.add(l.date));
  project.laborLogs.forEach((l) => l.date && dateSet.add(l.date));
  project.materialLogs.forEach((l) => l.date && dateSet.add(l.date));
  project.machineFuelLogs.forEach((l) => l.date && dateSet.add(l.date));
  project.foodMiscLogs.forEach((l) => l.date && dateSet.add(l.date));

  const sortedDates = Array.from(dateSet).sort();

  let cumulativeProfitLoss = 0;
  let totalLaborCost = 0;
  let totalMaterialCost = 0;
  let totalMachineCost = 0;
  let totalFuelCost = 0;
  let totalFoodingCost = 0;
  let totalMiscCost = 0;

  const dailyComparison: ComputedDailyComparison[] = sortedDates.map((date) => {
    const earnedBoqValue = project.dailyWorkLogs
      .filter((w) => w.date === date)
      .reduce((sum, w) => {
        const rate = boqMap.get(w.boqCode)?.unitRate ?? w.unitRate ?? 0;
        return sum + (Number(w.executedQty) || 0) * rate;
      }, 0);

    const laborCost = project.laborLogs
      .filter((l) => l.date === date)
      .reduce((sum, l) => sum + calcLaborCost(l).totalCost, 0);

    const materialCost = project.materialLogs
      .filter((m) => m.date === date)
      .reduce((sum, m) => sum + calcMaterialCost(m).totalCost, 0);

    let machineCost = 0;
    let fuelCost = 0;
    project.machineFuelLogs
      .filter((mf) => mf.date === date)
      .forEach((mf) => {
        const c = calcMachineFuelCost(mf);
        machineCost += c.machineCost;
        fuelCost += c.fuelCost;
      });

    let foodingCost = 0;
    let miscCost = 0;
    project.foodMiscLogs
      .filter((fm) => fm.date === date)
      .forEach((fm) => {
        const amt = calcFoodMiscCost(fm);
        if (fm.expenseType === 'Fooding & Lodging') foodingCost += amt;
        else miscCost += amt;
      });

    const totalExpense = laborCost + materialCost + machineCost + fuelCost + foodingCost + miscCost;
    const dailyProfitLoss = earnedBoqValue - totalExpense;
    cumulativeProfitLoss += dailyProfitLoss;

    totalLaborCost += laborCost;
    totalMaterialCost += materialCost;
    totalMachineCost += machineCost;
    totalFuelCost += fuelCost;
    totalFoodingCost += foodingCost;
    totalMiscCost += miscCost;

    return {
      date,
      month: getMonthLabel(date),
      earnedBoqValue,
      laborCost,
      materialCost,
      machineCost,
      fuelCost,
      foodingCost,
      miscCost,
      totalExpense,
      dailyProfitLoss,
      cumulativeProfitLoss,
    };
  });

  // Monthly Summary
  const monthMap = new Map<string, ComputedMonthlySummary>();
  for (const day of dailyComparison) {
    const existing = monthMap.get(day.month) || {
      month: day.month,
      earnedBoqValue: 0,
      laborCost: 0,
      materialCost: 0,
      machineCost: 0,
      fuelCost: 0,
      foodingCost: 0,
      miscCost: 0,
      totalCost: 0,
      netProfitLoss: 0,
      marginPct: 0,
    };
    existing.earnedBoqValue += day.earnedBoqValue;
    existing.laborCost += day.laborCost;
    existing.materialCost += day.materialCost;
    existing.machineCost += day.machineCost;
    existing.fuelCost += day.fuelCost;
    existing.foodingCost += day.foodingCost;
    existing.miscCost += day.miscCost;
    existing.totalCost += day.totalExpense;
    existing.netProfitLoss += day.dailyProfitLoss;
    existing.marginPct =
      existing.earnedBoqValue > 0 ? (existing.netProfitLoss / existing.earnedBoqValue) * 100 : 0;
    monthMap.set(day.month, existing);
  }

  const totalActualExpense =
    totalLaborCost + totalMaterialCost + totalMachineCost + totalFuelCost + totalFoodingCost + totalMiscCost;
  const netProfitLoss = earnedBoqValueToDate - totalActualExpense;
  const overallMarginPct = earnedBoqValueToDate > 0 ? (netProfitLoss / earnedBoqValueToDate) * 100 : 0;
  const physicalProgressPct =
    totalContractBoqValue > 0 ? Math.min(100, (earnedBoqValueToDate / totalContractBoqValue) * 100) : 0;

  return {
    totalContractBoqValue,
    earnedBoqValueToDate,
    totalActualExpense,
    netProfitLoss,
    overallMarginPct,
    physicalProgressPct,
    totalLaborCost,
    totalMaterialCost,
    totalMachineCost,
    totalFuelCost,
    totalFoodingCost,
    totalMiscCost,
    computedBoq,
    dailyComparison,
    monthlySummary: Array.from(monthMap.values()),
  };
}
