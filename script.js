// Initialize Lenis for Smooth Scrolling
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://www.desmos.com/calculator/brs54l4xou
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
  touchMultiplier: 2,
  infinite: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// Initialize GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Update ScrollTrigger on Lenis scroll
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0, 0);

// Custom Cursor Logic
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');
const hoverElements = document.querySelectorAll('a, button, .cursor-hover, .card-hover');

window.addEventListener('mousemove', (e) => {
  const posX = e.clientX;
  const posY = e.clientY;

  // Move dot instantly
  if(cursorDot) {
    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;
  }

  // Move outline with slight delay using GSAP for smoothness
  if(cursorOutline) {
    gsap.to(cursorOutline, {
      x: posX,
      y: posY,
      duration: 0.15,
      ease: 'power2.out',
      // Adjusting to center based on top/left 0 in CSS transform
      left: 0,
      top: 0
    });
  }
});

hoverElements.forEach(el => {
  el.addEventListener('mouseenter', () => {
    if(cursorOutline && cursorDot) {
      cursorOutline.style.width = '60px';
      cursorOutline.style.height = '60px';
      cursorOutline.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
      cursorOutline.style.backdropFilter = 'blur(2px)';
      cursorDot.style.opacity = '0';
    }
  });

  el.addEventListener('mouseleave', () => {
    if(cursorOutline && cursorDot) {
      cursorOutline.style.width = '40px';
      cursorOutline.style.height = '40px';
      cursorOutline.style.backgroundColor = 'transparent';
      cursorOutline.style.backdropFilter = 'none';
      cursorDot.style.opacity = '1';
    }
  });
});

// Magnetic Button Effect
const magneticBtns = document.querySelectorAll('.magnetic-btn');

magneticBtns.forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const position = btn.getBoundingClientRect();
    const x = e.clientX - position.left - position.width / 2;
    const y = e.clientY - position.top - position.height / 2;

    gsap.to(btn, {
      x: x * 0.3,
      y: y * 0.3,
      duration: 1,
      ease: 'power3.out',
    });

    // Move text inside a bit more
    const text = btn.querySelector('span');
    if(text) {
        gsap.to(text, {
            x: x * 0.2,
            y: y * 0.2,
            duration: 1,
            ease: 'power3.out',
        });
    }
  });

  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, {
      x: 0,
      y: 0,
      duration: 1,
      ease: 'elastic.out(1, 0.3)'
    });

    const text = btn.querySelector('span');
    if(text) {
        gsap.to(text, {
            x: 0,
            y: 0,
            duration: 1,
            ease: 'elastic.out(1, 0.3)'
        });
    }
  });
});

// Animations

// 1. Text Reveal (Lines scaling up from bottom)
const revealTexts = document.querySelectorAll('.reveal-text');
revealTexts.forEach(text => {
  gsap.from(text, {
    scrollTrigger: {
      trigger: text,
      start: 'top 85%',
    },
    y: 100,
    opacity: 0,
    duration: 1,
    ease: 'power4.out'
  });
});

// 2. Fade Up elements
const fadeUps = document.querySelectorAll('.fade-up');
fadeUps.forEach(el => {
  gsap.from(el, {
    scrollTrigger: {
      trigger: el,
      start: 'top 90%',
    },
    y: 40,
    opacity: 0,
    duration: 1,
    ease: 'power3.out',
    stagger: 0.1
  });
});

// 3. Highlight Text effect (Section 2)
const highlightPara = document.querySelector('.highlight-text');
if (highlightPara) {
  // Wrap words in spans
  const words = highlightPara.innerText.split(' ');
  highlightPara.innerHTML = '';
  words.forEach(word => {
    const span = document.createElement('span');
    span.innerText = word + ' ';
    highlightPara.appendChild(span);
  });

  const spans = highlightPara.querySelectorAll('span');

  gsap.to(spans, {
    scrollTrigger: {
      trigger: highlightPara,
      start: 'top 80%',
      end: 'bottom 50%',
      scrub: 0.5,
    },
    opacity: 1,
    stagger: 0.1
  });
}

// 4. Image Scale Parallax (Section 4)
const scaleContainer = document.querySelector('.scale-image-container');
const scaleImage = document.querySelector('.scale-image');

if (scaleContainer && scaleImage) {
  gsap.to(scaleImage, {
    scrollTrigger: {
      trigger: scaleContainer,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
    scale: 1.2,
    ease: 'none'
  });
}

// 5. Sections Background transition
// Optional: to smoothly transition body bg based on section-light/section-dark
// but relying on sections having specific bg colors is cleaner.

// 6. Audio Popup & Mute Toggle Logic
const muteToggle = document.getElementById('mute-toggle');
const muteIcon = document.getElementById('mute-icon');
const firstVideo = document.getElementById('first-video');
const audioPopup = document.getElementById('audio-popup');
const audioEnableBtn = document.getElementById('audio-enable-btn');
const audioDismissBtn = document.getElementById('audio-dismiss-btn');
const videos = document.querySelectorAll('video');

const setAudioEnabled = (enabled) => {
  firstVideo && (firstVideo.muted = !enabled);
  firstVideo && (firstVideo.volume = enabled ? 1 : 0);

  if (muteIcon) {
    muteIcon.classList.toggle('ri-volume-up-line', enabled);
    muteIcon.classList.toggle('ri-volume-mute-line', !enabled);
  }
};

if (muteToggle) {
  muteToggle.addEventListener('click', () => {
    const isMuted = firstVideo ? firstVideo.muted : true;
    setAudioEnabled(isMuted);
  });
}

if (audioPopup && audioEnableBtn) {
  setTimeout(() => {
    audioPopup.classList.remove('hidden');
  }, 700);

  audioEnableBtn.addEventListener('click', () => {
    setAudioEnabled(true);
    audioPopup.classList.add('hidden');
  });

  if (audioDismissBtn) {
    audioDismissBtn.addEventListener('click', () => {
      audioPopup.classList.add('hidden');
    });
  }

  setTimeout(() => {
    if (!audioPopup.classList.contains('hidden')) {
      audioPopup.classList.add('hidden');
    }
  }, 6000);
}

// 7. Liquid Menu Animation
const menuBtn = document.getElementById('menu-btn');
const menuOverlay = document.querySelector('.menu-overlay');
const menuPath = document.querySelector('.menu-path');
const menuLinks = document.querySelectorAll('.menu-link');

let isMenuOpen = false;
let isMenuAnimating = false;

// Top down swoop
const pathStart = "M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z";
const pathMid = "M 0 0 L 100 0 L 100 100 Q 50 150 0 100 Z";
const pathEnd = "M 0 0 L 100 0 L 100 100 Q 50 100 0 100 Z";

const pathCloseMid = "M 0 0 L 100 0 L 100 100 Q 50 50 0 100 Z";
const pathCloseEnd = "M 0 0 L 100 0 L 100 0 Q 50 0 0 0 Z";

if (menuBtn && menuOverlay && menuPath) {
  menuBtn.addEventListener('click', () => {
    if (isMenuAnimating) return;
    isMenuAnimating = true;

    if (!isMenuOpen) {
      isMenuOpen = true;
      menuOverlay.classList.add('active');

      menuBtn.classList.remove('ri-menu-line');
      menuBtn.classList.add('ri-close-line');

      const tl = gsap.timeline({ onComplete: () => isMenuAnimating = false });

      tl.set(menuPath, { attr: { d: pathStart } })
        .to(menuPath, {
          duration: 0.8,
          ease: "power4.inOut",
          attr: { d: pathMid }
        })
        .to(menuPath, {
          duration: 0.4,
          ease: "power2.out",
          attr: { d: pathEnd }
        }, "-=0.2")
        .to('.menu-content', {
          opacity: 1,
          duration: 0.2
        }, "-=0.4")
        .to(menuLinks, {
          y: '0%',
          duration: 0.8,
          stagger: 0.1,
          ease: "power4.out"
        }, "-=0.4");
    } else {
      isMenuOpen = false;
      menuOverlay.classList.remove('active');

      menuBtn.classList.remove('ri-close-line');
      menuBtn.classList.add('ri-menu-line');

      const tl = gsap.timeline({ onComplete: () => isMenuAnimating = false });

      tl.to(menuLinks, {
          y: '100%',
          duration: 0.4,
          stagger: -0.05,
          ease: "power2.in"
        })
        .to('.menu-content', {
          opacity: 0,
          duration: 0.2
        }, "-=0.2")
        .to(menuPath, {
          duration: 0.6,
          ease: "power4.inOut",
          attr: { d: pathCloseMid }
        })
        .to(menuPath, {
          duration: 0.4,
          ease: "power2.out",
          attr: { d: pathCloseEnd }
        }, "-=0.2");
    }
  });
}

// 8. Magnetic Headings Hover
const navLogo = document.getElementById('nav-logo');
const heroHeading = document.getElementById('hero-heading');

[navLogo, heroHeading].forEach(el => {
  if(!el) return;
  el.addEventListener('mousemove', (e) => {
    const position = el.getBoundingClientRect();
    const x = e.clientX - position.left - position.width / 2;
    const y = e.clientY - position.top - position.height / 2;

    gsap.to(el, {
      x: x * 0.1,
      y: y * 0.1,
      scale: 1.02,
      duration: 0.5,
      ease: 'power3.out',
    });
  });

  el.addEventListener('mouseleave', () => {
    gsap.to(el, {
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.8,
      ease: 'elastic.out(1, 0.3)'
    });
  });
});

// 9. Card 3D Tilt & Spotlight
const tiltCards = document.querySelectorAll('.tilt-card');

tiltCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);

    const rotateY = ((x / rect.width) - 0.5) * 15;
    const rotateX = ((y / rect.height) - 0.5) * -15;

    gsap.to(card, {
      rotateX: rotateX,
      rotateY: rotateY,
      duration: 0.5,
      ease: 'power3.out',
      transformPerspective: 1000
    });
  });

  card.addEventListener('mouseleave', () => {
    gsap.to(card, {
      rotateX: 0,
      rotateY: 0,
      duration: 0.8,
      ease: 'elastic.out(1, 0.3)'
    });
  });
});

// 10. Help Section Items Animation
const helpItems = document.querySelectorAll('.help-item');
if (helpItems.length > 0) {
  gsap.from(helpItems, {
    scrollTrigger: {
      trigger: helpItems[0].closest('.grid'),
      start: 'top 85%',
    },
    y: 50,
    opacity: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power3.out'
  });

  helpItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      gsap.to(item, { scale: 1.05, duration: 0.3, ease: 'power2.out' });
    });
    item.addEventListener('mouseleave', () => {
      gsap.to(item, { scale: 1, duration: 0.3, ease: 'power2.out' });
    });
  });
}

// 11. Split Text Animation
const splitTextElements = document.querySelectorAll('.split-text-anim');
splitTextElements.forEach(el => {
  const html = el.innerHTML;
  el.innerHTML = '';
  // match words or <br> tags
  const tokens = html.match(/<br\s*\/?>|\S+/gi);
  if (tokens) {
    tokens.forEach(token => {
      if (token.toLowerCase().startsWith('<br')) {
        el.appendChild(document.createElement('br'));
      } else {
        const span = document.createElement('span');
        span.style.display = 'inline-block';
        span.style.overflow = 'hidden';
        span.style.verticalAlign = 'top';
        const innerSpan = document.createElement('span');
        innerSpan.style.display = 'inline-block';
        const temp = document.createElement('div');
        temp.innerHTML = token;
        innerSpan.innerText = temp.innerText + '\u00A0';
        span.appendChild(innerSpan);
        el.appendChild(span);
      }
    });
  }

  const innerSpans = el.querySelectorAll('span > span');
  gsap.from(innerSpans, {
    scrollTrigger: {
      trigger: el,
      start: 'top 85%',
    },
    y: '100%',
    duration: 0.8,
    ease: 'power4.out',
    stagger: 0.05
  });
});

// 12. Staggered Cards per Section
const staggerSections = document.querySelectorAll('section');
staggerSections.forEach(section => {
  const cards = section.querySelectorAll('.stagger-card-anim');
  if (cards.length > 0) {
    gsap.from(cards, {
      scrollTrigger: {
        trigger: section,
        start: 'top 85%'
      },
      y: 100,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.2
    });
  }
});

// 14. Scrub Text Animation
const scrubTexts = document.querySelectorAll('.scrub-text-anim');
scrubTexts.forEach(el => {
  const text = el.innerText;
  el.innerHTML = '';
  const words = text.split(' ');
  words.forEach(word => {
    const span = document.createElement('span');
    span.innerText = word + ' ';
    span.style.opacity = 0.2;
    el.appendChild(span);
  });

  const spans = el.querySelectorAll('span');
  gsap.to(spans, {
    scrollTrigger: {
      trigger: el,
      start: 'top 85%',
      end: 'bottom 50%',
      scrub: 1
    },
    opacity: 1,
    stagger: 0.1,
    ease: 'none'
  });
});
