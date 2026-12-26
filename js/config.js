// Central configuration for the Typing Maestro official website.
// Update PUBLISHER / CONTACT details here and they propagate across pages.

export const APP_CONFIG = {
  appName: 'Typing Maestro',
  tagline: 'Bilingual English & Hindi Typing Velocity, Exam Simulation, Arcade & Live Multiplayer HUD',
  publisher: 'Typing Maestro (ammaurya1947)',
  packageId: 'com.typingmaestro.hud',
  siteUrl: 'https://ammaurya1947.github.io/typing-maestro-website/',
  privacyUrl: 'https://ammaurya1947.github.io/typing-maestro-website/privacy.html',
  appRepoOwner: 'ammaurya1947',
  appRepoName: 'Antigem-typing-code',
  appRepoUrl: 'https://github.com/ammaurya1947/Antigem-typing-code',
  issuesUrl: 'https://github.com/ammaurya1947/Antigem-typing-code/issues',
  websiteRepoOwner: 'ammaurya1947',
  websiteRepoName: 'typing-maestro-website',
  websiteRepoBranch: 'main',
  websiteRepoUrl: 'https://github.com/ammaurya1947/typing-maestro-website',
  firebaseRtdbUrl: 'https://typing-maestro-antigem-default-rtdb.firebaseio.com',
  privacyEffectiveDate: 'December 26, 2026',
  // Optional support email (leave empty to route support through Feedback/Message Box & GitHub Issues)
  supportEmail: '',
  maxBrowserUploadBytes: 45 * 1024 * 1024, // 45 MB practical limit for GitHub Contents API (base64 overhead)
};

export const PLATFORM_META = {
  android: {
    id: 'android',
    name: 'Android',
    badge: 'Mobile & Tablet',
    extensions: ['.apk', '.aab'],
    accept: '.apk,.aab',
    defaultMinOs: 'Android 8.0+ (arm64-v8a)',
    installSteps: [
      'Download the signed .apk package directly to your Android phone or tablet.',
      'Open the downloaded file from your Notifications or Downloads manager.',
      'If prompted, allow installation from your browser ("Install unknown apps"), then tap Install.',
      'Launch Typing Maestro — supports portrait browsing and landscape immersive typing with physical or touch keyboards.'
    ],
  },
  windows: {
    id: 'windows',
    name: 'Windows',
    badge: 'Desktop PC',
    extensions: ['.exe', '.msi', '.msix', '.zip'],
    accept: '.exe,.msi,.msix,.zip',
    defaultMinOs: 'Windows 10 / 11 (64-bit)',
    installSteps: [
      'Download the Windows installer (.exe / .msi) or portable .zip archive.',
      'If Windows SmartScreen prompts for an unsigned indie build, click "More info" -> "Run anyway" (verify SHA-256 checksum first).',
      'Complete setup or extract the archive and launch typing_maestro_hud.exe.'
    ],
  },
  macos: {
    id: 'macos',
    name: 'macOS',
    badge: 'Mac Desktop',
    extensions: ['.dmg', '.pkg', '.zip'],
    accept: '.dmg,.pkg,.zip',
    defaultMinOs: 'macOS 12 Monterey+ (Universal / Apple Silicon & Intel)',
    installSteps: [
      'Download the .dmg disk image, .pkg installer, or .zip bundle.',
      'Open the .dmg and drag Typing Maestro into your Applications folder.',
      'On first launch of an indie build, Control-click the app -> Open (or allow in System Settings -> Privacy & Security).'
    ],
  },
};
