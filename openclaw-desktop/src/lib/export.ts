import Papa from 'papaparse';
import type { UsageStats, ModelDistribution } from '@/types';

interface ExportData {
  daily: UsageStats[];
  models: ModelDistribution[];
  summary: {
    totalTokens: number;
    totalRequests: number;
    avgDailyTokens: number;
  };
}

export function exportToCSV(data: ExportData, filename?: string) {
  // Prepare daily stats data
  const dailyData = data.daily.map((item) => ({
    日期: item.date,
    Token消耗: item.tokens,
    请求次数: item.requests,
  }));

  // Prepare model distribution data
  const modelData = data.models.map((item) => ({
    模型名称: item.name,
    使用占比: `${item.value}%`,
    颜色标识: item.color,
  }));

  // Prepare summary data
  const summaryData = [
    {
      指标: '30天Token消耗',
      数值: data.summary.totalTokens,
    },
    {
      指标: '30天请求次数',
      数值: data.summary.totalRequests,
    },
    {
      指标: '平均每日Token',
      数值: data.summary.avgDailyTokens,
    },
  ];

  // Combine all data with section headers
  const csvRows = [
    ['用量统计报告'],
    ['生成时间:', new Date().toLocaleString('zh-CN')],
    [],
    ['=== 每日统计 ==='],
    ...Papa.unparse(dailyData, { header: true }).split('\n'),
    [],
    ['=== 模型分布 ==='],
    ...Papa.unparse(modelData, { header: true }).split('\n'),
    [],
    ['=== 汇总数据 ==='],
    ...Papa.unparse(summaryData, { header: true }).split('\n'),
  ];

  const csvContent = csvRows.join('\n');

  // Create download link
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute(
    'download',
    filename || `openclaw-usage-${new Date().toISOString().split('T')[0]}.csv`
  );
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export function exportSingleChartToCSV(
  data: UsageStats[] | ModelDistribution[],
  chartType: 'daily' | 'models',
  filename?: string
) {
  let csvContent = '';

  if (chartType === 'daily') {
    const dailyData = (data as UsageStats[]).map((item) => ({
      日期: item.date,
      Token消耗: item.tokens,
      请求次数: item.requests,
    }));
    csvContent = Papa.unparse(dailyData, { header: true });
  } else {
    const modelData = (data as ModelDistribution[]).map((item) => ({
      模型名称: item.name,
      使用占比: `${item.value}%`,
    }));
    csvContent = Papa.unparse(modelData, { header: true });
  }

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute(
    'download',
    filename || `openclaw-${chartType}-${new Date().toISOString().split('T')[0]}.csv`
  );
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
