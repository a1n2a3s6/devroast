<div align="center">

[![DevRoast — Your GitHub has secrets](docs/og-image.png)](https://a1n2a3s6.github.io/devroast/)

# DevRoast

**Your GitHub has secrets.**

A free, open-source GitHub profile analyzer that turns real repository stats into a roast, a developer archetype, and a shareable identity card.

[**Try DevRoast**](https://a1n2a3s6.github.io/devroast/) · [See an example](https://a1n2a3s6.github.io/devroast/?user=octocat&mode=savage) · [Report a bug](https://github.com/a1n2a3s6/devroast/issues/new)

[![MIT License](https://img.shields.io/github/license/a1n2a3s6/devroast?style=flat-square&color=ff7048)](LICENSE)
[![Stars](https://img.shields.io/github/stars/a1n2a3s6/devroast?style=flat-square&color=ff7048)](https://github.com/a1n2a3s6/devroast/stargazers)
[![Issues](https://img.shields.io/github/issues/a1n2a3s6/devroast?style=flat-square&color=ff7048)](https://github.com/a1n2a3s6/devroast/issues)
[![No dependencies](https://img.shields.io/badge/runtime_dependencies-0-ff7048?style=flat-square)](#quick-start)
[![Local AI](https://img.shields.io/badge/local_AI-Ollama-ff7048?style=flat-square)](#optional-local-ai)

Built by **OutZeroLoop** · No login · No tracking · No API key

</div>

## What is DevRoast?

Most GitHub dashboards show you numbers. DevRoast gives them a personality.

Enter any public GitHub username, pick your roast intensity, and get a profile breakdown grounded in real public metadata. Download a shareable card, challenge your friends, and discover ways to improve your portfolio. There is no signup or paid API requirement.

> The score is a playful portfolio score, not a measure of programming skill. Public repositories do not represent a developer's entire work.

## Features

| Feature | What you get |
| :--- | :--- |
| **Real GitHub data** | Public repository counts, stars, recent activity, languages, and followers |
| **Three intensities** | Mild, Savage, and Brutal — plus rerolls |
| **Developer archetypes** | Discover a playful identity based on your portfolio |
| **Shareable card** | Export a 1080 × 1080 PNG and share result links |
| **Transparent score** | Understand each factor — no mysterious ranking algorithm |
| **Actionable tips** | Suggestions grounded in your public repository metadata |
| **Optional local AI** | Generate personalized roasts through Ollama on your machine |
| **Privacy-first** | No sign-in, no trackers, no private repository access |
| **Self-hostable** | Vanilla HTML, CSS, JavaScript, and a tiny dependency-free Node server |

## How it works

```mermaid
flowchart LR
    A[GitHub username] --> B[GitHub public API]
    B --> C[Portfolio analysis]
    C --> D[Score and archetype]
    C --> E[Roast engine]
    E --> F[Shareable card]
    D --> F
```

The default roast engine is rule-based, using actual public GitHub metadata. The local server optionally supports AI-generated jokes with Ollama.

## Quick start

You'll need **Node.js 20+**. No dependency installation is needed.

```bash
git clone https://github.com/a1n2a3s6/devroast.git
cd devroast
npm start
```

Open **http://127.0.0.1:4173** and enter a username.

### Optional local AI

Install [Ollama](https://ollama.com/) and start it. Pull an instruction model and configure the local server:

```bash
ollama pull llama3.2
OLLAMA_MODEL=llama3.2 npm start
```

Windows PowerShell:

```powershell
$env:OLLAMA_MODEL = "llama3.2"
npm start
```

After analyzing a real GitHub profile, select **Try local AI roast**. Only derived numeric metadata is provided to the local model. Code, repository names, private data, and API keys are never sent. The model may make mistakes; treat its output as entertainment.

## Score methodology

The score is the equal-weight average of four normalized factors:

| Factor | Calculation |
| :--- | :--- |
| Activity | Recent original repositories pushed in 90 days ÷ max(3, scanned originals) |
| Portfolio care | Percentage of scanned original repositories with descriptions |
| Community reach | Logarithmically scaled scanned repository stars and public followers |
| Exploration | Observed primary languages × 16, capped at 100 |

The app reads up to **200 public repositories**, ordered by most recent push. Forked repositories are excluded from detailed metrics. The interface labels partial sampling and uses repository counts for language preference, not lines of code.

GitHub's public API enforces rate limits. The hosted app uses no API key and cannot analyze private repositories.

## Project structure

```
devroast/
├── docs/                 # Static application and SEO assets
│   ├── index.html        # User interface
│   ├── styles.css        # Responsive visual system
│   ├── app.mjs           # Interactions, export, share
│   └── core.mjs          # Analysis, scoring, roast templates
├── server.mjs            # Optional local Ollama integration
├── tests/                # Automated tests
├── assets/               # Repository branding
└── .github/              # CI and community templates
```

## Self-host

The app is entirely static by default. Serve the contents of `docs/` using any static hosting provider. For GitHub Pages, choose the `main` branch and `/docs` folder in repository Settings → Pages. If you host a fork at a different origin, update the canonical URL, Open Graph URLs, and sitemap to match.

The local AI server is optional and is not deployed by the static host.

## Contributing

We welcome pull requests for new roast templates, translations, accessibility improvements, archetypes, and bug fixes. See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow. All jokes should remain playful and data-backed.

```bash
npm test
```

## Roadmap

- [ ] More community-contributed archetypes and roast templates
- [ ] Profile battles and side-by-side comparisons
- [ ] Localization
- [ ] Optional customizable share card themes

## License

DevRoast is MIT-licensed. See [LICENSE](LICENSE).

<div align="center">

**If DevRoast made you laugh, give the repository a star.**

[Star DevRoast on GitHub](https://github.com/a1n2a3s6/devroast) · Built by OutZeroLoop

</div>
