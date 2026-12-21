// 原生 HTML5 Canvas 2D 高清赛博战报卡片导出器 (1080 × 1350 PNG)
// 零第三方截图依赖，规避 html2canvas 的样式兼容与字体错位问题

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const chars = Array.from(text || '');
  const lines = [];
  let line = '';
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function exportReportCardPng(report) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. 深空背景
  ctx.fillStyle = '#0B0F19';
  ctx.fillRect(0, 0, width, height);

  // 霓虹径向光晕
  const g1 = ctx.createRadialGradient(180, 140, 20, 180, 140, 520);
  g1.addColorStop(0, 'rgba(0, 229, 255, 0.22)');
  g1.addColorStop(1, 'rgba(0, 229, 255, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, width, height);

  const g2 = ctx.createRadialGradient(900, 260, 20, 900, 260, 520);
  g2.addColorStop(0, 'rgba(255, 59, 92, 0.20)');
  g2.addColorStop(1, 'rgba(255, 59, 92, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, width, height);

  // 实验室网格
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 外边框
  drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 28);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const fontSans = '"Noto Sans SC", "Noto Sans HK", "Microsoft YaHei", system-ui, sans-serif';
  const fontMono = '"JetBrains Mono", "Consolas", monospace';
  const isHK = report.lang === 'zh-HK';

  // 2. 顶部标识栏
  ctx.fillStyle = '#00E5FF';
  ctx.font = `700 22px ${fontMono}`;
  ctx.fillText('MINDPUNCH AI // STRESS-INOCULATION LAB', 82, 108);

  const dateStr = new Date(report.createdAt || Date.now()).toISOString().slice(0, 10);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 20px ${fontMono}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${dateStr}  |  LV.${report.difficulty}`, width - 82, 108);
  ctx.textAlign = 'left';

  // 结局徽章
  const outcomeColor =
    report.outcome === 'victory' ? '#22E58B' : report.outcome === 'overwhelmed' ? '#FF3B5C' : '#00E5FF';
  const outcomeText =
    report.outcome === 'victory'
      ? isHK ? 'VICTORY · 成功破防' : 'VICTORY · 成功击破'
      : report.outcome === 'overwhelmed'
      ? isHK ? 'OVERWHELMED · 防線爆煲' : 'OVERWHELMED · 防线过载'
      : isHK ? 'INOCULATED · 完成壓測' : 'INOCULATED · 完成压测';

  drawRoundedRect(ctx, 82, 144, 340, 44, 22);
  ctx.fillStyle = `${outcomeColor}24`;
  ctx.fill();
  ctx.strokeStyle = outcomeColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = outcomeColor;
  ctx.font = `700 20px ${fontSans}`;
  ctx.fillText(outcomeText, 106, 173);

  // 场景名
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `900 54px ${fontSans}`;
  ctx.fillText(report.scenarioName, 82, 260);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 24px ${fontMono}`;
  ctx.fillText(`VS. ${String(report.scenarioEnName || '').toUpperCase()}`, 82, 300);

  // 3. 核心称号 + 分数环卡片
  drawRoundedRect(ctx, 82, 342, width - 164, 250, 24);
  ctx.fillStyle = 'rgba(18, 25, 43, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 左侧称号
  const badgeColor = report.titleBadge?.color || '#00E5FF';
  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 20px ${fontSans}`;
  ctx.fillText(isHK ? '獲得實驗稱號' : '获得实验称号', 124, 398);

  ctx.fillStyle = badgeColor;
  ctx.font = `700 18px ${fontMono}`;
  ctx.fillText(`[ ${report.titleBadge?.tier || 'S-RANK'} ]`, 270, 398);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 44px ${fontSans}`;
  ctx.fillText(report.titleBadge?.name || '边界大师', 124, 462);

  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 20px ${fontMono}`;
  ctx.fillText(report.titleBadge?.en || '', 124, 498);

  // HP / MP 小数据
  ctx.fillStyle = '#FF3B5C';
  ctx.font = `700 22px ${fontMono}`;
  ctx.fillText(`VILLAIN HP: ${report.finalVillainHp}`, 124, 550);
  ctx.fillStyle = '#00E5FF';
  ctx.fillText(`USER MP: ${report.finalUserMp}`, 370, 550);

  // 右侧环形分盘
  const cx = 842;
  const cy = 467;
  const radius = 82;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 16;
  ctx.stroke();

  const pct = Math.max(0, Math.min(100, report.avgScore || 0)) / 100;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
  ctx.strokeStyle = badgeColor;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 50px ${fontMono}`;
  ctx.textAlign = 'center';
  ctx.fillText(String(report.avgScore || 0), cx, cy + 12);
  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 16px ${fontSans}`;
  ctx.fillText(isHK ? '平均邊界分' : '平均边界分', cx, cy + 40);
  ctx.textAlign = 'left';

  // 4. 逐回合分数条
  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 26px ${fontSans}`;
  ctx.fillText(isHK ? '逐回合邊界得分軌跡' : '逐回合边界得分轨迹', 82, 650);

  const turns = report.turns || [];
  let barY = 684;
  turns.slice(0, 5).forEach((turn, idx) => {
    const score = Math.max(0, Math.min(100, turn.boundaryScore || 0));
    ctx.fillStyle = '#94A3B8';
    ctx.font = `700 20px ${fontMono}`;
    ctx.fillText(`R${idx + 1}`, 82, barY + 24);

    // 轨道
    drawRoundedRect(ctx, 132, barY + 4, 680, 26, 13);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.fill();

    // 进度
    const fillW = Math.max(24, (680 * score) / 100);
    drawRoundedRect(ctx, 132, barY + 4, fillW, 26, 13);
    ctx.fillStyle = score >= 75 ? '#00E5FF' : score >= 50 ? '#FFB800' : '#FF3B5C';
    ctx.fill();

    // 分值
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `700 22px ${fontMono}`;
    ctx.fillText(`${score}`, 832, barY + 24);

    // 战术简称
    ctx.fillStyle = '#94A3B8';
    ctx.font = `500 18px ${fontMono}`;
    ctx.textAlign = 'right';
    ctx.fillText(String(turn.tactic || '').slice(0, 14), width - 82, barY + 24);
    ctx.textAlign = 'left';

    barY += 48;
  });

  // 5. 临床风格诊断框
  drawRoundedRect(ctx, 82, 954, width - 164, 180, 20);
  ctx.fillStyle = 'rgba(18, 25, 43, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#00E5FF';
  ctx.font = `700 22px ${fontSans}`;
  ctx.fillText(isHK ? '臨床風格診斷摘要' : '临床风格诊断摘要', 114, 998);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = `400 22px ${fontSans}`;
  const diagLines = wrapText(ctx, report.diagnosis || '', width - 228).slice(0, 3);
  diagLines.forEach((line, i) => {
    ctx.fillText(line, 114, 1040 + i * 34);
  });

  // 6. 精选反击金句
  const cardsList = report.counterCards || report.scripts || [];
  const bestScript = cardsList[1] || cardsList[0];
  if (bestScript) {
    const lineText = bestScript.line || bestScript.content || '';
    ctx.fillStyle = '#FFB800';
    ctx.font = `700 20px ${fontSans}`;
    ctx.fillText(isHK ? '推薦護身反擊句：' : '推荐护身反击句：', 82, 1184);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `500 20px ${fontSans}`;
    const sLines = wrapText(ctx, `“${lineText}”`, width - 164).slice(0, 2);
    sLines.forEach((line, i) => {
      ctx.fillText(line, 82, 1218 + i * 30);
    });
  }

  // 7. 底部免责声明
  ctx.fillStyle = '#64748B';
  ctx.font = `500 16px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    'Simulated resilience training tool only. Not a substitute for professional medical or psychological diagnosis.',
    width / 2,
    height - 62
  );

  // 触发下载
  const filename = `MindPunch_Report_${report.scenarioId}_${Date.now()}.png`;
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        resolve(filename);
      } else {
        const dataUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        a.click();
        resolve(filename);
      }
    }, 'image/png');
  });
}
