# QuickCart style guide

How QuickCart looks, moves and talks, with the exact values. Read parts 1 to 9 before you design anything.
The code has the last word: `frontend/src/App.css` holds the colours, the type and the shared parts.

## 1. The idea

**A shopping street at night.** You walk past lit windows, go in through the door, and inside the shop it's bright.
Everything on the site is something you'd find in or on that shop:

| On the site | In the shop |
| --- | --- |
| Home page | The street outside: five lit windows and an open door |
| Section page | Shelves with a photo label for every department, and one thing put in front |
| End of a list | The sign to the next department |
| Price | A yellow tag with a hole for the string |
| Cart, checkout, order | A till receipt on the green counter |
| Paid order | A rubber stamp, slightly crooked |
| Empty cart, no orders, page not found, order placed | The dark outside wall at night, with one sign on it |
| Title of a page | The sign of that shop, so every page has a different one |
| Your orders | The green wall of the account page. Each order hangs on a rail from the shop to the door, at the stop it has reached |
| Your account | Behind the counter: a green wall in the afternoon sun, and what's yours hangs on a rail |
| Sign-in and every small form | A real place of its own (`layout/Place.js`), with the form written on its wall |
| About | One window taken apart, layer by layer |
| Contact | The door, with its "Come in" sign, and someone saying hello |
| Loading | The logo's price tag sliding round its ring |
| Footer | The whole shopfront at night, with the logo as its lit sign |

Before you add something new, ask: **what would this be in a real shop?** A good answer gives the page its one
big moment. Without a good answer, keep the part plain and quiet.

## 2. What a page needs

1. **One big moment**, at the top, that fills the screen or a full half of it: a picture, a counter, a wall.
2. **One huge title, made as a sign that fits only this page** (part 4). Short, in plain words.
3. **Then calm.** Rows with thin ink lines, wide empty space, body text at a normal size.
4. **One thing that moves**, and only because it means something.
5. **An end that touches the footer.** A dark or green page runs straight into it, with no pale gap.

The test: cover the logo. Someone should still know it's this shop, and which page it is.

## 3. Colours

| Name | Value | Used for |
| --- | --- | --- |
| `--bg` | `#f6f7f7` | The page: cool white paper, never cream |
| `--panel` | `#ffffff` | Fields, receipts, photos from elsewhere |
| `--raised` | `#e9ecec` | Pointing at quiet things; the space where a photo will load |
| `--line` | `#d9dddd` | Soft lines between facts |
| `--line-strong` | `#7b8488` | Field borders, the dashed lines on a receipt |
| `--text` | `#14171c` | Ink: text, buttons, the lines between big rows |
| `--soft` | `#555e65` | Second-level text |
| `--night` | `#0b0f16` | Behind the street, and the footer |
| `--green` | `#12503d` | The shopfront: the counter, a button you point at, the focus ring |
| `--tag` | `#ffd60a` | Price tags, the chosen one, the row you point at |
| `--good`, `--bad` | `#17714a`, `#b3261e` | Paid and delivered; errors |
| Lit letters | `#fffdf6` | Text on night and on pictures. Its second level is `#b9c0c4` |

Contrast on paper: ink 16.7, soft 6.2, green 8.7. Ink on yellow 12.7. Lit letters on night 18.9, on green 9.2.
The least allowed is 4.5 for text and 3 for large text and borders of fields.

- **Yellow means one of three things:** a price, the chosen one, or what you're pointing at. Never decoration. Text on it is always ink.
- **Green is the building.** It's a surface (the counter) or an answer (a button you point at), not a text colour.
- **The page is paper and ink.** All other colour comes from the photos.
- **Gradients** only darken a picture so that words on it can be read.
- **There's no dark theme.** Outside is night, inside is bright. While a dark scene runs behind the header, set
  `data-night` on `<html>` and take it off when the scene has gone: the header turns see-through with lit letters.

## 4. Type

One family does everything: **Archivo**, a variable font with a weight and a **width** axis
(`@fontsource-variable/archivo/standard.css`, free licence). Big means narrow and heavy; small means normal width.
Set the width with `font-stretch`.

| Use | Size | Weight | Width | Line height | Spacing |
| --- | --- | --- | --- | --- | --- |
| Page title, `.shopTitle` | each sign says its own in `layout/Title.css`, 5 to 10% of the screen's width | 820 | 78% | 0.9 | -0.028em |
| Name of a product | `clamp(3.1rem, 5.6vw, 5.4rem)` | 840 | 66% | 0.88 | none |
| Names in big rows | `clamp(2.5rem, 5.8vw, 5.2rem)` | 820 | 66% | 0.95 | -0.015em |
| Section title, `h2` | `clamp(2.4rem, 5.4vw, 4.6rem)` | 780 to 820 | 68 to 74% | 0.9 to 0.98 | -0.012em |
| A thing's name in a list | `clamp(1.7rem, 2.6vw, 2.5rem)` | 800 | 70% | 0.95 | -0.012em |
| Price tag | 1rem to 1.5rem | 720 | 88% | 1.3 | none |
| Lead text | 1.15rem, at most 50 letters wide | 400 | 100% | 1.55 | none |
| Body | 1rem (16px) | 400 | 100% | 1.55 | none |
| Links, buttons | 1rem | 560 to 640 | 100% | 1.55 | none |
| Labels of the picture tabs | 0.88rem | 560, chosen 700 | 100% | 1.35 | none |

- **Sentence case everywhere.** Capitals only where the real thing has them: station board, lit letters, stencil, stamp,
  bank card, keys. The words in the code stay in sentence case. The shop's name is written QuickCart.
- **No small label above a title**, no letters pulled apart, no italics, no second font.
- Titles get `text-wrap: balance` and a width in `ch` (8 to 15), so they break where you'd pause.
- Numbers in columns and prices use `font-variant-numeric: tabular-nums`. Money goes through `rupees()`.

### Every page has its own sign

On a street no two shops have the same sign. So the title of a page is a sign too, and **two kinds of page never share
one**. `<Title look="board">Your orders</Title>` makes it. All of them are in `layout/Title.js` and `layout/Title.css`.

| `look` | Page | The sign |
| --- | --- | --- |
| `block` | A section, everything, search results | Thick letters. Their edge has the colour of that section's photos (`edgeOf` in `utils/catalog.js`), and a price tag says how many things there are |
| `cart` | Basket, empty basket | "Your" pushes a yellow trolley with "basket" in it, the one from the logo |
| `board` | Orders | A station board. Its letters flip over until they're right, and the number is yellow |
| `wall` | Account | Cream letters in front of the green wall. Their shadow turns away from the pointer |
| `lit` | Collections, page not found | Lit capitals that switch on word by word. On the page that doesn't exist, the last word goes out for a moment |
| `neon` | Order placed | A thin green neon tube |
| `bubble` | Contact | A yellow speech bubble whose letters wave |
| A picture, no `look` | About | Letters on the roof of the open shop, while a crane lowers the full stop |
| `packed`, `moving`, `stamped` | One order: being packed, on its way, delivered | Stencil on a cardboard box, letters in a hurry, a worn stamp |
| `label`, `checked`, `card` | Checkout: address, check, pay | A parcel label, a yellow marker, a bank card |
| `paper` | Saved | Letters cut out of coloured paper. They swing when you brush past |
| A picture, no `look` | Sign in, new here, forgotten password, new password, change password, edit profile | A place each: the shop's door with its sign, keys with a tag, a lock, a keyboard, a staff badge (`layout/Place.js`) |
| `lens` | Search | A magnifying glass that follows the pointer |

**The open shop (About).** The house stands there with its front taken off. While you scroll, the camera goes into the
shop, the checkout, the account room and the back office, and the other rooms go dark. `OpenShop.js` only picks the room;
CSS moves one picture, so it stays smooth. The rooms and the roof letters are 3D pictures in `public/shop/open`, with a
second set of letters for upright screens. With animations off, the camera is simply there.

The back office is the room behind the shop. Work comes first there, so everything real in a picture is real on the page.
A title is a thing from that work, and again no two pages share one:

| Page | The title, and what's real in it |
| --- | --- |
| Dashboard | A strip from a label maker on painted bricks. The sheet on the cork board shows the last 30 days, the notes count, the clock tells the time in India, and there are as many parcels on the table as orders to pack |
| Orders | The lid of a carton, closed with printed tape |
| One order | The side of its carton: a big shipping label with a barcode that can be scanned (`Barcode.js`, Code 39), and a rubber stamp for paid, sent and delivered |
| Products | Letters on the front of a shelf, with things from the shop on top |
| One product | A photo studio. Its name, kind and price are written on the film slate, its first pictures stand on paper in the product's colour, and the slate claps when it's saved |
| Collections | A letter on each tin of paint |
| One collection | Its own window. The name is typed on the glass, and what's chosen hangs in it |
| Reviews | A panel with a display and five smiley buttons. The display shows the real average, and a button shows the reviews with that many stars |
| People | Name badges on a row of pegs |

The pictures are in `public/shop/office/`. They have blank places for what's real, and the CSS lays it on them in % of the
picture. A title that's only a picture is made by `OfficeTitle.js`, with one shape for wide windows and one for phones.

Under the title come calm rows again, with these rules for the work:

- **What can be changed on the spot is changed on the spot:** a price, the stock, the light in a window.
- What a list shows is in the page's address (`utils/useAddress.js`), so a link or the back button brings the same again.
- A long form keeps what was typed when you go away (`utils/useDraft.js`). A bar at the lower edge says what isn't saved yet,
  and what's still needed (`SaveBar.js`).
- Whatever can be dragged can also be moved with buttons (`MoveButtons.js`).
- A step that can't be undone asks once more, on the same button (`AskTwice.js`). There are no pop-up questions.
- Packing slips are only on the paper, never on the screen (`Slips.js`).

A new kind of page gets a new sign:

- **It says something about this page.** If it would also fit another page, look further.
- It arrives once, in about two seconds, and then it rests. With animations off it's simply there.
- Real text. When the letters are taken apart, the `h1` gets an `aria-label`. Copies for an effect are
  `content: attr(data-word) / ""`, so nobody hears a word twice.
- All its measures in `em`, so one `font-size` makes the whole sign larger or smaller. In a form that size is in `cqw`.
- No reflection and no shadow lying on the floor. We tried: it runs into the text below and looks untidy.

## 5. Space and shape

- Width of a page: `--wide`, at most 1360px, with `--side` free on both sides: 24px, and 18px up to 860px wide.
  Whatever reaches the edge of the screen uses `calc(var(--side) * -1)`, never a number of its own.
- Header height: `--head`, 72px, and 64px up to 860px wide.
- **Corners:** 6px (`--radius`) on photos, fields and panels. Fully round on buttons and the - 1 + control. None on receipts, counters, full-width strips, rows and yellow blocks.
- **Between sections:** 72 to 120px. Inside a section: 24 to 48px. Between cards: 16px. Between a photo and its name: 10 to 12px.
- **Separate with space first, then with a line.** Lists use a 1px ink line above each row. No boxes inside boxes, and no shadows under cards.
- **Grids:** four products in a row on desktop, three up to 1080px, two up to 720px. In a section the first photo is large, in the place of four small ones, and the green sign fills what's left of the last row. A list never ends with a hole. The counter is `minmax(0, 1fr) minmax(380px, 33vw)`. A form page is `1.2fr 1fr`, picture first. A product page is `1.3fr 1fr`, with the photos running off the left edge.
- Pictures go to the edge of the screen, or fill their frame. They don't float in the middle of a page.

## 6. The parts, and where they are

| Part | Where | How it looks and behaves |
| --- | --- | --- |
| Price tag | `.priceTag` in `App.css` | Yellow, pointed on the left, see-through hole. An old price goes in `<s>` |
| Button | `.btn`, `.btn.quiet`, `.btn.light` | Ink, 50px high, fully round. Turns green when pointed at. `.light` is for dark scenes and turns yellow |
| Text link | plain `<a>` | Underlined, `text-underline-offset: 5px`, weight 560 to 640 |
| Picture tabs | `Product/KindTabs.js` | One row. A 4:5 photo, at least 84px wide (76px on phones), with its name on the shelf label below. The chosen label turns yellow. "Everything" is the logo's sign on green |
| Filter buttons | `.filterTools` in `Products.css` | Outlined, fully round, 46px high, on the same line as the title. A pressed one turns yellow |
| Large first photo | `.mosaic` in `Products.css`, `Product/mosaic.js` | The first thing in a section, two columns wide and two rows high |
| Sign to the next | `Product/NextDoor.js` | Green, "Next door" and the next section's name in huge letters, a yellow arrow. It's as wide as the room left in the last row, and its letters follow |
| Product card | `Home/ProductCard.js` | 4:5 photo, tag at the bottom left with a soft shadow (so it also shows on yellow), heart at the top right. Pointing at it shows a second photo. Name and maker underneath, round + button |
| Photo | `Product/ProductPicture.js` | The shop's own photos fill the frame. Any other photo is shown whole on white. A missing one becomes a green card with the logo's sign and the section's name |
| Title | `layout/Title.js` | A sign, different on every page: see part 4. `tag={[4, "thing"]}` adds how many there are |
| Rail | `User/Rail.js`, on the wall from `Profile.css` | For a page that only leads to other pages. Paper tags with a photo hang from a steel rail on cords of different lengths. They swing when the pointer brushes past, and the name turns yellow |
| Big rows | `.ruledList` in `About.css` | Huge name on the left, detail on the right, ink lines between. Pointing at a row turns it yellow and moves the text 22px in |
| Receipt | `Cart/Receipt.js` | White paper from a slot, toothed lower edge, dashed lines, total in heavy letters |
| Counter page | `.counterPage` in `Receipt.css` | Work on the left, green counter with the receipt on the right |
| Steps | `.steps` in `Checkout.css` | Words in a row. Done ones get a tick, the present one a yellow block |
| Wall | `layout/WallNotice.js` | Full-screen dark panelled wall, one large sign (`look`), one sentence, one light button |
| Small form | `layout/Place.js`, `Place.css` | One picture over the whole page: the thing with the title on it at 28% from the left, a calm wall on the right with the form. Scenes: `door`, `keys`, `lock`, `keyboard`, `badge`, made in Blender. Loose parts (the sign, the bow of the lock, the badge) are pictures of the same size, so they fit by themselves and only move by `transform`. Metal is brushed and has rubbed edges, titles in metal are cut in, and things are turned a little so you see how thick they are. Form pages: one column only on an upright screen up to 860px; on a phone held sideways the form stands beside the picture |
| Fields | `User/Fields.js`, `styles/forms.css` | No boxes and no icons: a small label, large type (1.5rem), a 1px line that gets thick where you are. `TextField`, `ChoiceField`, `PhotoField`; `half` puts two side by side, `meter` shows how good a new password is |
| Facts | `.facts` in `Checkout.css` | Label on the left in soft grey, answer on the right, soft lines |
| Loading | `layout/Loader/Loader.js` | The logo's tag runs round its ring. After four seconds it says the shop is waking up |
| Logo, trolley | `layout/Logo.js`, `layout/CartIcon.js` | See part 12 |
| Footer | `layout/Footer/Footer.js` | One full screen at the end of every page: the lit shopfront and the links. The header slides away there, and comes back when you scroll up or tab into it |
| Things that swing | `utils/useSway.js` | Whatever has `data-sway` inside the box swings when the pointer brushes past, and a little when the page scrolls |
| Search sheet | `layout/Finds.js`, `utils/useFinder.js`, `utils/finder.js` | Drops from a search field while you type. The magnifying glass of the search page lies on the row you point at, which is yellow. On a phone it's a part of the page, without the glass |
| Shop window | `Home/ShopWindow.js` | One window from flat pictures standing at their real depth |
| Belt | `Admin/PackLine.js` | The orders that wait longest, as cartons with their things looking out. Marked as sent, a carton closes and rolls away |
| Stock shelf | `Admin/NearlyGone.js` | As many pictures behind each other as there are left, and a place to add what has arrived |
| Photo bars | `Admin/BestSellers.js` | A bar chart whose bars are the products' own pictures, as long as they sold |
| Number to change | `Admin/Amount.js` | Changed right where it stands. Enter saves it, Escape takes it back |
| Colours | `Admin/Colours.js` | Rolls of paper or tins of paint to choose from, or a colour of your own |
| Painted window | `Collection/WindowPicture.js` | For a collection that wasn't photographed. Its wall gets the collection's colour, and photos of its first five things hang in it. A long name is smaller, and on a pale wall it's dark |
| The back office's room | `Admin/Room.css`, `Admin/Clock.js` | A blue brick wall with a board, a clock and a table. The sheet, the notes and the clock are empty in the picture, and the page writes on them. The dashboard uses it, and so does the invitation on the home page (`Home/BackRoom.js`) |
| Yellow tape | `Admin/LookNote.js` | On every page of the back office while somebody only looks around: what they see is made up |
| Name badge | `Admin/PeopleList.js` | Hangs on a band in its own colour, green for people who work here. Press it, and it turns round |

The receipt's teeth, because they're hard to guess:

```css
--teeth: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%;
mask: var(--teeth);
```

## 7. Movement

- One curve for everything that moves: `--ease`, `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Colour changes 0.2 to 0.3s, things that move 0.45s, photos 0.9s.
- **Every movement copies something real:** a tag swings, a receipt prints in steps, a product turns under your finger, things in a window shift as you walk past.
- Move only `transform` and `opacity`. Never animate blur, shadows or sizes. The magnifying glass is the one exception, and it's small.
- A light may flicker when it goes on, at most three times in a second.
- Anything tied to scrolling uses a passive listener and one `requestAnimationFrame`, and writes one transform.
- No fading in of every section, no floating shapes, no moving backgrounds, no cursor effects without a use.
- **Every moving part has a still version** for people who turn animations off (`prefers-reduced-motion`). On the home page that's a row of window photos.

## 8. Photos

They must look like photographs. This matters more than anything else on the site.

- **The set:** one strong colour for the wall and the floor, an arch or a round disc behind, a block or a drum underneath.
- **The light:** one hard sun from the side, with the shadow of a window frame across the wall. Real, dark shadows.
- **The colour of the set works against the product:** a black camera on burnt orange, a gold watch on navy, a blue shoe on coral, green boots on pink.
- **Three photos of each product:** the front, a close-up with a soft background, and another side.
- **Size:** 960 x 1200 (4:5), `.webp` at quality 78, under 110 KB. Turn-arounds are 24 pictures of 640 x 800.
- **From elsewhere:** only with a free licence, on a plain coloured background with hard light, cropped to the same 4:5, under 170 KB. Add a second, closer crop of the same photo. Credit it in `frontend/public/shop/CREDITS.md`.
- **Look at each photo in full size first**, not only as a thumbnail. No brand, no maker's name or emblem on a label, a sole, a hanger or a dial, no face. A small one can be painted out; when in doubt, take another photo.
- **Little copies** of every first photo, 200 x 250, live in `frontend/public/shop/small` under the same name. The picture tabs and small lists use them.
- **The first photo of a section is shown very large,** so put its strongest one first, with `featured` in `backend/seed.js`.
- **Never:** drawings or icons instead of a product, cut-outs with a fake shadow, plastic-looking 3D, stock photos of people in offices.

Set colours to start from: burnt orange `#d9561e`, coral `#ef7a62`, sand `#e6b48f`, mustard `#d99a26`, sun yellow `#f2bd1d`,
olive `#6d7f35`, sage `#93ad86`, emerald `#145a5e`, teal `#1f9a92`, sky `#73b7e4`, navy `#143a52`, cobalt `#3a4fe0`,
violet `#8f7ff0`, wine `#8f2430`, pink `#f08fae`. Neighbours in a row should differ clearly.

## 9. Words

The shop talks like a good shopkeeper: short, warm, a little dry, never selling hard.

| Say | Not |
| --- | --- |
| Go window shopping. | Discover our curated collection |
| Warm in here. Have a look around. | Featured products |
| Nothing in this window. | Error 404 |
| Your cart is empty. | Oops! Looks like your cart is empty :( |
| Take it out | Remove item |
| 24 things | 24 products found |
| On its way. | Order status: Shipped |

- Say what happened and what to do next. An error never says sorry twice and never blames the visitor.
- A button says what it does, and the message after it uses the same word.
- Descriptions of products: two sentences. One says what it is, the other gives a reason to smile or to buy.
- British spelling. No exclamation marks, no emoji, no words like "seamless", "elevate" or "premium".
- It's a demo shop, so never promise a real delivery.

## 10. Phones

- Up to 860px everything becomes one column: the picture first (42% of the screen's height on forms), then the words. The counter goes under the list.
- The first product takes the full width, then two in a row. The picture tabs scroll sideways, with the chosen one rolled into the middle. The menu fills the screen.
- The street keeps its walk: the window sits higher and the greeting stands on the pavement below (`.narrow`).
- Nothing may scroll sideways at 375px, and everything you can press is at least 44px high.

## 11. For everyone

- Every field has a label, every icon button a name, every decorative picture an empty `alt`.
- The focus ring is 2px green, and yellow on dark. Don't remove it.
- What works with a mouse works with the keyboard. Turning a product works with the arrow keys.
- Say "chosen", "done" or "sold out" in words as well, not with colour alone.
- One `h1` on a page, and headings in order.

## 12. The logo

**A price tag hanging on a ring makes the Q, and "Cart" rides in a trolley that the k pushes.** The ring is the one a shop
hangs its tags on, and the tag is the yellow tag that's on every product. Tag and basket are the same yellow, so the
eye goes from one to the other.

| | |
| --- | --- |
| The whole name | `Logo` in `layout/Logo.js`. The letters are Archivo, weight 780, width 92%, drawn as shapes |
| The sign alone | `Mark` in the same file, the Q with its tag, for small or square places: the "Everything" tab, loading, a missing photo, the icons |
| The trolley alone | `layout/CartIcon.js`, for the basket in the header. The number of things rides in it. An empty basket is only an outline, and it rolls in again when something is added |
| Colours | Tag and basket are always `--tag`, and "Cart" on it is always ink. The ring, the letters, the frame and the wheels take the colour of the text around them: ink on paper, light on night |
| Icons | Ring `#fffdf6` and yellow tag on `--green`: `favicon.svg`, `favicon.ico`, `logo192.png`, `logo512.png` |
| Size | 32px high in the header, 22 to 32px on phones, 42px on the receipt. While loading, the sign alone is 104px wide |
| Room | The tag and the wheels hang lower than the letters, so leave space below. Keep half the logo's height free all round |
| Movement | Point at it and the tag slides along its ring while the trolley gets a push. The tag also runs round while the shop loads |
| In the picture | It's the lit sign of the shopfront in the footer (`street/foot.webp`) and in the picture for shared links (`share.jpg`) |

Never: another colour for the tag or the basket, a Q from a font, only capitals, the letters without the sign, an empty
trolley beside the name, an outline, a gradient or a glow. (The lit sign glows because it's a lamp.)

## 13. Please don't

- Bring back anything of the old look: rounded cards with shadows, orange gradients, dark glass, small text everywhere.
- Fill a page with equal boxes. If everything is the same size, nothing is the big moment.
- Let a list end with a hole, or let a filter bar run over two lines.
- Add a second accent colour, a second font or a decorative icon set.
- Add a 3D or animation library. The street is plain CSS and pictures, and the whole site stays light.
- Design only the home page. The small pages are where a shop shows that it cares.
- Use one title style for every page, or the sign of another page. (Part 4)
- Give two parts the same class name. All style files end up in one bundle, so a bare `.name` reaches every page. Once
  `.glass` was both the street's glass and the search's magnifying glass, and the windows on the home page lost their names.

## 14. Before you call it done

1. Look at it at 1440 x 860 and at 375 x 812, and at the bottom of the page too. Then with the phone on its side, 844 x 390.
2. Look at it with nothing in it, with one thing, and with many. Try a very long name and a product without a photo.
   Look at the end of every list, at each width.
3. Use it with only the keyboard, and with animations turned off.
4. The console shows no errors, and `CI=true npm run build` passes, where any warning counts as an error.
5. Every new picture opens after the commit too. Tools that change line endings break pictures.
6. When the server learns something new, `frontend/src/demo/desk.js` learns it too. It answers in the server's place while
   somebody looks around without an account, and refuses what it doesn't know.
