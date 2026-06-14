# AI Conference Website

A modern, responsive single-page website presenting a conference on Artificial Intelligence — from history and fundamentals to risks and the future.

## Features

- 🎨 Modern design inspired by Apple, Stripe, and OpenAI
- 🌓 Dark mode with persistent preference
- 🔍 Full-text search with keyboard navigation
- 📑 Dynamic table of contents
- 📊 Canvas charts (scaling laws, economic impact)
- ⏱️ Interactive timeline (1950–2024)
- ✨ Scroll-triggered reveal animations
- 📱 Fully responsive (mobile, tablet, desktop)
- 📏 Reading progress bar
- ♿ Accessible (ARIA labels, keyboard support)

## Quick Start

```bash
cd "presnetation ai"
python3 -m http.server 3000
```

Then open **http://localhost:3000** in your browser.

## Structure

```
presnetation ai/
├── index.html      # Main page (9 sections)
├── css/
│   └── style.css   # Stylesheet
├── js/
│   └── main.js     # All interactivity
└── README.md
```

## Sections

1. **What is AI?** — Definition, levels (ANI/AGI/ASI), ML, Deep Learning, NLP
2. **History** — Timeline from Turing Test to Multimodal AI
3. **How It Works** — Data pipeline, Transformer architecture, scaling laws
4. **Use Cases** — Healthcare, Education, Industry, Cybersecurity, Creativity, Development
5. **Economic Revolution** — GDP impact, workforce transformation
6. **Risks & Limitations** — Bias, privacy, disinformation, energy, job loss, existential risk
7. **The Future** — Advanced robotics, agentic AI, quantum AI
8. **Conclusion** — Key takeaways

## Tech Stack

- HTML5, CSS3 (custom properties, grid, flexbox)
- Vanilla JavaScript (no frameworks)
- Font Awesome icons
- Google Fonts (Inter, JetBrains Mono)