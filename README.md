# Christmas Invitation

A Christmas party invitation that opens like a gift: guests tap the bow, the envelope opens with music, and they add what they want to eat to one shared list.

[中文说明](README.zh-CN.md)

![The invitation opening](docs/opening.gif)

## What you get

- **A gift to open.** A painted envelope with a ribbon bow. One tap: gold light, the flaps open, music starts.
- **The details.** Date, time, place, a live countdown, dress code, a map button.
- **One shared list.** It starts with what the host already has. Guests type one item and tap Add. No sign up, no name.
- **Things to play with.** Snow that moves away from your finger or mouse, sparkles on every tap, a tree to decorate.
- **A private host page.** Everything guests asked for, as a shopping list. Tap "Mark bought" and guests see the tick.

## Is this for me

- **Yes** if you are hosting a party and want one link to send to friends.
- It is written for a **hot pot night**. For another kind of party, change the words in `index.html` (or ask your AI to).
- **The honest limit:** the shared list needs a place to store what guests write. This project uses Vercel, which has a free plan. Without it, the page still opens and plays, but the list is not shared.

## Make it yours

Everything about your party is at the top of `app.js`:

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

- **What you already have:** the `HAVE` list in `lib/menu.js`.
- **Soups, dress code, section titles:** plain text in `index.html`.
- **Music:** `audio/jingle-bells-calm.mp3` plays on a loop. To add an opening fanfare, put your own file at `audio/opening.mp3`; it plays first, then the song takes over.
- **Paintings:** the five images in `img/`. Swap any of them, keep the file names.

## Put it online (about 10 minutes)

1. Make your own copy: click **Fork** on this page.
2. Go to [vercel.com](https://vercel.com), sign in, choose **Add New Project** and pick your copy.
3. In the project, open **Storage**, create a **Blob** store, choose **Private**, and connect it to the project.
4. In **Settings → Environment Variables**, add `HOST_KEY` with a long password of your own.
5. Deploy. Your invitation is at the address Vercel gives you.
6. Your host page is `https://YOUR-ADDRESS/host.html#key=YOUR_HOST_KEY`. Keep that link to yourself.

## Try it on your computer first

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
HOST_KEY=test npm run dev
```

Open `http://localhost:4173`. The host page is `http://localhost:4173/host.html#key=test`. Guest entries are saved in a `.data` folder.

## Or hand it to your AI

Paste this to Claude Code, Codex or any coding assistant:

```text
Clone https://github.com/serenexin/christmas-invitation. Change the EVENT block in app.js to my party: [host name, date, time, place]. Change the HAVE list in lib/menu.js to what I already have: [items]. Run it locally so I can look, then walk me through putting it on Vercel with a private Blob store and a HOST_KEY.
```

## Questions

- **No sound on a phone?** Phones only allow sound after a tap. The music starts with the tap that opens the envelope. The round button at the bottom right stops and restarts it.
- **Can guests see who wrote what?** No. The list shows items only.
- **Can someone else mark things bought?** Only someone with your host link.
- **Is guest data safe?** It is stored in your own private Vercel Blob store. The host page answers only with your key.

## Credits

- Music: "Jingle Bells Calm" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0.
- Fonts: Cormorant Garamond, Pinyon Script and Caveat, from Google Fonts.
- Paintings: made with an AI image tool for this project. Use them freely.

## License

MIT. See [LICENSE](LICENSE). The music keeps its own licence, above.
