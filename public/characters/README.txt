# MindPunch AI — 可选真实角色立绘目录规范

若要替换默认的赛博动画 SVG 角色卡，请按以下路径放置 `.jpg` 立绘文件：

public/characters/
  boss/
    smug.jpg
    cold.jpg
    angry.jpg
    shocked.jpg
  relative/
    smug.jpg
    cold.jpg
    angry.jpg
    shocked.jpg
  client/
    smug.jpg
    cold.jpg
    angry.jpg
    shocked.jpg

说明：
- 若某张 `.jpg` 不存在或加载失败，前端会自动无痕降级渲染定制的动态 SVG 情绪角色卡，绝不会出现破损图片图标。
- 推荐尺寸：4:5 竖版或 1:1 正方形，高对比度赛博棚拍风格。
