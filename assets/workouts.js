// Joint coordinates from ExerciseGuide.swift, in percent of the figure square.
// Each joint stores [startX, startY, endX, endY].
(() => {
const poses = {
  pushups: {
    duration: 2.6, floor: 87.0,
    head: [13.0, 48.0, 15.0, 70.0],
    neck: [21.0, 52.0, 24.0, 73.0],
    hip: [56.0, 69.0, 58.0, 79.5],
    elbow: [21.0, 69.0, 34.0, 77.0],
    hand: [21.0, 86.0, 24.0, 86.0],
    knee: [74.0, 77.0, 76.0, 83.0],
    foot: [93.0, 86.0, 93.0, 86.0]
  },
  pullups: {
    duration: 3.2, bar: 8.0,
    head: [50.0, 27.0, 50.0, 1.0],
    neck: [50.0, 35.0, 50.0, 10.0],
    hip: [50.0, 62.0, 50.0, 38.0],
    elbow: [36.0, 21.0, 24.0, 16.0],
    hand: [34.0, 8.0, 34.0, 8.0],
    knee: [46.0, 80.0, 46.0, 56.0],
    foot: [46.0, 97.0, 46.0, 73.0],
    elbow2: [64.0, 21.0, 76.0, 16.0],
    hand2: [66.0, 8.0, 66.0, 8.0],
    knee2: [54.0, 80.0, 54.0, 56.0],
    foot2: [54.0, 97.0, 54.0, 73.0]
  },
  squats: {
    duration: 2.8, floor: 95.0,
    head: [50.0, 11.0, 60.0, 36.0],
    neck: [50.0, 21.0, 56.0, 45.0],
    hip: [50.0, 52.0, 32.0, 66.0],
    elbow: [55.0, 36.0, 72.0, 47.0],
    hand: [58.0, 49.0, 88.0, 46.0],
    knee: [51.0, 73.0, 62.0, 70.0],
    foot: [50.0, 94.0, 52.0, 94.0]
  },
  jumpSquats: {
    duration: 1.6, floor: 95.0,
    head: [60.0, 36.0, 50.0, 2.0],
    neck: [56.0, 45.0, 50.0, 12.0],
    hip: [32.0, 66.0, 50.0, 43.0],
    elbow: [72.0, 47.0, 43.0, 25.0],
    hand: [88.0, 46.0, 38.0, 36.0],
    knee: [62.0, 70.0, 51.0, 64.0],
    foot: [52.0, 94.0, 54.0, 84.0]
  },
  splitSquatsLeft: {
    duration: 3.0, floor: 95.0,
    head: [56.0, 10.0, 49.0, 31.0],
    neck: [56.0, 20.0, 47.0, 41.0],
    hip: [54.0, 50.0, 44.0, 71.0],
    elbow: [58.0, 35.0, 50.0, 56.0],
    hand: [60.0, 48.0, 53.0, 68.0],
    knee: [66.0, 71.0, 68.0, 71.0],
    foot: [68.0, 94.0, 68.0, 94.0],
    knee2: [44.0, 72.0, 33.0, 92.0],
    foot2: [20.0, 74.0, 20.0, 74.0]
  },
  crunches: {
    duration: 2.6, floor: 87.0,
    head: [12.0, 79.0, 27.0, 55.0],
    neck: [21.0, 82.0, 33.0, 63.0],
    hip: [55.0, 82.0, 55.0, 82.0],
    elbow: [33.0, 86.0, 45.0, 60.0],
    hand: [46.0, 86.0, 57.0, 58.0],
    knee: [70.0, 58.0, 70.0, 58.0],
    foot: [84.0, 84.0, 84.0, 84.0]
  },
  plank: {
    duration: 4.0, floor: 87.0,
    head: [13.0, 63.0, 13.0, 63.0],
    neck: [21.0, 67.0, 21.0, 67.0],
    hip: [56.0, 76.3, 54.0, 84.0],
    elbow: [21.0, 86.0, 21.0, 86.0],
    hand: [7.0, 86.0, 7.0, 86.0],
    knee: [74.0, 81.0, 74.0, 85.0],
    foot: [93.0, 86.0, 93.0, 86.0]
  },
  jumpingJacks: {
    duration: 1.3, floor: 94.0,
    head: [50.0, 12.0, 50.0, 2.0],
    neck: [50.0, 22.0, 50.0, 12.0],
    hip: [50.0, 52.0, 50.0, 42.0],
    elbow: [40.0, 36.0, 37.0, 22.0],
    hand: [38.0, 50.0, 31.0, 12.0],
    knee: [46.0, 73.0, 45.0, 61.0],
    foot: [45.0, 93.0, 46.0, 80.0],
    elbow2: [60.0, 36.0, 63.0, 22.0],
    hand2: [62.0, 50.0, 69.0, 12.0],
    knee2: [54.0, 73.0, 55.0, 61.0],
    foot2: [55.0, 93.0, 54.0, 80.0]
  },
  highKnees: {
    duration: 0.9, floor: 94.0,
    head: [50.0, 12.0, 50.0, 11.0],
    neck: [50.0, 22.0, 50.0, 21.0],
    hip: [50.0, 52.0, 50.0, 51.0],
    elbow: [40.0, 37.0, 38.0, 33.0],
    hand: [42.0, 47.0, 42.0, 25.0],
    knee: [46.0, 73.0, 43.0, 50.0],
    foot: [45.0, 93.0, 46.0, 70.0],
    elbow2: [60.0, 37.0, 62.0, 38.0],
    hand2: [58.0, 47.0, 63.0, 49.0],
    knee2: [54.0, 73.0, 54.0, 72.0],
    foot2: [55.0, 93.0, 55.0, 93.0]
  }
};
poses.splitSquatsRight = poses.splitSquatsLeft;

const screen = document.querySelector('[data-demo-screen="workouts"]');
if (!screen) return;
const list = screen.querySelector('.exercise-list');
const chains = [
  ['neck', 'hip'], ['neck', 'elbow', 'hand'], ['hip', 'knee', 'foot'],
  ['neck', 'elbow2', 'hand2'], ['hip', 'knee2', 'foot2']
];

const figures = Array.from(list.children, row => {
  const name = row.dataset.exercise;
  const pose = poses[name];
  const canvas = row.querySelector('canvas');
  const resolution = Math.ceil(56 * Math.max(1, window.devicePixelRatio || 1));
  canvas.width = canvas.height = resolution;
  return {
    ctx: canvas.getContext('2d'), resolution, pose,
    offset: Number(row.dataset.phaseIndex) * 0.37,
    reach: name === 'plank' ? 0.18 : 1,
    bench: name.startsWith('splitSquats'),
    chains: chains.filter(chain => chain.every(joint => pose[joint]))
  };
});

function draw(figure, seconds) {
  const { ctx, pose, resolution } = figure;
  if (!ctx) return;
  const phase = seconds / pose.duration + figure.offset;
  const wave = 0.5 - 0.5 * Math.cos(phase * 2 * Math.PI);
  const held = Math.max(0, Math.min(1, (wave - 0.08) / 0.84));
  const progress = held * held * (3 - 2 * held) * figure.reach;
  const x = point => point[0] + (point[2] - point[0]) * progress;
  const y = point => point[1] + (point[3] - point[1]) * progress;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, resolution, resolution);
  const scale = resolution * 0.88 / 100;
  ctx.setTransform(scale, 0, 0, scale, resolution * 0.06, resolution * 0.06);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  if (pose.bar !== undefined) {
    ctx.moveTo(20, pose.bar);
    ctx.lineTo(80, pose.bar);
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 4.8;
  } else {
    ctx.moveTo(0, pose.floor);
    ctx.lineTo(100, pose.floor);
    ctx.strokeStyle = '#dadada';
    ctx.lineWidth = 2.4;
  }
  ctx.stroke();
  if (figure.bench) {
    ctx.fillStyle = '#dedadb';
    ctx.fillRect(4, 75, 26, 20);
  }
  ctx.beginPath();
  for (const [first, ...rest] of figure.chains) {
    ctx.moveTo(x(pose[first]), y(pose[first]));
    for (const joint of rest) ctx.lineTo(x(pose[joint]), y(pose[joint]));
  }
  ctx.moveTo(x(pose.head) + 6.5, y(pose.head));
  ctx.arc(x(pose.head), y(pose.head), 6.5, 0, 2 * Math.PI);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ff595e';
  ctx.stroke();
}

let elapsed = 0;
let lastFrame = null;
let pending = null;
let onPage = true;
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

function frame(now) {
  if (lastFrame !== null) elapsed += Math.min(now - lastFrame, 64) / 1000;
  lastFrame = now;
  figures.forEach(figure => draw(figure, elapsed));
  pending = requestAnimationFrame(frame);
}

function syncPlayback() {
  const active = screen.classList.contains('is-active') && !document.hidden && onPage;
  if (active && !motion.matches) {
    if (pending === null) pending = requestAnimationFrame(frame);
  } else {
    cancelAnimationFrame(pending);
    pending = lastFrame = null;
    if (active) figures.forEach(figure => draw(figure, elapsed));
  }
}

screen.addEventListener('previewchange', syncPlayback);
motion.addEventListener('change', syncPlayback);
document.addEventListener('visibilitychange', syncPlayback);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    onPage = entry.isIntersecting;
    syncPlayback();
  }).observe(screen);
}
list.addEventListener('click', event => {
  const star = event.target.closest('.exercise-star');
  if (!star) return;
  star.setAttribute('aria-pressed', String(star.getAttribute('aria-pressed') !== 'true'));
  const sorted = Array.from(list.children).sort((a, b) => {
    const favorite = row => Number(row.querySelector('button').getAttribute('aria-pressed') === 'true');
    return favorite(b) - favorite(a) || Number(a.dataset.phaseIndex) - Number(b.dataset.phaseIndex);
  });
  // Move only displaced rows, keeping their canvas and animation state.
  sorted.forEach((row, i) => {
    if (list.children[i] !== row) list.insertBefore(row, list.children[i]);
  });
  star.focus({preventScroll: true});
});
syncPlayback();
})();
