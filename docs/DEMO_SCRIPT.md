# AlterVue — GenHacks 2026 Hackathon Demonstration Script

1. **Landing Page (`/`)**:
   - Show the AlterVue brand ("See the web through different eyes.") and the interactive hero comparison slider switching between **Original**, **Deuteranopia**, **Protanopia**, **Tritanopia**, **Low Contrast**, and **Improved Version**.
2. **Interactive NovaCart Demo & Keyboard Journey (`/demo`)**:
   - Open NovaCart Original. Start the **Keyboard-Only Journey Timer** and attempt to navigate to a product and checkout using `Tab`. Notice missing focus rings and unlabelled "+" buttons.
   - Switch Perspective to **Deuteranopia** to show how red/green stock dots become indistinguishable without text labels.
   - Click **Run Real Audit on Original** to launch a live Playwright + axe-core scan (`demo://novacart`).
3. **Eagle Vision Live Progress (`/scan/:id/progress`)**:
   - Watch real stage-by-stage progress as Playwright captures a full-page screenshot and runs `axe-core` WCAG 2.2 AA rules.
4. **Three-Panel Scan Studio (`/scan/:id/overview`)**:
   - Show the transparent Automated-Check Indicator, critical/serious counts, and the **Accessibility Heatmap** overlaid on the real screenshot.
5. **Vision Simulation Studio (`/scan/:id/simulator`)**:
   - Demonstrate split-view simulations across all 12 modes, including Peripheral Restriction and Central Obstruction.
6. **Keyboard & Screen Reader Inspectors (`/scan/:id/keyboard`, `/scan/:id/reader`)**:
   - Step through the sequential focus timeline and trigger the Web Speech API "Read Aloud" semantics preview.
7. **AI Fix Engine & Automated Verification (`/scan/:id/fixes`, `/scan/:id/verify`)**:
   - Generate a fix for `color-contrast`, click **Apply to Isolated Preview**, and run **Automated Verification** to re-run `axe-core` and prove the indicator improves with zero regressions.
8. **Comparison & Branded PDF Report (`/scan/:id/compare`, `/reports`)**:
   - Slide between Original and Verified Preview, then generate and download a branded AlterVue PDF report.
