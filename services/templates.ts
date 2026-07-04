import { Template } from '../types';

// ─── Starter templates ───────────────────────────────────────────────────────

const WEB_STARTER: Record<string, string> = {
  'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Website</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="card">
    <h1>Hello, world 👋</h1>
    <p>Edit <code>index.html</code>, <code>styles.css</code> or <code>script.js</code> — the preview updates as you type.</p>
    <button id="cta">Click me</button>
    <p id="output"></p>
  </main>
  <script src="script.js"></script>
</body>
</html>
`,
  'styles.css': `* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: linear-gradient(135deg, #0f172a, #1e3a5f);
  color: #f1f5f9;
}

.card {
  text-align: center;
  padding: 3rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(8px);
}

code {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

button {
  margin-top: 1rem;
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  background: #137fec;
  color: white;
  font-size: 1rem;
  cursor: pointer;
}

button:hover { background: #0f6fd4; }
`,
  'script.js': `const button = document.getElementById('cta');
const output = document.getElementById('output');

let clicks = 0;

button.addEventListener('click', () => {
  clicks++;
  output.textContent = \`You clicked \${clicks} time\${clicks === 1 ? '' : 's'}! 🎉\`;
  console.log('Button clicked', clicks);
});

console.log('App loaded ✨');
`,
};

const LANDING_STARTER: Record<string, string> = {
  'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nova — Launch faster</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header class="nav">
    <span class="logo">◆ Nova</span>
    <nav>
      <a href="#features">Features</a>
      <a href="#pricing">Pricing</a>
      <a class="btn small" href="#">Sign up</a>
    </nav>
  </header>

  <section class="hero">
    <h1>Ship your ideas<br><span class="accent">10× faster</span></h1>
    <p>Nova is the all-in-one toolkit for building and launching products people love.</p>
    <div class="actions">
      <a class="btn" href="#">Get started free</a>
      <a class="btn ghost" href="#">Watch demo</a>
    </div>
  </section>

  <section id="features" class="features">
    <div class="feature"><h3>⚡ Instant</h3><p>Zero-config deploys in seconds, not hours.</p></div>
    <div class="feature"><h3>🔒 Secure</h3><p>Enterprise-grade security out of the box.</p></div>
    <div class="feature"><h3>📈 Scalable</h3><p>From first user to first million.</p></div>
  </section>

  <footer>Built with RichieStudio</footer>
  <script src="script.js"></script>
</body>
</html>
`,
  'styles.css': `* { margin: 0; box-sizing: border-box; }

body {
  font-family: system-ui, sans-serif;
  background: #0b1120;
  color: #e2e8f0;
  line-height: 1.6;
}

.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 48px;
}

.logo { font-weight: 800; font-size: 1.2rem; color: #7aa2f7; }

.nav nav { display: flex; gap: 24px; align-items: center; }
.nav a { color: #94a3b8; text-decoration: none; }
.nav a:hover { color: #fff; }

.hero { text-align: center; padding: 110px 24px 90px; }
.hero h1 { font-size: clamp(2.4rem, 6vw, 4.2rem); line-height: 1.1; font-weight: 800; }
.accent {
  background: linear-gradient(90deg, #137fec, #818cf8);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero p { margin: 20px auto 0; max-width: 460px; color: #94a3b8; font-size: 1.1rem; }

.actions { margin-top: 36px; display: flex; gap: 14px; justify-content: center; }

.btn {
  display: inline-block;
  padding: 12px 28px;
  border-radius: 10px;
  background: #137fec;
  color: #fff;
  text-decoration: none;
  font-weight: 600;
}
.btn:hover { background: #0f6fd4; }
.btn.ghost { background: transparent; border: 1px solid #334155; color: #e2e8f0; }
.btn.small { padding: 8px 18px; }

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  max-width: 960px;
  margin: 0 auto;
  padding: 0 24px 90px;
}
.feature {
  padding: 28px;
  border-radius: 14px;
  background: #111a2e;
  border: 1px solid #1e293b;
}
.feature h3 { margin-bottom: 8px; }
.feature p { color: #94a3b8; font-size: 0.95rem; }

footer { text-align: center; padding: 32px; color: #475569; font-size: 0.85rem; }
`,
  'script.js': `// Smooth-scroll anchor links
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

console.log('Landing page ready 🚀');
`,
};

const JS_STARTER: Record<string, string> = {
  'script.js': `// JavaScript playground — output shows up in the Console panel ⤵

const fib = (n) => (n <= 1 ? n : fib(n - 1) + fib(n - 2));

console.log('First 10 Fibonacci numbers:');
console.log(Array.from({ length: 10 }, (_, i) => fib(i)).join(', '));

const user = { name: 'Richie', role: 'builder', stack: ['html', 'css', 'js'] };
console.log('An object:', user);

console.warn('A warning looks like this');
console.info('Tip: press Run (or enable auto-run) to re-execute');
`,
  'README.md': `# JS Playground

Write JavaScript in \`script.js\` and watch the **Console** panel.

- \`console.log / info / warn / error\` are all captured
- Runtime errors and unhandled promise rejections show up too
`,
};

const REACT_STARTER: Record<string, string> = {
  'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>React App</title>
  <link rel="stylesheet" href="styles.css">
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" src="app.jsx"></script>
</body>
</html>
`,
  'app.jsx': `const { useState } = React;

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="counter">
      <h1>React Counter</h1>
      <p className="count">{count}</p>
      <div className="row">
        <button onClick={() => setCount(count - 1)}>−</button>
        <button onClick={() => setCount(0)}>Reset</button>
        <button onClick={() => setCount(count + 1)}>+</button>
      </div>
      <p className="hint">Edit <code>app.jsx</code> to change this component</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Counter />);
console.log('React app mounted ⚛️');
`,
  'styles.css': `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f1f5f9;
}

.counter { text-align: center; }
.count { font-size: 4rem; font-weight: 800; margin: 8px 0 20px; color: #7aa2f7; }
.row { display: flex; gap: 10px; justify-content: center; }

button {
  min-width: 64px;
  padding: 12px 0;
  font-size: 1.2rem;
  border: 1px solid #334155;
  border-radius: 10px;
  background: #1e293b;
  color: #f1f5f9;
  cursor: pointer;
}
button:hover { background: #334155; }

.hint { margin-top: 28px; color: #64748b; font-size: 0.85rem; }
code { background: #1e293b; padding: 2px 6px; border-radius: 4px; }
`,
};

const CANVAS_STARTER: Record<string, string> = {
  'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canvas Playground</title>
  <style>
    body { margin: 0; overflow: hidden; background: #0b1120; }
    canvas { display: block; }
  </style>
</head>
<body>
  <canvas id="canvas"></canvas>
  <script src="game.js"></script>
</body>
</html>
`,
  'game.js': `const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const resize = () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
};
resize();
window.addEventListener('resize', resize);

const COLORS = ['#137fec', '#818cf8', '#34d399', '#fb923c', '#f472b6'];

const balls = Array.from({ length: 24 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  r: 6 + Math.random() * 18,
  dx: (Math.random() - 0.5) * 5,
  dy: (Math.random() - 0.5) * 5,
  color: COLORS[Math.floor(Math.random() * COLORS.length)],
}));

// Click to scatter the balls
canvas.addEventListener('pointerdown', (e) => {
  for (const b of balls) {
    const dist = Math.hypot(b.x - e.clientX, b.y - e.clientY) || 1;
    b.dx += ((b.x - e.clientX) / dist) * 6;
    b.dy += ((b.y - e.clientY) / dist) * 6;
  }
});

function tick() {
  ctx.fillStyle = 'rgba(11, 17, 32, 0.3)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const b of balls) {
    b.x += b.dx;
    b.y += b.dy;
    b.dx *= 0.995;
    b.dy *= 0.995;
    if (b.x < b.r || b.x > canvas.width - b.r) b.dx *= -1;
    if (b.y < b.r || b.y > canvas.height - b.r) b.dy *= -1;

    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = b.color;
    ctx.fill();
  }
  requestAnimationFrame(tick);
}

tick();
console.log('Canvas running — click anywhere to scatter 🎨');
`,
};

const BLANK_STARTER: Record<string, string> = {
  'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Project</title>
</head>
<body>

</body>
</html>
`,
};

export const TEMPLATES: Template[] = [
  {
    id: 'web',
    name: 'Website',
    description: 'HTML, CSS & JavaScript starter with live reload',
    icon: 'language',
    accent: '#137fec',
    files: WEB_STARTER,
  },
  {
    id: 'landing',
    name: 'Landing Page',
    description: 'Polished marketing page with hero & features',
    icon: 'rocket_launch',
    accent: '#818cf8',
    files: LANDING_STARTER,
  },
  {
    id: 'react',
    name: 'React App',
    description: 'React 18 + JSX via CDN, no build step',
    icon: 'deployed_code',
    accent: '#34d399',
    files: REACT_STARTER,
  },
  {
    id: 'js',
    name: 'JS Playground',
    description: 'Pure JavaScript with a live console',
    icon: 'terminal',
    accent: '#f59e0b',
    files: JS_STARTER,
  },
  {
    id: 'canvas',
    name: 'Canvas Art',
    description: 'Interactive canvas animation playground',
    icon: 'brush',
    accent: '#f472b6',
    files: CANVAS_STARTER,
  },
  {
    id: 'blank',
    name: 'Blank',
    description: 'Empty HTML file — start from scratch',
    icon: 'add_box',
    accent: '#64748b',
    files: BLANK_STARTER,
  },
];

export const templateById = (id: string): Template =>
  TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
