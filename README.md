# EasyEnglish 轻松学英语 🐼

A phone-first English learning game for Chinese speakers, built around everyday sentences a busy
parent uses every day. It is plain HTML, CSS and JavaScript, with no build step and no server code.

## 功能 Features

- **8 个生活场景，96 句实用英语**：购物、家居生活、厨房、学校、公交和火车、坐飞机、照顾孩子、邻里社区。
- **每句都有中文翻译**，可以一键隐藏，自己先猜意思。
- **同颜色 = 同意思**：英文单词和对应的中文词语用同一种颜色标出。
- **🔊 朗读 / 🐢 慢读**：用手机自带的语音朗读整句，读到哪个词就高亮哪个词。
- **音标 IPA**：每个单词下面都有音标，可以隐藏。
- **点单词看详解**：图片、词性、音标、发音按钮、在这句话里的意思、记忆小窍门、例句。
- **🎤 跟读打分**（Chrome / Safari 支持语音识别时）。
- **4 种小游戏**：听音选意思、连词成句、看中文选英文、看图猜单词，还有大混合挑战。
- **鼓励机制**：星星、连续学习天数、每日目标、奖章、彩带动画、熊猫老师。
- **设置**：字体大小（标准 / 大 / 特大）、美式 / 英式口音、朗读速度。
- 学习记录保存在手机本地；支持“添加到主屏幕”和离线使用。

## 怎么打开 How to open it on a phone

Turn on GitHub Pages: in the repository, go to **Settings → Pages**, set **Source** to
"Deploy from a branch", then choose branch `main` and folder `/ (root)`. The app will then be at
`https://zappyqiang.github.io/EasyEnglish/`. Open that link on the phone, and use the browser's
**Add to Home Screen** option to get an app icon.

To try it on a computer, serve the folder with any static server, for example
`python3 -m http.server`, and open `http://localhost:8000`.

## 加句子 Adding sentences

Sentences live in `data/lessons.js`. Mark words that share a meaning with the same `^n` number (1-6)
on both sides:

```js
["How^1 much^1 is this^2 bag^3 ?", "这个^2 包^3 多少钱^1 ？", "问价格最常用的一句。"]
```

Word explanations, pictures (emoji) and memory tips are in `data/words.js`. After adding new words,
regenerate the IPA file from the CMU Pronouncing Dictionary:

```bash
curl -sSLo cmudict.dict https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict
python3 tools/build_ipa.py cmudict.dict
```

When files change, bump `VERSION` in `sw.js` so phones pick up the new version.

## Files

| Path | What it is |
|---|---|
| `index.html`, `css/style.css`, `js/app.js` | The app |
| `data/lessons.js` | Topics and sentences with colour matching |
| `data/words.js` | Word meanings, pictures and memory tips |
| `data/ipa.js` | Generated IPA (American) for every word |
| `tools/build_ipa.py` | Builds `data/ipa.js` |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline use and home-screen install |
