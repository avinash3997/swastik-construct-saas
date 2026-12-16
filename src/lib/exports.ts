import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Project, ProjectSummary } from '@/types/construction';
import {
  calcFoodMiscCost,
  calcLaborCost,
  calcMachineFuelCost,
  calcMaterialCost,
  calcMBQuantity,
  formatNPR,
  formatNumber,
} from '@/lib/calculations';

function escapeCsvCell(val: string | number | undefined | null): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportSectionCsv(
  section:
    | 'daily-comparison'
    | 'boq-master'
    | 'mb'
    | 'daily-work'
    | 'labor'
    | 'material'
    | 'machine-fuel'
    | 'food-misc'
    | 'monthly-summary',
  project: Project,
  summary: ProjectSummary
) {
  const slug = project.contractId.replace(/[^a-zA-Z0-9_-]/g, '_');

  switch (section) {
    case 'daily-comparison':
      downloadCsv(
        `${slug}_Daily_BOQ_vs_Expense.csv`,
        [
          'Date',
          'Month',
          'Daily BOQ Earned (NPR)',
          'Labor Cost',
          'Material Cost',
          'Machine Rental',
          'Fuel Cost',
          'Fooding & Lodging',
          'Misc Expense',
          'Total Daily Expense',
          'Daily Net Profit/(Loss)',
          'Cumulative Profit/(Loss)',
        ],
        summary.dailyComparison.map((d) => [
          d.date,
          d.month,
          d.earnedBoqValue.toFixed(2),
          d.laborCost.toFixed(2),
          d.materialCost.toFixed(2),
          d.machineCost.toFixed(2),
          d.fuelCost.toFixed(2),
          d.foodingCost.toFixed(2),
          d.miscCost.toFixed(2),
          d.totalExpense.toFixed(2),
          d.dailyProfitLoss.toFixed(2),
          d.cumulativeProfitLoss.toFixed(2),
        ])
      );
      break;

    case 'boq-master':
      downloadCsv(
        `${slug}_BOQ_Master_Progress.csv`,
        [
          'BOQ Code',
          'Work Activity Description',
          'Unit',
          'Contract Qty',
          'BOQ Rate (NPR)',
          'Total BOQ Amount',
          'Executed Qty',
          'Remaining Qty',
          'Earned BOQ Value',
          'Physical Progress %',
        ],
        summary.computedBoq.map((b) => [
          b.code,
          b.description,
          b.unit,
          b.contractQty,
          b.unitRate,
          b.totalAmount.toFixed(2),
          b.executedQty,
          b.remainingQty,
          b.earnedValue.toFixed(2),
          b.progressPct.toFixed(1) + '%',
        ])
      );
      break;

    case 'mb':
      downloadCsv(
        `${slug}_Measurement_Book_MB.csv`,
        ['Date', 'BOQ Code', 'Site Section', 'Particular', 'No', 'Length', 'Breadth', 'Height', 'Quantity', 'Remark'],
        project.mbEntries.map((m) => [
          m.date,
          m.boqCode,
          m.siteSection,
          m.particular,
          m.no,
          m.length,
          m.breadth,
          m.height,
          calcMBQuantity(m),
          m.remark,
        ])
      );
      break;

    case 'daily-work': {
      const boqMap = new Map(project.boqItems.map((b) => [b.code, b]));
      downloadCsv(
        `${slug}_Daily_Work_Log.csv`,
        [
          'Date',
          'BOQ Code',
          'Work Activity',
          'Structure',
          'Unit',
          'No',
          'Length (m)',
          'Breadth (m)',
          'Height (m)',
          'Quantity',
          'BOQ Rate',
          'Earned Value',
          'Remarks',
          'Status',
        ],
        project.dailyWorkLogs.map((w) => {
          const b = boqMap.get(w.boqCode);
          const rate = b?.unitRate ?? w.unitRate ?? 0;
          return [
            w.date,
            w.boqCode,
            w.workCategory,
            w.structureType,
            w.unit,
            w.no,
            w.length,
            w.breadth,
            w.height,
            w.executedQty,
            rate,
            (rate * w.executedQty).toFixed(2),
            w.remarks,
            w.status || 'Pending Verification',
          ];
        })
      );
      break;
    }

    case 'labor':
      downloadCsv(
        `${slug}_Labor_Cost_Log.csv`,
        ['Date', 'BOQ Code', 'Category', 'Skill Type', 'Headcount', 'Daily Rate', 'Regular Wage', 'OT Hours', 'OT Rate', 'OT Amount', 'Total Labor Cost', 'Remarks'],
        project.laborLogs.map((l) => {
          const c = calcLaborCost(l);
          return [
            l.date,
            l.boqCode,
            l.category,
            l.skillType,
            l.headcount,
            l.dailyRate,
            c.regularWage,
            l.otHours,
            l.otRate,
            c.otAmount,
            c.totalCost,
            l.remarks,
          ];
        })
      );
      break;

    case 'material':
      downloadCsv(
        `${slug}_Material_Consumption_Log.csv`,
        ['Date', 'BOQ Code', 'Material Name', 'Unit', 'Qty', 'Unit Rate', 'Transport', 'Material Value', 'Total Cost', 'Supplier / Challan'],
        project.materialLogs.map((m) => {
          const c = calcMaterialCost(m);
          return [
            m.date,
            m.boqCode,
            m.materialName,
            m.unit,
            m.quantity,
            m.unitRate,
            m.transportCost,
            c.materialValue,
            c.totalCost,
            m.supplierChallan,
          ];
        })
      );
      break;

    case 'machine-fuel':
      downloadCsv(
        `${slug}_Machinery_Fuel_Log.csv`,
        ['Date', 'BOQ Code', 'Machine Name', 'Billing Basis', 'Units', 'Rental Rate', 'Operator Cost', 'Total Machine Cost', 'Fuel (Ltr)', 'Fuel Rate', 'Total Fuel Cost', 'Combined Cost'],
        project.machineFuelLogs.map((mf) => {
          const c = calcMachineFuelCost(mf);
          return [
            mf.date,
            mf.boqCode,
            mf.machineName,
            mf.billingBasis,
            mf.units,
            mf.rentalRate,
            mf.operatorCost,
            c.machineCost,
            mf.fuelLiters,
            mf.fuelRate,
            c.fuelCost,
            c.combinedCost,
          ];
        })
      );
      break;

    case 'food-misc':
      downloadCsv(
        `${slug}_Fooding_Misc_Log.csv`,
        ['Date', 'Expense Type', 'Description', 'Qty/Persons', 'Unit Rate', 'Total Amount', 'Voucher', 'Remarks'],
        project.foodMiscLogs.map((f) => [
          f.date,
          f.expenseType,
          f.description,
          f.quantity,
          f.unitRate,
          calcFoodMiscCost(f),
          f.voucher,
          f.remarks,
        ])
      );
      break;

    case 'monthly-summary':
      downloadCsv(
        `${slug}_Monthly_Summary.csv`,
        ['Month', 'Earned BOQ Value', 'Labor Cost', 'Material Cost', 'Machine Cost', 'Fuel Cost', 'Fooding & Lodging', 'Misc Cost', 'Total Monthly Cost', 'Net Profit/(Loss)', 'Margin %'],
        summary.monthlySummary.map((m) => [
          m.month,
          m.earnedBoqValue.toFixed(2),
          m.laborCost.toFixed(2),
          m.materialCost.toFixed(2),
          m.machineCost.toFixed(2),
          m.fuelCost.toFixed(2),
          m.foodingCost.toFixed(2),
          m.miscCost.toFixed(2),
          m.totalCost.toFixed(2),
          m.netProfitLoss.toFixed(2),
          m.marginPct.toFixed(1) + '%',
        ])
      );
      break;
  }
}

export function exportHeadOfficePdf(project: Project, summary: ProjectSummary) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('SWASTIK CONSTRUCT — HEAD OFFICE PROGRESS & COST REPORT', 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`Project: ${project.name}`, 14, 21);
  doc.text(
    `Contract ID: ${project.contractId}   |   Client: ${project.client}   |   Generated: ${new Date().toLocaleDateString()}`,
    14,
    27
  );

  // Project Meta Strip
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);
  doc.text(`Location: ${project.location}`, 14, 42);
  doc.text(`Site Supervisor: ${project.supervisorName}   |   Sub-Engineer: ${project.subEngineerName}`, 14, 47);

  // KPI Summary Table
  autoTable(doc, {
    startY: 52,
    head: [['Contract BOQ Value', 'Earned BOQ Value', 'Actual Site Expense', 'Net Profit / (Loss)', 'Margin %']],
    body: [
      [
        formatNPR(summary.totalContractBoqValue),
        formatNPR(summary.earnedBoqValueToDate),
        formatNPR(summary.totalActualExpense),
        formatNPR(summary.netProfitLoss),
        `${summary.overallMarginPct.toFixed(1)}% (Target >= ${project.targetMarginPct}%)`,
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [217, 119, 6], textColor: 255, fontSize: 8.5, fontStyle: 'bold' },
    bodyStyles: { fontSize: 9, fontStyle: 'bold', textColor: [15, 23, 42] },
  });

  // Daily BOQ vs Expense Comparison
  const afterKpiY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('1. Daily BOQ Earned Value vs. Site Expenditure Comparison', 14, afterKpiY);

  autoTable(doc, {
    startY: afterKpiY + 3,
    head: [['Date', 'Earned BOQ', 'Labor', 'Material', 'Equip+Fuel', 'Food/Misc', 'Total Exp', 'Net P/(L)']],
    body: summary.dailyComparison.map((d) => [
      d.date,
      formatNPR(d.earnedBoqValue),
      formatNPR(d.laborCost),
      formatNPR(d.materialCost),
      formatNPR(d.machineCost + d.fuelCost),
      formatNPR(d.foodingCost + d.miscCost),
      formatNPR(d.totalExpense),
      formatNPR(d.dailyProfitLoss),
    ]),
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59], fontSize: 8 },
    bodyStyles: { fontSize: 7.8 },
  });

  // BOQ Progress Summary
  const afterDailyY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('2. Master BOQ & Physical Work Progress', 14, afterDailyY);

  autoTable(doc, {
    startY: afterDailyY + 3,
    head: [['Code', 'Description', 'Unit', 'Contract Qty', 'Executed', 'Rate', 'Earned Value', 'Progress']],
    body: summary.computedBoq.map((b) => [
      b.code,
      b.description.slice(0, 42) + (b.description.length > 42 ? '...' : ''),
      b.unit,
      formatNumber(b.contractQty),
      formatNumber(b.executedQty),
      formatNumber(b.unitRate),
      formatNPR(b.earnedValue),
      `${b.progressPct.toFixed(1)}%`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59], fontSize: 8 },
    bodyStyles: { fontSize: 7.5 },
  });

  // Signature Footer
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16;
  const sigY = finalY > 260 ? 270 : finalY;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setDrawColor(148, 163, 184);
  doc.line(14, sigY, 62, sigY);
  doc.line(80, sigY, 128, sigY);
  doc.line(146, sigY, 194, sigY);
  doc.text(`Prepared By: ${project.supervisorName}`, 14, sigY + 5);
  doc.text('Site Supervisor', 14, sigY + 9.5);
  doc.text(`Checked By: ${project.subEngineerName}`, 80, sigY + 5);
  doc.text('Sub-Engineer', 80, sigY + 9.5);
  doc.text('Approved By: Head Office', 146, sigY + 5);
  doc.text('Project Director / Accounts', 146, sigY + 9.5);

  const slug = project.contractId.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${slug}_Head_Office_Report.pdf`);
}

export function buildHeadOfficeShareText(project: Project, summary: ProjectSummary): string {
  const latestDay = summary.dailyComparison[summary.dailyComparison.length - 1];
  return [
    `*HEAD OFFICE DAILY SITE REPORT*`,
    `Project: ${project.name}`,
    `Contract ID: ${project.contractId}`,
    `Location: ${project.location}`,
    `Supervisor: ${project.supervisorName}`,
    ``,
    `*CUMULATIVE FINANCIAL SUMMARY*`,
    `• Contract BOQ Value: ${formatNPR(summary.totalContractBoqValue)}`,
    `• Earned BOQ Value: ${formatNPR(summary.earnedBoqValueToDate)} (${summary.physicalProgressPct.toFixed(1)}% Physical)`,
    `• Total Site Expense: ${formatNPR(summary.totalActualExpense)}`,
    `• Net Profit/(Loss): ${formatNPR(summary.netProfitLoss)} (${summary.overallMarginPct.toFixed(1)}% Margin)`,
    ``,
    latestDay
      ? `*LATEST SITE DAY (${latestDay.date})*\n• Earned BOQ: ${formatNPR(latestDay.earnedBoqValue)}\n• Daily Expense: ${formatNPR(latestDay.totalExpense)}\n• Day Net P/(L): ${formatNPR(latestDay.dailyProfitLoss)}`
      : `*No daily logs recorded yet.*`,
    ``,
    `Submitted via Swastik Construct SaaS`,
  ].join('\n');
}
