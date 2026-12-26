// Two blocks and a wall. Every collision is worked out exactly, so none is missed however fast they come.

(() => {
  const START_SMALL = 1; // metres from the wall; further out, the last collision happens out of the picture
  const START_BIG = 7;
  const SPEED = 2; // of the big block at the start, metres per second
  const SMALL_SIZE = 0.9;
  const BIG_SIZES = { 1: 0.9, 100: 1.5, 10000: 1.9, 1000000: 2.3, 100000000: 2.6 };
  const FASTEST_TURN = 1; // slow the film down so the point goes round the circle at most this fast (radians/second)
  const SUBSTEPS = 40;

  const $ = (id) => document.getElementById(id);
  const track = $('track');
  const circle = $('circle');
  const toggle = $('toggle');
  const colour = (name) => getComputedStyle(track).getPropertyValue(name).trim();

  let mass; // of the big block; the small one is 1 kg
  let small, big; // position (free space to the left, not counting the other block's width) and velocity
  let count;
  let corners; // every pair of velocities so far, as points on a circle of radius 1
  let drawn; // how many of them are on the canvas
  let slowdown;
  let running;
  let lastTime;
  let audio;

  const finished = () => big.v >= small.v && small.v >= 0;
  const done = () => finished() && big.x >= START_BIG;

  /** Move both blocks on by `seconds`, stopping at every collision on the way. */
  function advance(seconds) {
    while (true) {
      const toWall = small.v < 0 ? -small.x / small.v : Infinity;
      const toBlock = small.v > big.v ? (big.x - small.x) / (small.v - big.v) : Infinity;
      const next = Math.max(0, Math.min(toWall, toBlock));
      if (next > seconds) break;

      small.x += small.v * next;
      big.x += big.v * next;
      seconds -= next;
      if (toWall < toBlock) {
        small.x = 0;
        small.v = -small.v;
      } else {
        small.x = big.x;
        const together = (small.v + mass * big.v) / (1 + mass); // the speed of their centre of mass
        small.v = 2 * together - small.v;
        big.v = 2 * together - big.v;
      }
      count++;
      corners.push(corner());
    }
    small.x += small.v * seconds;
    big.x += big.v * seconds;
  }

  /** The two velocities as a point. Energy never changes, so it is always on the same circle. */
  const corner = () => [big.v / SPEED, small.v / (SPEED * Math.sqrt(mass))];

  /** How many times slower than real time to show this moment. */
  function slowdownNow() {
    const turn = (SPEED * START_SMALL) / Math.sqrt(mass) / (big.x ** 2 + small.x ** 2 / mass);
    return Math.max(1, turn / FASTEST_TURN);
  }

  // Drawing

  function drawTrack() {
    const pen = track.getContext('2d');
    const metre = 100;
    const floor = track.height - 10;
    const wall = 12;
    pen.clearRect(0, 0, track.width, track.height);
    pen.fillStyle = colour('--muted');
    pen.fillRect(wall - 4, 20, 4, floor - 20);
    pen.fillRect(wall - 4, floor, track.width, 3);

    const textSize = track.clientWidth < 500 ? 46 : 34; // the picture is shrunk to fit small screens
    pen.font = `${textSize}px ${getComputedStyle(track).fontFamily}`;
    pen.textAlign = 'center';
    const block = (x, size, kilograms, fill) => {
      const left = wall + x * metre;
      pen.fillStyle = fill;
      pen.fillRect(left, floor - size * metre, size * metre, size * metre);
      pen.fillStyle = colour('--text');
      pen.fillText(`${kilograms.toLocaleString('en')} kg`, left + (size * metre) / 2, floor - size * metre - 14);
    };
    block(small.x, SMALL_SIZE, 1, colour('--other'));
    block(big.x + SMALL_SIZE, BIG_SIZES[mass], mass, colour('--ink'));
  }

  /** Adds the new corners only: there can be tens of thousands. */
  function drawCircle() {
    const pen = circle.getContext('2d');
    const middle = circle.width / 2;
    const radius = middle - 14;
    const at = ([x, y]) => [middle + x * radius, middle - y * radius];
    if (drawn === 0) {
      pen.clearRect(0, 0, circle.width, circle.height);
      pen.strokeStyle = colour('--line');
      pen.lineWidth = 2;
      pen.beginPath();
      pen.arc(middle, middle, radius, 0, 2 * Math.PI);
      pen.stroke();
    }
    pen.strokeStyle = pen.fillStyle = colour('--ink');
    pen.lineWidth = 2;
    pen.beginPath();
    for (let i = Math.max(1, drawn); i < corners.length; i++) {
      pen.moveTo(...at(corners[i - 1]));
      pen.lineTo(...at(corners[i]));
    }
    // With hundreds of lines or more they would only fill the circle in, so just mark its edge.
    if (mass <= 100) pen.stroke();
    const dot = mass > 100 ? 3 : 7;
    for (let i = drawn; i < corners.length; i++) {
      const [x, y] = at(corners[i]);
      pen.beginPath();
      pen.arc(x, y, dot, 0, 2 * Math.PI);
      pen.fill();
    }
    drawn = corners.length;
  }

  function show() {
    drawTrack();
    drawCircle();
    $('count').textContent = count.toLocaleString('en');
    $('slowdown').textContent = slowdown < 1.05 ? 'Real time' : `${Number(slowdown.toPrecision(2)).toLocaleString('en')}× slower`;
    toggle.disabled = done();
    toggle.textContent = done() ? 'Done' : running ? 'Pause' : 'Continue';
  }

  /** A short wooden click. */
  function click() {
    const now = audio.currentTime;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 900;
    volume.gain.setValueAtTime(0.25, now);
    volume.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    tone.connect(volume).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.06);
  }

  function step(seconds) {
    for (let i = 0; i < SUBSTEPS && !done(); i++) {
      slowdown = slowdownNow();
      advance(seconds / SUBSTEPS / slowdown);
    }
  }

  function frame(time) {
    if (running && !done()) {
      const before = count;
      step(Math.min(0.05, (time - (lastTime ?? time)) / 1000));
      if (count > before && $('sound').checked) click();
      show();
    }
    lastTime = time;
    requestAnimationFrame(frame);
  }

  function start() {
    mass = Number($('mass').value);
    small = { x: START_SMALL, v: 0 };
    big = { x: START_BIG, v: -SPEED };
    count = 0;
    corners = [corner()];
    drawn = 0;
    slowdown = 1;
    running = true;
    // For people who have animations turned off, go straight to the end.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) while (!done()) step(0.05);
    show();
  }

  $('mass').addEventListener('change', start);
  $('restart').addEventListener('click', start);
  toggle.addEventListener('click', () => {
    running = !running;
    show();
  });
  $('sound').addEventListener('change', () => {
    audio ??= new AudioContext(); // browsers allow sound only after a click
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    drawn = 0;
    show();
  });

  start();
  requestAnimationFrame(frame);
})();
