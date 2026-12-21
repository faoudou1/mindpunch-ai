// 本地 Playtest 对局指标 CSV 导出器（含 UTF-8 BOM，确保 Excel 打开中文/繁体粤语不乱码）

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function resolveAvgLatencyMs(record) {
  if (Number.isFinite(record?.avgLatencyMs)) {
    return Math.round(record.avgLatencyMs);
  }
  const telTurns = record?.telemetryTurns;
  if (Array.isArray(telTurns) && telTurns.length > 0) {
    const valid = telTurns.filter((item) => Number.isFinite(item?.latencyMs));
    if (valid.length > 0) {
      return Math.round(valid.reduce((sum, item) => sum + item.latencyMs, 0) / valid.length);
    }
  }
  return '';
}

export function exportHistoryCsv(history = []) {
  const headers = [
    'timestamp',
    'scenario_id',
    'scenario_name',
    'language',
    'difficulty',
    'engine_mode',
    'outcome',
    'rounds_played',
    'avg_boundary_score',
    'avg_response_latency_ms',
    'final_villain_hp',
    'final_user_mp',
    'title_badge',
  ];

  const rows = history.map((rec) => [
    rec.createdAt || '',
    rec.scenarioId || '',
    rec.scenarioName || '',
    rec.lang === 'zh-HK' ? 'Hong Kong Cantonese' : 'Mandarin',
    `Lv.${rec.difficulty || 2}`,
    rec.engineMode || rec.coachSource || 'offline',
    rec.outcome || '',
    Array.isArray(rec.turns) ? rec.turns.length : 0,
    rec.avgScore ?? 0,
    resolveAvgLatencyMs(rec),
    rec.finalVillainHp ?? 0,
    rec.finalUserMp ?? 0,
    rec.titleBadge?.name || '',
  ]);

  const csvBody = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const stamp = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const filename = `MindPunch_Playtest_Metrics_${stamp.getFullYear()}${pad(stamp.getMonth() + 1)}${pad(
    stamp.getDate()
  )}_${pad(stamp.getHours())}${pad(stamp.getMinutes())}.csv`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);

  return filename;
}
