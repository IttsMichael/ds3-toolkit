import { render } from 'preact';
import '@fontsource/cinzel/latin-600.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import './style.css';

const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '');

function LandingPage() {
  return (
    <div class="landing">
      <main class="landing-main">
        <h1 class="landing-title">Dark Souls III</h1>
        <p class="landing-meta">Patch 1.15.2 · Base Game · Ashes of Ariandel · The Ringed City</p>

        <nav class="choice-grid" aria-label="Choose application">
          <a href={`${BASE}/calc/`} class="choice-card">
            <div class="choice-head">
              <span class="choice-name">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
                  <path d="m13 19 6-6" />
                  <path d="m16 16 4 4" />
                  <path d="m19 21 2-2" />
                </svg>
                Calculator
              </span>
              <span class="choice-arrow" aria-hidden="true">→</span>
            </div>
            <span class="choice-topics">Weapons · Buffs · Spells · Rings · Build Planner</span>
          </a>

          <a href={`${BASE}/wiki/`} class="choice-card">
            <div class="choice-head">
              <span class="choice-name">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                Wiki
              </span>
              <span class="choice-arrow" aria-hidden="true">→</span>
            </div>
            <span class="choice-topics">Areas · Bosses · Equipment · Items · NPCs · Lore</span>
          </a>
        </nav>
      </main>

      <footer class="landing-footer">
        <span>Unofficial fan project. Data from Dark Souls III 1.15.2.</span>
        <a href="https://github.com/IttsMichael/ds3-toolkit" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </footer>
    </div>
  );
}

render(<LandingPage />, document.getElementById('app')!);
