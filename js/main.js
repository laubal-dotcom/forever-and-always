import { getSettings } from './supabase.js';
import { initGallery } from './gallery.js';
import { initTimeline } from './timeline.js';
import { initCounter } from './counter.js';
import { initLetters } from './letters.js';
import { initGame } from './game.js';
import { initCoupleQuiz } from './couplequiz.js';
import { initVideos } from './videos.js';
import { initMusic } from './music.js';
import { initSurprise } from './surprise.js';

const $ = s => document.querySelector(s);

// Floating hearts background
function spawnHearts() {
  const bg = $('#heartsBg');
  const symbols = ['♡', '♡', '♡', '♥'];
  for (let i = 0; i < 8; i++) {
    const h = document.createElement('span');
    h.className = 'float-heart';
    h.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    h.style.left = Math.random() * 100 + 'vw';
    h.style.fontSize = 10 + Math.random() * 14 + 'px';
    h.style.animationDuration = 14 + Math.random() * 18 + 's';
    h.style.animationDelay = -Math.random() * 30 + 's';
    h.style.opacity = 0.12 + Math.random() * 0.15;
    bg.appendChild(h);
  }
}

// Navbar scroll + mobile toggle
function initNav() {
  const nav = $('#navbar');
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30));
  toggle.addEventListener('click', () => links.classList.toggle('open'));
  links.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => links.classList.remove('open')));

  // Active link highlight
  const sections = [...document.querySelectorAll('main section[id]')];
  const navAnchors = [...links.querySelectorAll('a')];
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navAnchors.forEach(a => a.classList.toggle('active',
          a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => io.observe(s));
}

// Scroll reveal
function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.classList.add('d' + (i % 4 + 1));
    io.observe(el);
  });
}

async function initSettings() {
  const s = await getSettings();
  $('#heroCouple').textContent = `${s.couple_name_1 || ''} ${s.couple_name_2 || ''}`.trim() || '—';
  $('#heroTagline').textContent = s.hero_tagline || '';
  $('#heroMessage').textContent = s.hero_message || '';
  $('#footerText').textContent = s.footer_text || '';
  document.title = `Forever & Always — ${$('#heroCouple').textContent}`;
  window.__settings = s; // dipakai modul lain (counter, game, surprise)
}

async function init() {
  spawnHearts();
  initNav();
  initReveal();
  await initSettings();
  initCounter();
  initGallery();
  initTimeline();
  initLetters();
  initGame();
  initCoupleQuiz();
  initVideos();
  initMusic();
  initSurprise();
  $('#year').textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', init);
