const categories = { brand: '品牌创意', marketing: '营销视觉', business: 'B 端视觉' };
const projects = [
  ['竹源康品牌与包装设计', 'brand', ['03', '04']],
  ['IP形象与衍生应用', 'brand', ['05']],
  ['创福康活动视觉', 'brand', ['06']],
  ['标志字体设计', 'brand', ['07']],
  ['AIGC营销活动设计', 'marketing', ['09', '10']],
  ['店铺详情页设计', 'marketing', ['11']],
  ['产品宣发', 'marketing', ['12']],
  ['专题设计', 'marketing', ['13']],
  ['数智引航 · 洞见未来', 'business', ['15']],
  ['白皮书封面', 'business', ['16']],
];
const projectDescriptions = {
  '03': '品牌符号与产品礼盒包装设计',
  '05': '围绕品牌角色展开IP形象与衍生应用设计',
  '06': '线下路演活动主视觉与现场物料设计',
  '07': '品牌标志与字体视觉设计',
  '09': '毕业季主题活动视觉与营销素材设计',
  '11': '电商店铺详情页与产品视觉设计',
  '12': '以清晰的视觉层级呈现产品卖点',
  '13': '围绕营销主题构建活动视觉与配套素材',
  '15': '用数据符号与工厂场景呈现AI活动主题',
  '16': '通过场景设计传达白皮书的主题信息',
};

function coverPath(code, shape) {
  return `assets/cover-${code}-${shape}.webp`;
}

const grid = document.querySelector('#projects');
const dialog = document.querySelector('#case');
const caseImages = document.querySelector('#case-images');
dialog.setAttribute('aria-labelledby', 'case-title');

for (const [title, category, pages] of projects) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.category = category;
  card.setAttribute('aria-haspopup', 'dialog');
  card.setAttribute('aria-label', `查看案例：${title}`);
  card.innerHTML = `
    <span class="work-card-top" aria-hidden="true">
      <span class="work-card-category">${categories[category]}</span>
      <span class="case-cta">详情 <span aria-hidden="true">↗</span></span>
    </span>
    <span class="thumb"><img src="${coverPath(pages[0], 'wide')}" alt="" loading="lazy"></span>
    <span class="work-card-copy" aria-hidden="true"><strong>${title}</strong><span>${projectDescriptions[pages[0]]}</span></span>`;
  card.addEventListener('click', () => openCase(pages[0]));
  grid.append(card);
}

const filters = document.querySelectorAll('[data-filter]');
for (const filter of filters) {
  filter.addEventListener('click', () => {
    grid.classList.toggle('is-filtered', filter.dataset.filter !== 'all');
    for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
    for (const card of grid.children) {
      card.hidden = filter.dataset.filter !== 'all' && card.dataset.category !== filter.dataset.filter;
    }
  });
}

const caseDimensions = {"03": [1440, 7156], "04": [1440, 8653], "05": [1440, 9716], "06": [1440, 6746], "07": [1440, 8034], "09": [1440, 3078], "10": [1440, 8361], "11": [1440, 8570], "12": [1440, 8368], "13": [1440, 7798], "15": [1440, 5390], "16": [1440, 7397]};
const caseIndex = document.querySelector('#case-index');
let openCode;

function openCase(code) {
  openCode = code;
  const [title, category, pages] = projects.find(([, , [first]]) => first === code);
  document.querySelector('#case-title').textContent = title;
  document.querySelector('#case-category').textContent = categories[category];
  caseImages.replaceChildren();
  caseIndex.replaceChildren();
  for (const page of pages) {
    const [width, height] = caseDimensions[page];
    const image = new Image();
    image.alt = `${title} · 案例图`;
    image.width = width;
    image.height = height;
    image.src = `assets/case-${page}.webp`;
    caseImages.append(image);
  }
  let currentThumbnail;
  for (const { project: [otherTitle, , [otherCode]] } of featuredProjects) {
    const thumbnail = document.createElement('button');
    thumbnail.type = 'button';
    thumbnail.title = otherTitle;
    if (otherCode === code) {
      thumbnail.setAttribute('aria-current', 'true');
      currentThumbnail = thumbnail;
    }
    thumbnail.setAttribute('aria-label', `查看案例：${otherTitle}`);
    thumbnail.innerHTML = `<img src="${coverPath(otherCode, 'square')}" alt="">`;
    thumbnail.addEventListener('click', () => {
      openCase(otherCode);
      caseImages.focus({ preventScroll: true });
    });
    caseIndex.append(thumbnail);
  }
  if (!dialog.open) dialog.showModal();
  caseImages.scrollTop = 0;
  currentThumbnail?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
}

function moveCase(step) {
  const current = featuredProjects.findIndex(({ project }) => project[2][0] === openCode);
  const next = (current + step + featuredProjects.length) % featuredProjects.length;
  openCase(featuredProjects[next].project[2][0]);
}
document.querySelector('#case-prev').addEventListener('click', () => moveCase(-1));
document.querySelector('#case-next').addEventListener('click', () => moveCase(1));
document.querySelector('#case-home').addEventListener('click', () => {
  dialog.close();
  history.replaceState(history.state, '', location.pathname + location.search);
  syncTopNav();
  document.querySelector('#title').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
});
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  caseImages.replaceChildren();
  caseIndex.replaceChildren();
});

const progress = document.querySelector('.progress');
let framePending = false;
function updateProgress() {
  framePending = false;
  const available = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${available > 0 ? scrollY / available : 0})`;
}
addEventListener('scroll', () => {
  if (!framePending) {
    framePending = true;
    requestAnimationFrame(() => {
      updateProgress();
      syncTopNavToScroll();
    });
  }
}, { passive: true });
addEventListener('resize', updateProgress);
updateProgress();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('motion');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.2 });
  document.querySelectorAll('.heading, .about, footer').forEach(section => observer.observe(section));
}

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        reveal.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px 24px' });
  for (const card of grid.children) {
    card.classList.add('waiting');
    reveal.observe(card);
  }
}

const stage = document.querySelector('#featured-stage');
const overlaps = stage.querySelector('.showcase-overlaps');
const featuredTitle = document.querySelector('#featured-title');
const featuredCategory = document.querySelector('#featured-category');
const featuredPosition = document.querySelector('#featured-position');
let active = 0;
// The source portfolio numbers case pages in its table-of-contents order.
const featuredProjects = projects
  .map((project, gridIndex) => ({ project, gridIndex }))
  .sort((a, b) => Number(a.project[2][0]) - Number(b.project[2][0]));
const featuredCards = featuredProjects.map(({ project: [title, , [cover]], gridIndex }, index) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'showcase-card';
  for (const shape of ['square', 'wide']) {
    const image = new Image();
    image.className = `cover-${shape}`;
    image.src = coverPath(cover, shape);
    image.alt = '';
    card.append(image);
  }
  card.addEventListener('click', () => {
    if (active === index) grid.children[gridIndex].click();
    else selectProject(index);
  });
  stage.append(card);
  return card;
});

function selectProject(index) {
  const next = (index + featuredProjects.length) % featuredProjects.length;
  if (next !== active && !motionPreference.matches) {
    const opacity = getComputedStyle(overlaps).opacity;
    overlaps.getAnimations().forEach(animation => animation.cancel());
    overlaps.animate([
      { opacity, easing: 'ease-out' },
      { opacity: 0, offset: .12 },
      { opacity: 0, offset: .58, easing: 'ease-in-out' },
      { opacity: 1 }
    ], { duration: 1200 });
  }
  active = next;
  const [title, category] = featuredProjects[active].project;
  featuredTitle.textContent = title;
  featuredCategory.textContent = categories[category];
  featuredPosition.value = active + 1;
  for (const [i, card] of featuredCards.entries()) {
    const radius = Math.floor(featuredProjects.length / 2);
    const offset = (i - active + featuredProjects.length + radius) % featuredProjects.length - radius;
    const visible = offset >= -2 && offset <= 1;
    card.dataset.offset = String(Math.max(-3, Math.min(2, offset)));
    card.inert = !visible;
    card.tabIndex = offset === 0 ? 0 : -1;
    card.setAttribute('aria-label', `${offset === 0 ? '查看' : '切换到'}${featuredProjects[i].project[0]}`);
  }
}
selectProject(0);

document.querySelector('#featured-open').addEventListener('click', () => grid.children[featuredProjects[active].gridIndex].click());
stage.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  stage.focus();
  selectProject(active + (event.key === 'ArrowRight' ? 1 : -1));
});

let swipeStart;
stage.addEventListener('touchstart', event => {
  swipeStart = [event.touches[0].clientX, event.touches[0].clientY];
}, { passive: true });
stage.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const [x, y] = swipeStart;
  swipeStart = null;
  const dx = event.changedTouches[0].clientX - x;
  const dy = event.changedTouches[0].clientY - y;
  if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy)) selectProject(active + (dx < 0 ? 1 : -1));
}, { passive: true });
stage.addEventListener('touchcancel', () => { swipeStart = null; });

let wheelDistance = 0;
let lastWheelTime = -Infinity;
let wheelSwitched = false;
stage.addEventListener('wheel', event => {
  if (event.ctrlKey) return;
  const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!delta) return;
  event.preventDefault();
  if (event.timeStamp - lastWheelTime > 180) {
    wheelDistance = 0;
    wheelSwitched = false;
  }
  lastWheelTime = event.timeStamp;
  if (wheelSwitched) return;
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
  wheelDistance += delta * scale;
  if (Math.abs(wheelDistance) >= 42) {
    selectProject(active + Math.sign(wheelDistance));
    wheelSwitched = true;
  }
}, { passive: false });

let mouseDrag;
let suppressClick = false;
stage.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0) return;
  suppressClick = false;
  mouseDrag = { id: event.pointerId, start: event.clientX, moved: false };
});
stage.addEventListener('pointermove', event => {
  if (mouseDrag?.id !== event.pointerId || mouseDrag.moved) return;
  if (Math.abs(event.clientX - mouseDrag.start) < 10) return;
  mouseDrag.moved = true;
  stage.setPointerCapture(event.pointerId);
  stage.classList.add('is-dragging');
});
window.addEventListener('pointerup', event => {
  if (mouseDrag?.id !== event.pointerId) return;
  const distance = event.clientX - mouseDrag.start;
  suppressClick = mouseDrag.moved;
  if (mouseDrag.moved && Math.abs(distance) >= 44) selectProject(active - Math.sign(distance));
  mouseDrag = null;
  stage.classList.remove('is-dragging');
});
stage.addEventListener('pointercancel', () => {
  mouseDrag = null;
  stage.classList.remove('is-dragging');
});
stage.addEventListener('click', event => {
  if (!suppressClick || event.detail === 0) return;
  suppressClick = false;
  event.preventDefault();
  event.stopPropagation();
}, true);
stage.addEventListener('dragstart', event => event.preventDefault());


const playButton = document.querySelector('#featured-play');
let playing = !motionPreference.matches;
function updatePlayback() {
  const label = playing ? '暂停轮播' : '播放轮播';
  playButton.setAttribute('aria-label', label);
  playButton.title = label;
  featuredTitle.closest('.showcase-caption').setAttribute('aria-live', playing ? 'off' : 'polite');
}
playButton.addEventListener('click', () => {
  playing = !playing;
  updatePlayback();
});
motionPreference.addEventListener('change', event => {
  playing = !event.matches;
  updatePlayback();
});
let resumeTimer;
function advanceAutoplay() {
  if (!playing || document.hidden || dialog.open || mouseDrag) return;
  const bounds = stage.getBoundingClientRect();
  if (bounds.bottom > 0 && bounds.top < innerHeight) selectProject(active + 1);
}
function startAutoplayTimer() {
  resumeTimer = setInterval(advanceAutoplay, 3600);
}
for (const card of featuredCards) {
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') clearTimeout(resumeTimer);
  });
  card.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      advanceAutoplay();
      startAutoplayTimer();
    }, 1000);
  });
}
startAutoplayTimer();
updatePlayback();

const topNav = document.querySelector('.goo-nav');
const topLinks = [...topNav.querySelectorAll('a')];
const topSections = topLinks.map(link => document.querySelector(link.hash));

function syncTopNav(animate = false, activeIndex = topLinks.findIndex(link => link.hash === location.hash)) {
  const previous = topNav.dataset.active;
  if (previous === (activeIndex < 0 ? undefined : String(activeIndex))) return;
  for (const [index, link] of topLinks.entries()) {
    if (index === activeIndex) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  if (activeIndex < 0) {
    delete topNav.dataset.active;
    return;
  }
  topNav.dataset.active = String(activeIndex);
  topNav.style.setProperty('--active', activeIndex);
  if (!animate || previous === topNav.dataset.active || motionPreference.matches) return;
  for (const drop of topNav.querySelectorAll('.goo-drop')) drop.remove();
  for (const [x, y] of [[-26,-13],[-19,15],[24,-16],[29,11]]) {
    const drop = document.createElement('span');
    drop.className = 'goo-drop';
    drop.setAttribute('aria-hidden', 'true');
    topNav.append(drop);
    const animation = drop.animate([
      { transform:'translate(-50%, -50%) scale(.35)', opacity:0 },
      { transform:`translate(${x}px,${y}px) scale(.9)`, opacity:.85, offset:.38 },
      { transform:`translate(${x * 1.4}px,${y * 1.4}px) scale(0)`, opacity:0 }
    ], { duration:540, easing:'ease-out' });
    animation.finished.then(() => drop.remove());
  }
}
function syncTopNavToScroll() {
  const activationLine = Math.min(160, innerHeight * .25);
  const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atBottom
    ? topSections.length - 1
    : topSections.findLastIndex(section => section.getBoundingClientRect().top <= activationLine);
  syncTopNav(true, current);
}
addEventListener('hashchange', () => syncTopNav(true));
addEventListener('resize', syncTopNavToScroll);
syncTopNav();

const themeToggle = document.querySelector('#theme-toggle');
const themeRoot = document.documentElement;
function syncThemeToggle() {
  const dark = themeRoot.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.title = dark ? '切换到默认模式' : '切换到夜间模式';
}
themeToggle.addEventListener('click', () => {
  const next = themeRoot.dataset.theme === 'dark' ? 'light' : 'dark';
  themeRoot.dataset.theme = next;
  syncThemeToggle();
});
syncThemeToggle();
