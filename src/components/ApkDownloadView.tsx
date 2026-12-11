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
    link.download = 'airnano-apk-qr.png';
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
      label: 'latest-debug Tag',
      url: `https://github.com/${cleanRepo}/releases/download/latest-debug/${APK_FILENAME}`,
    },
    {
      id: 'releases',
      label: 'GitHub Releases',
      url: `https://github.com/${cleanRepo}/releases`,
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
      {/* QR Code Card */}
      <div className="lg:col-span-5 bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col items-center text-center gap-4">
        <div className="w-full flex items-center justify-between pb-3 border-b border-white/10 text-left">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Scan to Download APK
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Point your Android camera at the QR code
            </p>
          </div>
          <QrCode className="w-5 h-5 text-emerald-400 shrink-0" />
        </div>

        <div className="p-4 bg-white rounded-2xl shadow-lg">
          {qrError ? (
            <div className="w-[220px] h-[220px] sm:w-[240px] sm:h-[240px] flex items-center justify-center text-xs text-red-600 p-4">
              {qrError}
            </div>
          ) : qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${targetUrl}`}
              className="w-[220px] h-[220px] sm:w-[240px] sm:h-[240px] block"
            />
          ) : (
            <div className="w-[220px] h-[220px] sm:w-[240px] sm:h-[240px] bg-slate-200 rounded-lg" />
          )}
        </div>

        <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleDownloadQrPng}
            disabled={!qrDataUrl}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Save QR PNG</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-white/10 bg-[#0B1017] text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Direct Link & Installation Details */}
      <div className="lg:col-span-7 space-y-4 sm:space-y-5">
        <div className="bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Direct APK Download Target
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure your GitHub repository and verify the published APK asset
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCheckRelease}
                disabled={releaseCheck.status === 'checking'}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    releaseCheck.status === 'checking' ? 'animate-spin' : ''
                  }`}
                />
                <span>Check APK</span>
              </button>
              <button
                type="button"
                onClick={handleResetDefault}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-[#0B1017] text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {releaseCheck.status === 'ready' && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-200">
              APK verified on GitHub Releases ({releaseCheck.tag} · {releaseCheck.sizeMb} MB). QR code and download button are live.
            </div>
          )}

          {releaseCheck.status === 'missing' && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200 leading-relaxed">
              {releaseCheck.message}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="repo-slug-input"
              className="block text-xs font-medium text-slate-300"
            >
              GitHub Repository (owner/repo)
            </label>
            <input
              id="repo-slug-input"
              type="text"
              value={repoSlug}
              onChange={(e) => handleRepoChange(e.target.value)}
              placeholder="rudysoobran/aeronano-apk"
              className="w-full min-h-[44px] px-3 py-2 text-xs font-mono bg-[#0B1017] border border-white/10 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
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
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-semibold'
                      : 'bg-[#0B1017] border-white/10 text-slate-300 hover:bg-slate-800'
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
              className="block text-xs font-medium text-slate-300"
            >
              Encoded QR URL
            </label>
            <input
              id="apk-url-input"
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-xs font-mono bg-[#0B1017] border border-white/10 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={targetUrl.trim() || buildLatestApkUrl(cleanRepo)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Download APK</span>
            </a>

            <a
              href={`https://github.com/${cleanRepo}/actions/workflows/build-debug-apk.yml`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 bg-[#0B1017] text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>GitHub Actions</span>
            </a>
          </div>
        </div>

        <div className="bg-[#10161F] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-100">
            Why a GitHub APK Link Shows 404 (and How to Fix It)
          </h3>
          <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <li>
              <span className="font-semibold text-slate-100">Push this project to GitHub:</span> Ensure this codebase (including <span className="font-mono text-slate-100">.github/workflows/build-debug-apk.yml</span>) is pushed to <span className="font-mono text-slate-100">github.com/{cleanRepo}</span> on the <span className="font-mono text-slate-100">main</span> or <span className="font-mono text-slate-100">master</span> branch.
            </li>
            <li>
              <span className="font-semibold text-slate-100">Wait for Actions to finish:</span> Open the <span className="font-medium text-slate-100">Actions</span> tab in your repository and verify <span className="font-medium text-slate-100">Build &amp; Release Android Debug APK</span> completed with a green checkmark.
            </li>
            <li>
              <span className="font-semibold text-slate-100">Make the repository Public:</span> GitHub returns <span className="font-mono">404</span> when scanning a release link from a phone if the repository is Private. Set repository visibility to <span className="font-medium text-slate-100">Public</span>.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
