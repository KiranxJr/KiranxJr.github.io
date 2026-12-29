// Each entry pairs a real app capture with the action available on that screen.
const chapters = [
  ['Command', [
    ['command', 'Quick Actions', 'Start your next session', 'Pin your favorite shortcuts to Command. Post a request, host an event or open My Games. Check your daily streak and SQ Coin balance, then take on ten Riddle Troll questions for up to 100 XP and 50 coins.'],
    ['news', 'Guild Times', 'Catch up between matches', 'Read the lead gaming story and scan the headlines below it. Each story shows its source, so you can choose what to read next. Check the monthly ratings above the paper for games the community recommends.'],
    ['radar', 'Nearby radar', 'See who’s close by', 'Scroll past Guild Times for a quick look at nearby teammates. Open the radar to explore the area, or turn off Nearby when you want to stop sharing your location.'],
  ]],
  ['Lobby', [
    ['discover', 'Discover', 'Find someone who plays your game', 'Search by player or game, then narrow the list to nearby or online players. Compare platforms, language and mic preferences before you request a chat.'],
    ['players', 'G-verse', 'Meet online players nearby', 'Open G-verse from Connect. Colored rings group online players by distance within 1, 5 or 25 km. Pan and zoom around your avatar, then tap a player to see their profile, team up or start a duel.'],
    ['friends', 'Friends', 'Get the group back together', 'Search your friends by name or game, check incoming requests and see which invitations are still pending. Open a direct chat to pick a time to play.'],
    ['clans', 'Clans', 'Find a regular crew', 'Browse clan banners, games, levels and member counts. Ask to join, follow pending requests or create your own clan and manage the roster.'],
  ]],
  ['Queue', [
    ['team-up', 'Team Up', 'Fill the last spots in your squad', 'Choose a game, set the squad size and specify playstyle, age range and mic requirements. Post an open or private request, track remaining slots and coordinate in Squad Haven chat.'],
    ['pvp', 'PvP Zone', 'Put out a challenge', 'Browse the Pit or send a direct duel. Check the match format and player trust score, follow pending challenges in My Bounties and report match results. Open Ranks to see where you stand.'],
  ]],
  ['Nexus', [
    ['forums', 'Forums', 'Start a conversation', 'Post a question or share a screenshot. Search by topic, game or post content, vote on posts and save threads to revisit. My Forums keeps your own posts together.'],
    ['builds', 'PC builds', 'See what’s inside a rig', 'Compare complete setups or individual parts. Check the GPU, CPU, price and reported frame rate, then ask the builder a question or post your own setup. The gear market and Cloud PCs are in testing.'],
    ['games', 'Games & prices', 'Choose what to play next', 'Search the game catalog, compare community ratings and review counts, and check available prices. Leave a review after playing to help the next squad decide.'],
  ]],
  ['Loadout', [
    ['card', 'Player card', 'Show your playstyle', 'Put your avatar, title, platforms and favorite games on a player card. Teammates can see your availability alongside your level, wins, squad ups and Honor points.'],
    ['profile', 'Overview', 'Keep your profile current', 'Edit your bio, mic preference and available days. Manage your games and rig, check your win rate and see how much XP you need for the next Season Pass level.'],
    ['streaks', 'Daily streaks', 'Keep a streak going', 'Check in each day and follow the progress bars for your active contracts. Completed goals and longer streak targets appear together, so you can see the next milestone.'],
    ['contracts', 'Contracts', 'Work toward the next tier', 'Filter contracts by progress or recent activity. Track goals for reviews, highlights, events, endorsements and PvP wins. Your tier summary shows how many more contracts you need to advance.'],
    ['shop', 'Shop & Gear', 'Make the profile yours', 'Browse frames, themes, titles, banners, wallpapers and nameplates. Spend SQ Coins on cosmetics, customize chat and equip game, duel and profile cards from your collection.'],
  ]],
];

const tour = document.querySelector('#tour');
const tabs = tour.querySelector('.chapters');
const topics = tour.querySelector('.topics');
const preview = tour.querySelector('.capture img');
const viewer = tour.querySelector('dialog');
const screens = chapters.flatMap(([name, entries]) =>
  entries.map(([file, label, title, copy]) => ({name, file, label, title, copy})));
let current = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.2,.8,.2,1)';

function enter(node, frames, duration, delay = 0) {
  if (reducedMotion.matches || !node.animate) return;
  return node.animate(frames, {duration, delay, easing: ease, fill: 'backwards'});
}

function choice(parent, label, index) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => show(index);
  parent.append(button);
  return button;
}

const chapterButtons = chapters.map(([name]) =>
  choice(tabs, name, screens.findIndex(s => s.name === name)));
const topicButtons = screens.map((s, i) => choice(topics, s.label, i));

function show(index) {
  const direction = Math.sign(index - current);
  current = (index + screens.length) % screens.length;
  const screen = screens[current];
  chapterButtons.forEach(button => button.setAttribute('aria-pressed', button.textContent === screen.name));
  topicButtons.forEach((button, i) => {
    button.hidden = screens[i].name !== screen.name;
    button.setAttribute('aria-pressed', i === current);
  });
  tour.querySelector('h3').textContent = screen.title;
  tour.querySelector('.description').textContent = screen.copy;
  tour.querySelector('output').textContent = String(current + 1).padStart(2, '0') + ' / ' + screens.length;
  const image = viewer.open ? viewer.querySelector('img') : preview;
  const transition = prepareSlide(image, direction);
  preview.alt = screen.name + ' · ' + screen.label + ' in Gamers Guild';
  preview.src = 'img/screens/' + screen.file + '.webp';
  if (viewer.open) enlarge();
  if (direction) {
    transition?.();
    const copy = tour.querySelector('[aria-live]');
    copy.getAnimations().forEach(animation => animation.cancel());
    enter(copy, [{opacity: .35, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], 160);
  }
}

// Keep the last painted frame visible until the incoming screenshot is ready.
function prepareSlide(image, direction) {
  const parent = image.parentElement;
  image.getAnimations().forEach(animation => animation.cancel());
  const pending = parent.querySelector('.outgoing');
  if (!direction || reducedMotion.matches || !image.animate) {
    pending?.remove();
    return;
  }
  if (!image.naturalWidth && !pending) return;
  const cover = pending || document.createElement('span');
  if (image.naturalWidth) cover.style.backgroundImage = 'url("' + image.src + '")';
  cover.className = 'outgoing';
  cover.setAttribute('aria-hidden', 'true');
  cover.getAnimations().forEach(animation => animation.cancel());
  parent.append(cover);
  const revision = Symbol();
  cover.revision = revision;
  return async () => {
    try {
      await image.decode();
      if (cover.revision !== revision) return;
      enter(image, [{transform: `translateX(${direction * 5}%)`}, {transform: 'none'}], 200);
      await enter(cover, [
        {opacity: 1, transform: 'none'},
        {opacity: 0, transform: `translateX(${-direction * 5}%)`}
      ], 200)?.finished;
    } catch {
      // A faster navigation can cancel the image decode or animation.
    } finally {
      if (cover.revision === revision) cover.remove();
    }
  };
}

function enlarge() {
  const full = viewer.querySelector('img');
  full.src = preview.src;
  full.alt = preview.alt;
  if (!viewer.open) viewer.showModal();
}

tour.querySelector('.capture').onclick = enlarge;
viewer.querySelector('button').onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
tour.querySelectorAll('[data-step]').forEach(button => {
  button.onclick = () => show(current + Number(button.dataset.step));
});
tour.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  show(current + (event.key === 'ArrowRight' ? 1 : -1));
  if (topicButtons.includes(event.target)) topicButtons[current].focus();
  if (chapterButtons.includes(event.target)) tabs.querySelector('[aria-pressed=true]').focus();
});
show(0);
tour.hidden = false;

// Warm the other screens only when the tour is near the viewport.
if ('IntersectionObserver' in window && !navigator.connection?.saveData) {
  const warm = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    warm.disconnect();
    for (const screen of screens.slice(1)) {
      const image = new Image();
      image.fetchPriority = 'low';
      image.src = 'img/screens/' + screen.file + '.webp';
    }
  }, {rootMargin: '200px'});
  warm.observe(tour);
}

// Keep native anchor scrolling, including the browser's Back action.
document.querySelectorAll('[data-screen]').forEach(link => {
  link.addEventListener('click', () => {
    show(screens.findIndex(screen => screen.file === link.dataset.screen));
  });
});

for (const target of [tour.querySelector('.capture'), viewer.querySelector('img')]) {
  let start;
  target.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  target.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) {
      if (event.cancelable) event.preventDefault();
      show(current + (dx < 0 ? 1 : -1));
    }
  }, {passive: false});
}

const headline = document.querySelector('h1');
if (!reducedMotion.matches) {
  const title = headline.textContent;
  headline.setAttribute('aria-label', title);
  headline.replaceChildren();
  title.split(' ').forEach((word, i) => {
    const span = document.createElement('span');
    span.textContent = word;
    span.setAttribute('aria-hidden', 'true');
    headline.append(span, ' ');
    enter(span, [
      {transform: 'translateY(.45em) skewY(5deg)', clipPath: 'inset(0 0 100% 0)'},
      {transform: 'none', clipPath: 'inset(-20%)'}
    ], 360, i * 30);
  });
  enter(document.querySelector('.phone'), [
    {opacity: 0, transform: 'translateY(80px) rotate(8deg) scale(.9)'},
    {opacity: 1, transform: 'none'}
  ], 520, 70);
}

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    let stagger = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      enter(entry.target, [
        {opacity: 0, translate: '0 18px'},
        {opacity: 1, translate: '0 0'}
      ], 320, Math.min(stagger++, 4) * 35);
    }
  }, {threshold: .08});
  document.querySelectorAll('.section-head, .walkthrough, .feat, .mode, .safe, .cta, .duels-copy h2')
    .forEach(element => reveal.observe(element));
}

for (const panel of document.querySelectorAll('.hero, .duels')) {
  const art = panel.querySelector('.phone, .duels-art');
  panel.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const rect = panel.getBoundingClientRect();
    art.style.setProperty('--yaw', ((event.clientX - rect.left) / rect.width - .5) * 16 + 'deg');
    art.style.setProperty('--pitch', (.5 - (event.clientY - rect.top) / rect.height) * 10 + 'deg');
  });
  panel.addEventListener('pointerleave', () => {
    art.style.removeProperty('--yaw');
    art.style.removeProperty('--pitch');
  });
}


const deck = document.querySelector('.duels-art');
function spreadCards(open) {
  deck.setAttribute('aria-expanded', String(open));
  deck.setAttribute('aria-label', (open ? 'Stack' : 'Spread') + ' the Attack, Block and Charge cards');
}

let deckObserver;
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  spreadCards(false);
  deckObserver = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .35) return;
    spreadCards(true);
    deckObserver.disconnect();
  }, {threshold: .35});
  deckObserver.observe(deck);
}
deck.addEventListener('click', () => {
  deckObserver?.disconnect();
  spreadCards(deck.getAttribute('aria-expanded') !== 'true');
});
