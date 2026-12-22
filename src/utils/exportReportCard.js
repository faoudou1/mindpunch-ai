// 原生 HTML5 Canvas 2D 香港档案风战报卡片导出器 (1080 × 1350 PNG)
// 编辑粗野主义配色：新闻纸底 #F6F1E7、纯白卡面 #FFFFFF、浓墨黑边 #141414、硬偏移阴影

import { getOutcomeTheme, getScenarioTheme, getScoreColor } from './editorialTheme.js';

function drawHardRect(ctx, x, y, w, h, fill = '#FFFFFF', shadowOffset = 6) {
  if (shadowOffset > 0) {
    ctx.fillStyle = '#141414';
    ctx.fillRect(x + shadowOffset, y + shadowOffset, w, h);
  }
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
}

function drawSegmentedBar(ctx, x, y, w, h, score) {
  const segments = 10;
  const clamped = Math.max(0, Math.min(100, score));
  const filled = Math.ceil((clamped / 100) * segments);
  const segW = w / segments;
  const color = getScoreColor(clamped);

  ctx.fillStyle = '#EDE6D6';
  ctx.fillRect(x, y, w, h);

  for (let i = 0; i < segments; i += 1) {
    if (i < filled && clamped > 0) {
      ctx.fillStyle = color;
      ctx.fillRect(x + i * segW, y, segW, h);
    }
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + i * segW, y, segW, h);
  }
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

  const fontSans = '"Noto Sans SC", "Noto Sans HK", "Microsoft YaHei", system-ui, sans-serif';
  const fontMono = '"JetBrains Mono", "Consolas", monospace';
  const isHK = report.lang === 'zh-HK';
  const scTheme = getScenarioTheme(report.scenarioId);
  const outTheme = getOutcomeTheme(report.outcome);

  // 1. 温润新闻纸底色 + 细腻网点纹理
  ctx.fillStyle = '#F6F1E7';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(20, 20, 20, 0.09)';
  for (let x = 24; x < width; x += 28) {
    for (let y = 24; y < height; y += 28) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // 外层档案粗黑框
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // 顶部纯黑刊头条
  ctx.fillStyle = '#141414';
  ctx.fillRect(36, 36, width - 72, 68);

  ctx.fillStyle = '#FFFDF7';
  ctx.font = `800 22px ${fontMono}`;
  ctx.fillText('FORM MP-2026 // MINDPUNCH AI ASSESSMENT DOSSIER', 70, 78);

  const dateStr = new Date(report.createdAt || Date.now()).toISOString().slice(0, 10);
  ctx.fillStyle = '#F5B700';
  ctx.font = `800 20px ${fontMono}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${scTheme.caseCode} · ${dateStr} · LV.${report.difficulty}`, width - 70, 78);
  ctx.textAlign = 'left';

  // 2. 结局橡皮图章 + 场景大标题
  const outcomeText =
    report.outcome === 'victory'
      ? isHK ? 'CASE CLOSED · 成功破防' : 'CASE CLOSED · 成功击破'
      : report.outcome === 'overwhelmed'
      ? isHK ? 'ALERT · 防線爆煲' : 'ALERT · 防线过载'
      : isHK ? 'ARCHIVED · 完成壓測' : 'ARCHIVED · 完成压测';

  ctx.save();
  ctx.translate(76, 140);
  ctx.rotate(-0.025);
  ctx.fillStyle = '#141414';
  ctx.fillRect(4, 4, 370, 48);
  ctx.fillStyle = outTheme.bg;
  ctx.fillRect(0, 0, 370, 48);
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(0, 0, 370, 48);
  ctx.fillStyle = outTheme.fg;
  ctx.font = `800 21px ${fontSans}`;
  ctx.fillText(outcomeText, 22, 32);
  ctx.restore();

  // 右侧纯色场景标牌
  ctx.fillStyle = scTheme.accent;
  ctx.fillRect(width - 250, 138, 174, 48);
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(width - 250, 138, 174, 48);
  ctx.fillStyle = scTheme.onAccent;
  ctx.font = `800 18px ${fontMono}`;
  ctx.textAlign = 'center';
  ctx.fillText(scTheme.caseCode, width - 163, 169);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#141414';
  ctx.font = `900 58px ${fontSans}`;
  ctx.fillText(report.scenarioName, 76, 266);

  ctx.fillStyle = 'rgba(20, 20, 20, 0.65)';
  ctx.font = `700 22px ${fontMono}`;
  ctx.fillText(`SUBJECT VS. ${String(report.scenarioEnName || '').toUpperCase()}`, 76, 304);

  // 3. 称号与分数卡片
  drawHardRect(ctx, 76, 336, width - 152, 232, '#FFFDF7', 8);

  ctx.fillStyle = 'rgba(20, 20, 20, 0.65)';
  ctx.font = `700 18px ${fontSans}`;
  ctx.fillText(isHK ? '獲得實驗稱號' : '获得实验称号', 112, 386);

  ctx.fillStyle = '#141414';
  ctx.fillRect(244, 362, 132, 32);
  ctx.fillStyle = '#F5B700';
  ctx.font = `800 16px ${fontMono}`;
  ctx.textAlign = 'center';
  ctx.fillText(report.titleBadge?.tier || 'S-RANK', 310, 384);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#141414';
  ctx.font = `900 44px ${fontSans}`;
  ctx.fillText(report.titleBadge?.name || '边界大师', 112, 450);

  ctx.fillStyle = 'rgba(20, 20, 20, 0.62)';
  ctx.font = `700 19px ${fontMono}`;
  ctx.fillText(String(report.titleBadge?.en || '').toUpperCase(), 112, 486);

  ctx.fillStyle = '#D9381E';
  ctx.font = `800 21px ${fontMono}`;
  ctx.fillText(`VILLAIN HP: ${report.finalVillainHp}`, 112, 536);
  ctx.fillStyle = '#0F6A4F';
  ctx.fillText(`USER MP: ${report.finalUserMp}`, 356, 536);

  // 右侧总分方块
  drawHardRect(ctx, 756, 366, 208, 172, '#FFFFFF', 5);
  ctx.fillStyle = 'rgba(20, 20, 20, 0.65)';
  ctx.font = `800 16px ${fontMono}`;
  ctx.textAlign = 'center';
  ctx.fillText(isHK ? 'AVG SCORE' : 'AVG SCORE', 860, 404);

  const avgColor = getScoreColor(report.avgScore || 0);
  ctx.fillStyle = avgColor;
  ctx.font = `900 66px ${fontMono}`;
  ctx.fillText(String(report.avgScore || 0), 860, 474);

  drawSegmentedBar(ctx, 784, 496, 152, 22, report.avgScore || 0);
  ctx.textAlign = 'left';

  // 4. 逐回合分数表
  drawHardRect(ctx, 76, 608, width - 152, 290, '#FFFFFF', 8);
  ctx.fillStyle = '#F5B700';
  ctx.fillRect(76, 608, width - 152, 46);
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 4;
  ctx.strokeRect(76, 608, width - 152, 46);

  ctx.fillStyle = '#141414';
  ctx.font = `900 22px ${fontSans}`;
  ctx.fillText(isHK ? 'SEC 02 · 逐回合邊界得分表' : 'SEC 02 · 逐回合边界得分表', 104, 639);

  const turns = report.turns || [];
  let rowY = 674;
  turns.slice(0, 5).forEach((turn, idx) => {
    const score = Math.max(0, Math.min(100, turn.boundaryScore || 0));
    ctx.fillStyle = '#141414';
    ctx.font = `800 20px ${fontMono}`;
    ctx.fillText(`R${idx + 1}`, 104, rowY + 22);

    ctx.fillStyle = '#141414';
    ctx.font = `700 18px ${fontMono}`;
    ctx.fillText(String(turn.tactic || '').slice(0, 18), 160, rowY + 22);

    drawSegmentedBar(ctx, 460, rowY + 3, 390, 22, score);

    ctx.fillStyle = getScoreColor(score);
    ctx.font = `900 24px ${fontMono}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${score}`, width - 108, rowY + 24);
    ctx.textAlign = 'left';

    rowY += 42;
  });

  // 5. 临床风格诊断框
  drawHardRect(ctx, 76, 938, width - 152, 186, '#FFFDF7', 8);
  ctx.fillStyle = '#0F6A4F';
  ctx.fillRect(76, 938, width - 152, 44);
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 4;
  ctx.strokeRect(76, 938, width - 152, 44);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 21px ${fontSans}`;
  ctx.fillText(isHK ? 'SEC 01 · 臨床風格診斷摘要' : 'SEC 01 · 临床风格诊断摘要', 104, 968);

  ctx.fillStyle = '#141414';
  ctx.font = `500 22px ${fontSans}`;
  const diagLines = wrapText(ctx, report.diagnosis || '', width - 216).slice(0, 3);
  diagLines.forEach((line, i) => {
    ctx.fillText(line, 104, 1024 + i * 34);
  });

  // 6. 精选反击金句
  const cardsList = report.counterCards || report.scripts || [];
  const bestScript = cardsList[1] || cardsList[0];
  if (bestScript) {
    const lineText = bestScript.line || bestScript.content || '';
    drawHardRect(ctx, 76, 1158, width - 152, 104, '#FEF5D6', 5);
    ctx.fillStyle = '#D9381E';
    ctx.font = `900 18px ${fontMono}`;
    ctx.fillText(isHK ? 'RX · 推薦護身反擊句：' : 'RX · 推荐护身反击句：', 104, 1192);
    ctx.fillStyle = '#141414';
    ctx.font = `600 19px ${fontSans}`;
    const sLines = wrapText(ctx, `“${lineText}”`, width - 216).slice(0, 2);
    sLines.forEach((line, i) => {
      ctx.fillText(line, 104, 1222 + i * 26);
    });
  }

  // 7. 底部免责声明
  ctx.fillStyle = 'rgba(20, 20, 20, 0.72)';
  ctx.font = `600 16px ${fontSans}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    'Simulated resilience training tool only. Not a substitute for professional medical or psychological diagnosis.',
    width / 2,
    height - 54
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
