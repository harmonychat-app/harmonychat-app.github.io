interface ReleaseAsset {
  name: string;
  browser_download_url: string;
}

interface Release {
  tag_name: string;
  assets: ReleaseAsset[];
  html_url: string;
}

const REPO = 'harmonychat-app/harmony';
const ASSET_MAP: Record<string, string> = {
  macos: 'harmony-desktop-darwin-arm64.zip',
  windows: 'harmony-desktop-windows-amd64.exe',
  linux: 'harmony-desktop-linux-amd64.tar.gz',
};

async function updateDownloadLinks() {
  const buttons = {
    macos: document.getElementById('dl-macos') as HTMLAnchorElement | null,
    windows: document.getElementById('dl-windows') as HTMLAnchorElement | null,
    linux: document.getElementById('dl-linux') as HTMLAnchorElement | null,
  };

  const versionBadge = document.getElementById('version-badge');

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=5`);
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);

    const releases: Release[] = await res.json();
    const release = releases.find((r) => r.assets.length > 0) ?? releases[0];
    if (!release) throw new Error('No releases found');

    const version = release.tag_name.replace(/^v/, '');

    for (const [platform, filename] of Object.entries(ASSET_MAP)) {
      const asset = release.assets.find((a) => a.name === filename);
      const btn = buttons[platform as keyof typeof buttons];
      if (btn && asset) {
        btn.href = asset.browser_download_url;
        btn.classList.add('ready');
      } else if (btn) {
        btn.href = release.html_url;
      }
    }

    if (versionBadge) {
      versionBadge.textContent = `v${version}`;
      versionBadge.classList.add('visible');
    }
  } catch {
    const fallback = `https://github.com/${REPO}/releases`;
    for (const btn of Object.values(buttons)) {
      if (btn && !btn.href) btn.href = fallback;
    }
  }
}

document.addEventListener('DOMContentLoaded', updateDownloadLinks);
