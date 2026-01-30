"use client";

import { Box, Stack, Typography } from "@mui/material";
import { format } from "date-fns";
import { formatMoney } from "@/app/utils/format";

type TrendPoint = {
  date: string;
  income: string;
  expense: string;
};

type TrendChartProps = {
  points: TrendPoint[];
  currency: string;
};

const ChartLine = ({
  path,
  color,
}: {
  path: string;
  color: string;
}) => (
  <path d={path} fill="none" stroke={color} strokeWidth={2.5} />
);

export default function TrendChart({ points, currency }: TrendChartProps) {
  if (points.length < 2) {
    return (
      <Box
        sx={{
          border: "1px dashed",
          borderColor: "divider",
          borderRadius: 3,
          p: 4,
          textAlign: "center",
          color: "text.secondary",
        }}
      >
        Not enough data to draw trend.
      </Box>
    );
  }

  const width = 760;
  const height = 260;
  const padding = 36;
  const values = points.flatMap((point) => [
    Number(point.income),
    Number(point.expense),
  ]);
  const maxValue = Math.max(...values, 1);
  const markerStep = points.length > 30 ? Math.ceil(points.length / 30) : 1;

  const xFor = (index: number) =>
    padding +
    (index / (points.length - 1)) * (width - padding * 2);

  const yFor = (value: number) =>
    height - padding - (value / maxValue) * (height - padding * 2);

  const buildPath = (key: "income" | "expense") =>
    points
      .map((point, index) => {
        const x = xFor(index);
        const y = yFor(Number(point[key]));
        return `${index === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");

  const incomePath = buildPath("income");
  const expensePath = buildPath("expense");
  const lastIndex = points.length - 1;
  const lastIncome = points[lastIndex];
  const lastExpense = points[lastIndex];
  const lastIncomeX = xFor(lastIndex);
  const lastIncomeY = yFor(Number(lastIncome.income));
  const lastExpenseX = xFor(lastIndex);
  const lastExpenseY = yFor(Number(lastExpense.expense));

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#16a34a" }} />
          <Typography variant="body2">Income</Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#ef4444" }} />
          <Typography variant="body2">Expense</Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          Max: {formatMoney(String(maxValue), currency)}
        </Typography>
      </Stack>

      <Box sx={{ overflowX: "auto" }}>
        <svg width={width} height={height}>
          {[0.25, 0.5, 0.75].map((ratio) => {
            const y = yFor(maxValue * ratio);
            return (
              <line
                key={ratio}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="rgba(120,120,120,0.2)"
                strokeDasharray="4 4"
              />
            );
          })}
          <ChartLine path={incomePath} color="#16a34a" />
          <ChartLine path={expensePath} color="#ef4444" />
          {points.map((point, index) => {
            if (index % markerStep !== 0 && index !== lastIndex) {
              return null;
            }
            const x = xFor(index);
            const incomeY = yFor(Number(point.income));
            const expenseY = yFor(Number(point.expense));
            const label = `${format(
              new Date(point.date),
              "dd MMM yyyy",
            )}\nIncome: ${formatMoney(point.income, currency)}\nExpense: ${formatMoney(
              point.expense,
              currency,
            )}`;

            return (
              <g key={point.date}>
                <circle
                  cx={x}
                  cy={incomeY}
                  r={4}
                  fill="#16a34a"
                  stroke="white"
                  strokeWidth={1.5}
                >
                  <title>{label}</title>
                </circle>
                <circle
                  cx={x}
                  cy={expenseY}
                  r={4}
                  fill="#ef4444"
                  stroke="white"
                  strokeWidth={1.5}
                >
                  <title>{label}</title>
                </circle>
              </g>
            );
          })}
          <text
            x={Math.min(lastIncomeX + 8, width - padding)}
            y={Math.max(lastIncomeY - 6, padding)}
            fill="#16a34a"
            fontSize="11"
            fontWeight="600"
          >
            {formatMoney(lastIncome.income, currency)}
          </text>
          <text
            x={Math.min(lastExpenseX + 8, width - padding)}
            y={Math.min(lastExpenseY + 12, height - padding)}
            fill="#ef4444"
            fontSize="11"
            fontWeight="600"
          >
            {formatMoney(lastExpense.expense, currency)}
          </text>
        </svg>
      </Box>
    </Stack>
  );
}
