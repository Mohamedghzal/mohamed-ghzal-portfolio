
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  menuToggle.textContent = isOpen ? '×' : '☰';
});

nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  if (menuToggle) {
    menuToggle.textContent = '☰';
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }
}));

// Project showcase
const workSection = document.getElementById('work');
const caseStudies = workSection?.querySelector('.case-studies');
const projects = caseStudies
  ? [...caseStudies.querySelectorAll('.case-study')]
  : [];

if (workSection && caseStudies && projects.length) {
  const overview = document.createElement('div');
  overview.className = 'project-overview';

  projects.forEach((project, index) => {
    const title = project.querySelector('h3')?.textContent.trim() || `Project ${index + 1}`;
    const summary = project.querySelector('.case-summary')?.textContent.trim() || '';
    const image = project.querySelector('.case-gallery img');
    const videoPoster = project.querySelector('.case-gallery video[poster]')?.getAttribute('poster');

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'project-card';
    card.setAttribute('aria-label', `View ${title} project`);

    if (image || videoPoster) {
      const cover = document.createElement('img');
      cover.src = image ? image.getAttribute('src') : videoPoster;
      cover.alt = title;
      cover.className = 'project-card-image';
      card.appendChild(cover);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'project-card-placeholder';
      placeholder.textContent = `PROJECT 0${index + 1}`;
      card.appendChild(placeholder);
    }

    const info = document.createElement('div');
    info.className = 'project-card-info';

    const heading = document.createElement('h3');
    heading.textContent = title;

    const description = document.createElement('p');
    description.textContent = summary;

    const action = document.createElement('span');
    action.className = 'project-card-action';
    action.textContent = 'VIEW PROJECT ↗';

    info.append(heading, description, action);
    card.appendChild(info);
    overview.appendChild(card);

    card.addEventListener('click', () => {
      overview.hidden = true;
      projects.forEach(item => item.hidden = item !== project);
      caseStudies.hidden = false;
      project.classList.add('visible');
      workSection.scrollIntoView({ behavior: 'smooth' });
    });

    const backButton = document.createElement('button');
    backButton.type = 'button';
    backButton.className = 'back-to-projects';
    backButton.textContent = '← Back to Projects';

    backButton.addEventListener('click', () => {
      projects.forEach(item => item.hidden = true);
      caseStudies.hidden = true;
      overview.hidden = false;
      workSection.scrollIntoView({ behavior: 'smooth' });
    });

    project.prepend(backButton);
    project.hidden = true;
  });

  caseStudies.before(overview);
  caseStudies.hidden = true;
}

// Reveal animations
const observer = ('IntersectionObserver' in window)
  ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

document.querySelectorAll('.reveal').forEach(el =>
  observer ? observer.observe(el) : el.classList.add('visible')
);

document.querySelectorAll('.project-card').forEach(el =>
  observer ? observer.observe(el) : el.classList.add('visible')
);

// Scroll progress
const progress = document.getElementById('scrollProgress');

window.addEventListener('scroll', () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (progress) progress.style.width = pct + '%';
}, { passive: true });

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Visual identity: one tile per brand, each opening that brand's own case study
const viSection = document.getElementById('project-visual-identity');

if (viSection) {
  const viGrid = viSection.querySelector('.vi-brands');
  const viTiles = [...viSection.querySelectorAll('.vi-brand-tile')];
  const viPanels = [...viSection.querySelectorAll('.vi-brand-panel')];

  const openBrand = key => {
    const panel = viPanels.find(item => item.dataset.viPanel === key);
    if (!panel) return;
    viTiles.forEach(tile => { tile.hidden = true; });
    if (viGrid) viGrid.hidden = true;
    viPanels.forEach(item => { item.hidden = item !== panel; });
    panel.classList.add('visible');
    viSection.scrollIntoView({ behavior: 'smooth' });
  };

  const closeBrand = () => {
    viPanels.forEach(item => { item.hidden = true; });
    if (viGrid) viGrid.hidden = false;
    viTiles.forEach(tile => { tile.hidden = false; });
    viSection.scrollIntoView({ behavior: 'smooth' });
  };

  viTiles.forEach(tile => {
    tile.addEventListener('click', () => openBrand(tile.dataset.viBrand));
  });

  viSection.querySelectorAll('.vi-back').forEach(button => {
    button.addEventListener('click', closeBrand);
  });
}

// Motion graphics cards: poster first, muted playback on hover (pointer) or tap
document.querySelectorAll('.motion-card').forEach(card => {
  const video = card.querySelector('video');
  const playButton = card.querySelector('.motion-play');
  if (!video) return;

  const start = () => {
    video.muted = true;
    const playing = video.play();
    if (playing && typeof playing.catch === 'function') playing.catch(() => {});
    if (playButton) playButton.hidden = true;
  };

  const stop = () => {
    video.pause();
    if (playButton) playButton.hidden = false;
  };

  if (playButton) playButton.addEventListener('click', start);
  video.addEventListener('click', () => (video.paused ? start() : stop()));
  video.addEventListener('ended', stop);

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', () => {
      stop();
      video.currentTime = 0;
    });
  }
});

// YouTube thumbnail lightbox
const ytTiles = [...document.querySelectorAll('.yt-tile')];
if (ytTiles.length) {
  const ytBox = document.createElement('div');
  ytBox.className = 'yt-lightbox';
  ytBox.hidden = true;
  ytBox.setAttribute('role', 'dialog');
  ytBox.setAttribute('aria-modal', 'true');
  ytBox.setAttribute('aria-label', 'Thumbnail preview');
  ytBox.innerHTML = '<button type="button" class="yt-lightbox-close" aria-label="Close preview">\u2715</button><img alt=""/><p class="yt-lightbox-caption"></p>';
  document.body.appendChild(ytBox);

  const ytBoxImg = ytBox.querySelector('img');
  const ytBoxCaption = ytBox.querySelector('.yt-lightbox-caption');
  const ytBoxClose = ytBox.querySelector('.yt-lightbox-close');
  let ytLastFocus = null;
  let ytLastTile = null;

  const ytOpen = (tile) => {
    const img = tile.querySelector('img');
    ytBoxImg.src = tile.dataset.ytSrc || img.currentSrc || img.src;
    ytBoxImg.alt = img.alt;
    ytBoxCaption.textContent = tile.dataset.ytCaption || '';
    ytLastFocus = document.activeElement;
    ytLastTile = tile;
    ytBox.hidden = false;
    document.body.style.overflow = 'hidden';
    ytBoxClose.focus();
  };

  const ytClose = () => {
    if (ytBox.hidden) return;
    ytBox.hidden = true;
    ytBoxImg.removeAttribute('src');
    document.body.style.overflow = '';
    const target = ytLastTile || ytLastFocus;
    if (target && typeof target.focus === 'function') target.focus();
  };

  ytTiles.forEach((tile) => tile.addEventListener('click', () => ytOpen(tile)));
  ytBox.addEventListener('click', ytClose);
  ytBoxClose.addEventListener('click', ytClose);
  document.addEventListener('keydown', (event) => {
    if (ytBox.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      ytClose();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      ytBoxClose.focus();
    }
  });
}
