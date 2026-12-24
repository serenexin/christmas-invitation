# 圣诞邀请卡

一张像礼物一样打开的圣诞派对邀请卡:朋友点一下蝴蝶结,信封伴着音乐打开,然后在同一张清单上写下想吃的东西。

[English](README.md)

![邀请卡打开的样子](docs/opening.gif)

## 你会得到什么

- **一份要拆的礼物。** 手绘风的信封加蝴蝶结。点一下:金光、信封打开、音乐响起。
- **派对资讯。** 日期、时间、地点、倒数计时、dress code、地图按钮。
- **一张共用清单。** 一开始列出主人已经有的东西,朋友打一个字、按 Add 就加上去。不用注册,不用写名字。
- **可以玩的小东西。** 会躲开手指或滑鼠的雪、每点一下都有的火花、一棵可以装饰的圣诞树。
- **只有主人看得到的页面。** 朋友要的东西变成一张购物清单,按「Mark bought」,朋友就看到已买的勾。

## 适不适合我

- **适合:** 你要办派对,想发一条链接给朋友。
- 它是照 **火锅派对** 写的。别种派对请改 `index.html` 里的文字(或叫你的 AI 改)。
- **老实讲的限制:** 共用清单需要一个地方存朋友写的东西,这个项目用 Vercel(有免费方案)。不接的话,页面照样能打开、能玩,只是清单不会共用。

## 改成你的派对

派对的资料全部在 `app.js` 最上面:

```js
const EVENT = {
  title: 'Christmas Hot Pot Night',
  host: 'Alex',
  date: '2030-12-25T18:00:00+00:00',
  dateLabel: 'Wednesday, 25 December 2030',
  timeLabel: '6:00 PM',
  venue: '12 Snowflake Lane',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=12+Snowflake+Lane',
};
```

- **已经有的食材:** `lib/menu.js` 里的 `HAVE`。
- **汤底、dress code、每段标题:** `index.html` 里的文字。
- **音乐:** `audio/jingle-bells-calm.mp3` 会循环播。想加一段开幕曲,把你自己的档放在 `audio/opening.mp3`,它会先播,播完接这首。
- **图画:** `img/` 里的五张图,换掉任何一张都可以,档名保持一样。

## 放上网(大约 10 分钟)

1. 先复制一份:在这个页面按 **Fork**。
2. 到 [vercel.com](https://vercel.com) 登入,按 **Add New Project**,选你复制的那一份。
3. 在项目里打开 **Storage**,建一个 **Blob** store,选 **Private**,接到这个项目。
4. 在 **Settings → Environment Variables** 加一个 `HOST_KEY`,值是你自己想的一串长密码。
5. 按 Deploy。Vercel 给你的网址就是你的邀请卡。
6. 你的主人页是 `https://你的网址/host.html#key=你的HOST_KEY`。这条链接自己留着。

## 先在电脑上试

需要 [Node.js](https://nodejs.org) 22 或更新的版本。

```bash
npm install
```

```bash
HOST_KEY=test npm run dev
```

打开 `http://localhost:4173`。主人页是 `http://localhost:4173/host.html#key=test`。朋友写的东西存在 `.data` 资料夹。

## 或者直接交给你的 AI

把这段贴给 Claude Code、Codex 或任何会写程式的 AI:

```text
Clone https://github.com/serenexin/christmas-invitation. Change the EVENT block in app.js to my party: [host name, date, time, place]. Change the HAVE list in lib/menu.js to what I already have: [items]. Run it locally so I can look, then walk me through putting it on Vercel with a private Blob store and a HOST_KEY.
```

## 常见问题

- **手机没有声音?** 手机要先点一下才准播声音。音乐在点开信封那一下开始。右下角的圆形按钮可以停、可以再播。
- **朋友看得到是谁写的吗?** 看不到,清单只显示东西。
- **别人可以乱按「已买」吗?** 只有拿到主人链接的人可以。
- **朋友写的东西安全吗?** 存在你自己的 private Vercel Blob store,主人页只认你的钥匙。

## 致谢

- 音乐:Kevin MacLeod 的 "Jingle Bells Calm"(incompetech.com),CC BY 4.0 授权。
- 字体:Cormorant Garamond、Pinyon Script、Caveat,来自 Google Fonts。
- 图画:为这个项目用 AI 画图工具做的,可以自由使用。

## 授权

MIT,见 [LICENSE](LICENSE)。音乐照上面它自己的授权。
