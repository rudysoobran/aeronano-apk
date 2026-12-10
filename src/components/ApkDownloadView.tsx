import {
  Check,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

const DEFAULT_REPO = 'rudysoobran/aeronano-apk';
const APK_FILENAME = 'AeroNano-8CH-debug.apk';
const REPO_STORAGE_KEY = 'aeronano_github_repo_v1';

type ReleaseCheckState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'ready'; tag: string; sizeMb: string; downloadUrl: string }
  | { status: 'missing'; message: string };

function buildLatestApkUrl(repo: string): string {
  const cleanRepo = repo.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '') || DEFAULT_REPO;
  return `https://github.com/${cleanRepo}/releases/latest/download/${APK_FILENAME}`;
}

export function ApkDownloadView() {
  const [repoSlug, setRepoSlug] = useState<string>(() => {
    try {
      return localStorage.getItem(REPO_STORAGE_KEY) || DEFAULT_REPO;
    } catch {
      return DEFAULT_REPO;
    }
  });
  const [targetUrl, setTargetUrl] = useState<string>(() => buildLatestApkUrl(repoSlug));
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [releaseCheck, setReleaseCheck] = useState<ReleaseCheckState>({ status: 'idle' });

  const cleanRepo =
    repoSlug.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '') ||
    DEFAULT_REPO;

  useEffect(() => {
    try {
      localStorage.setItem(REPO_STORAGE_KEY, cleanRepo);
    } catch {
      // ignore
    }
  }, [cleanRepo]);

  useEffect(() => {
    let cancelled = false;
    const clean = targetUrl.trim() || buildLatestApkUrl(cleanRepo);

    QRCode.toDataURL(clean, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (!cancelled) {
          setQrDataUrl(url);
          setQrError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setQrError(err instanceof Error ? err.message : 'Unable to generate QR code');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [targetUrl, cleanRepo]);

  const handleRepoChange = (nextRepo: string) => {
    setRepoSlug(nextRepo);
    setTargetUrl(buildLatestApkUrl(nextRepo));
    setReleaseCheck({ status: 'idle' });
  };

  const handleResetDefault = () => {
    setRepoSlug(DEFAULT_REPO);
    setTargetUrl(buildLatestApkUrl(DEFAULT_REPO));
    setReleaseCheck({ status: 'idle' });
  };

  const handleCheckRelease = async () => {
    setReleaseCheck({ status: 'checking' });
    try {
      const res = await fetch(`https://api.github.com/repos/${cleanRepo}/releases/latest`);
      if (res.status === 404) {
        setReleaseCheck({
          status: 'missing',
          message: `No public release found at github.com/${cleanRepo}. Push this project to GitHub, make sure the repo is Public (for direct QR downloads), and let the "Build & Release Android Debug APK" workflow finish in Actions.`,
        });
        return;
      }
      if (!res.ok) {
        setReleaseCheck({
          status: 'missing',
          message: `GitHub returned HTTP ${res.status}. Open the Actions tab to verify the APK workflow run.`,
        });
        return;
      }
      const data = (await res.json()) as {
        tag_name?: string;
        assets?: Array<{ name: string; size: number; browser_download_url: string }>;
      };
      const apkAsset = data.assets?.find((a) => a.name.endsWith('.apk'));
      if (!apkAsset) {
        setReleaseCheck({
          status: 'missing',
          message: `Release ${data.tag_name ?? ''} exists, but no .apk file is attached yet. Re-run the Build Debug APK workflow in GitHub Actions.`,
        });
        return;
      }
      setReleaseCheck({
        status: 'ready',
        tag: data.tag_name ?? 'latest',
        sizeMb: (apkAsset.size / (1024 * 1024)).toFixed(2),
        downloadUrl: apkAsset.browser_download_url,
      });
      setTargetUrl(apkAsset.browser_download_url);
    } catch {
      setReleaseCheck({
        status: 'missing',
        message: 'Could not reach GitHub API from browser. Check your internet connection or open GitHub Releases directly.',
      });
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl.trim() || buildLatestApkUrl(cleanRepo));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'aeronano-8ch-apk-qr.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const quickTargets = [
    {
      id: 'latest',
      label: 'Latest Direct APK',
      url: `https://github.com/${cleanRepo}/releases/latest/download/${APK_FILENAME}`,
    },
    {
      id: 'tag',
      label: 'latest-debug Tag APK',
      url: `https://github.com/${cleanRepo}/releases/download/latest-debug/${APK_FILENAME}`,
    },
    {
      id: 'releases',
      label: 'GitHub Releases Page',
      url: `https://github.com/${cleanRepo}/releases`,
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* QR Code Card */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center text-center gap-4">
        <div className="w-full flex items-center justify-between pb-3 border-b border-slate-100 text-left">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Scan to Download APK
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Point your Android camera at the QR code
            </p>
          </div>
          <QrCode className="w-5 h-5 text-emerald-700 shrink-0" />
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-xs">
          {qrError ? (
            <div className="w-[240px] h-[240px] flex items-center justify-center text-xs text-red-600 p-4">
              {qrError}
            </div>
          ) : qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${targetUrl}`}
              className="w-[240px] h-[240px] block"
            />
          ) : (
            <div className="w-[240px] h-[240px] bg-gray-100 rounded-lg" />
          )}
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownloadQrPng}
            disabled={!qrDataUrl}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Save QR PNG</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>Copy APK Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Direct Link & Installation Details */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Direct APK Download Target
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure your GitHub repository and verify the published APK asset
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCheckRelease}
                disabled={releaseCheck.status === 'checking'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    releaseCheck.status === 'checking' ? 'animate-spin' : ''
                  }`}
                />
                <span>Check APK Status</span>
              </button>
              <button
                type="button"
                onClick={handleResetDefault}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {releaseCheck.status === 'ready' && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300 text-xs text-emerald-950">
              APK verified on GitHub Releases ({releaseCheck.tag} · {releaseCheck.sizeMb} MB). QR code and download button are live.
            </div>
          )}

          {releaseCheck.status === 'missing' && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 leading-relaxed">
              {releaseCheck.message}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="repo-slug-input"
              className="block text-xs font-medium text-slate-700"
            >
              GitHub Repository (owner/repo)
            </label>
            <input
              id="repo-slug-input"
              type="text"
              value={repoSlug}
              onChange={(e) => handleRepoChange(e.target.value)}
              placeholder="rudysoobran/aeronano-apk"
              className="w-full px-3 py-2 text-xs font-mono bg-gray-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {quickTargets.map((item) => {
              const active = targetUrl === item.url;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTargetUrl(item.url)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-emerald-600 border-emerald-700 text-white'
                      : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="apk-url-input"
              className="block text-xs font-medium text-slate-700"
            >
              Encoded QR URL
            </label>
            <input
              id="apk-url-input"
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-gray-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={targetUrl.trim() || buildLatestApkUrl(cleanRepo)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Download {APK_FILENAME}</span>
            </a>

            <a
              href={`https://github.com/${cleanRepo}/actions/workflows/build-debug-apk.yml`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-gray-50 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>GitHub Actions Builds</span>
            </a>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Why a GitHub APK Link Shows 404 (and How to Fix It)
          </h3>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1.5 leading-relaxed">
            <li>
              <span className="font-semibold text-slate-900">Push this project to GitHub:</span> Ensure this codebase (including <span className="font-mono text-slate-900">.github/workflows/build-debug-apk.yml</span>) is pushed to <span className="font-mono text-slate-900">github.com/{cleanRepo}</span> on the <span className="font-mono text-slate-900">main</span> or <span className="font-mono text-slate-900">master</span> branch.
            </li>
            <li>
              <span className="font-semibold text-slate-900">Wait for Actions to finish:</span> Open the <span className="font-medium">Actions</span> tab in your repository and verify <span className="font-medium">Build &amp; Release Android Debug APK</span> completed with a green checkmark (you can also click <span className="font-medium">Run workflow</span> manually).
            </li>
            <li>
              <span className="font-semibold text-slate-900">Make the repository Public:</span> GitHub returns <span className="font-mono">404</span> when scanning a release link from a phone if the repository is Private. Set repository visibility to <span className="font-medium">Public</span> (or sign in to GitHub on your phone browser and download from the Actions Artifacts tab).
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
