import {
  ArrowDown,
  ArrowUp,
  Bluetooth,
  Cable,
  Code2,
  Cpu,
  Gauge,
  Mic,
  Plus,
  Power,
  QrCode,
  Square,
  TabletSmartphone,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ApkDownloadView } from './components/ApkDownloadView';
import { ArduinoCodeView } from './components/ArduinoCodeView';
import { ChassisDiagram } from './components/ChassisDiagram';
import { M5Core2CodeView } from './components/M5Core2CodeView';
import { RelayBankPanel } from './components/RelayBankPanel';
import { WiringDiagramView } from './components/WiringDiagramView';
import { useSuspensionController } from './hooks/useSuspensionController';

type NavView = 'dashboard' | 'wiring' | 'm5core2' | 'uno' | 'apk';

export function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [newPresetName, setNewPresetName] = useState('');
  const [showPresetForm, setShowPresetForm] = useState(false);

  const {
    relays,
    axlePsi,
    tankPsi,
    presets,
    activePresetId,
    controlMode,
    setControlMode,
    activeLowLogic,
    setActiveLowLogic,
    bluetoothConnected,
    bluetoothVerified,
    connectedDeviceName,
    isConnecting,
    bluetoothError,
    bluetoothLogs,
    activeRelayCount,
    voiceSupported,
    voiceListening,
    voiceTranscript,
    voiceFeedback,
    voicePulseMs,
    setVoicePulseMs,
    startVoiceListening,
    stopVoiceListening,
    setSingleRelay,
    setAxleAction,
    setGroupAction,
    stopAll,
    applyPreset,
    saveCurrentAsPreset,
    deletePreset,
    connectBluetooth,
    disconnectBluetooth,
    verifyBluetoothConnection,
    clearLogs,
  } = useSuspensionController();

  const allInflating = relays[1] && relays[3];
  const allDeflating = relays[2] && relays[4];
  const frontInflating = relays[1];
  const frontDeflating = relays[2];
  const rearInflating = relays[3];
  const rearDeflating = relays[4];

  const handleGroupStart = (
    scope: 'all' | 'front' | 'rear',
    action: 'inflate' | 'deflate',
    currentlyActive: boolean
  ) => {
    if (controlMode === 'momentary') {
      setGroupAction(scope, action, true);
    } else {
      setGroupAction(scope, action, !currentlyActive);
    }
  };

  const handleGroupEnd = (
    scope: 'all' | 'front' | 'rear',
    action: 'inflate' | 'deflate'
  ) => {
    if (controlMode === 'momentary') {
      setGroupAction(scope, action, false);
    }
  };

  const navItems: Array<{
    id: NavView;
    label: string;
    shortLabel: string;
    icon: typeof Gauge;
  }> = [
    { id: 'dashboard', label: 'Suspension Control', shortLabel: 'Control', icon: Gauge },
    { id: 'wiring', label: 'Wiring Diagram', shortLabel: 'Wiring', icon: Cable },
    { id: 'm5core2', label: 'M5 Core2 Code', shortLabel: 'M5 Code', icon: TabletSmartphone },
    { id: 'uno', label: 'Arduino Uno Code', shortLabel: 'Uno', icon: Code2 },
    { id: 'apk', label: 'APK QR Download', shortLabel: 'APK', icon: QrCode },
  ];

  const viewTitle: Record<NavView, string> = {
    dashboard: 'Suspension Control',
    wiring: 'Wiring Diagram',
    m5core2: 'M5 Core2 AWS Code',
    uno: 'Arduino Uno Code',
    apk: 'APK QR Download',
  };

  const handleCreatePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;
    saveCurrentAsPreset(newPresetName);
    setNewPresetName('');
    setShowPresetForm(false);
  };

  return (
    <div className="min-h-screen bg-[#090D12] text-slate-100 flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Sidebar (>= lg) */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 bg-[#0D121A] border-r border-white/10 flex-col justify-between">
        <div>
          <div className="h-14 px-5 border-b border-white/10 flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-display font-bold text-base tracking-tight text-white whitespace-nowrap">
              AirNano
            </span>
          </div>

          <nav
            className="p-3 flex flex-col gap-1"
            aria-label="Primary workspace navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-200'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Hardware Summary Footer in Desktop Sidebar */}
        <div className="p-4 border-t border-white/10 space-y-2 text-xs text-slate-400">
          <div className="flex items-center justify-between">
            <span>Controller</span>
            <span className="font-mono text-slate-200">Arduino Uno</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Bluetooth</span>
            <span className="font-mono text-slate-200">M5 Core2 AWS</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Relay Bank</span>
            <span className="font-mono tabular-nums text-emerald-300">
              {activeRelayCount} / 4 Active
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Sticky Top Bar (52px on Samsung S20, 56px on Desktop) */}
        <header className="sticky top-0 z-30 h-[52px] lg:h-14 bg-[#0B0F15]/90 backdrop-blur-md border-b border-white/10 px-3.5 sm:px-5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Cpu className="w-4 h-4 text-emerald-400 shrink-0 lg:hidden" />
            <span className="font-display font-bold text-base tracking-tight text-white whitespace-nowrap shrink-0 lg:hidden">
              AirNano
            </span>
            <span className="hidden lg:inline text-xs text-slate-400">
              AirNano 4CH
            </span>
            <span className="hidden lg:inline text-xs text-slate-600">/</span>
            <h1 className="hidden lg:block text-sm sm:text-base font-semibold text-slate-100 truncate">
              {viewTitle[activeView]}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {bluetoothConnected ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={disconnectBluetooth}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-blue-500/40 bg-blue-500/15 text-xs font-medium text-blue-200 hover:bg-blue-500/25 transition-colors whitespace-nowrap"
                >
                  <Bluetooth className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="max-w-[96px] sm:max-w-none truncate">
                    {connectedDeviceName ?? 'M5 Core2'}
                  </span>
                  <span className="hidden sm:inline text-blue-300">
                    · {bluetoothVerified ? 'Verified' : 'Verifying'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void verifyBluetoothConnection()}
                  className="hidden sm:inline-flex min-h-[38px] items-center px-2.5 py-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors whitespace-nowrap"
                >
                  Verify
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={connectBluetooth}
                disabled={isConnecting}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <Bluetooth className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="sm:hidden">
                  {isConnecting ? 'Scanning...' : 'Connect BT'}
                </span>
                <span className="hidden sm:inline">
                  {isConnecting ? 'Scanning M5 Core2...' : 'Connect M5 Core2 Bluetooth'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={stopAll}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 text-xs font-semibold text-white hover:bg-red-500 active:scale-[0.97] transition-all whitespace-nowrap"
            >
              <Power className="w-3.5 h-3.5 shrink-0" />
              <span>All Off</span>
            </button>
          </div>
        </header>

        {/* Optional Bluetooth Notice / Error Banner */}
        {bluetoothError && (
          <div className="mx-3.5 sm:mx-5 mt-3 p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-xs text-amber-200 flex items-center justify-between gap-3">
            <span>{bluetoothError}</span>
            <span className="font-mono text-amber-300 shrink-0">
              Simulator
            </span>
          </div>
        )}

        {/* Workspace Viewport (Extra bottom padding on mobile for fixed S20 dock) */}
        <main className="flex-1 p-3.5 sm:p-5 pb-22 lg:pb-6 max-w-[1440px] w-full mx-auto space-y-4">
          {activeView === 'dashboard' && (
            <>
              {/* Primary Cockpit: Chassis Telemetry + Thumb-Zone Rocker Controls + Presets */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Left Column: Chassis Manifold Diagram & Live PSI Telemetry */}
                <div className="lg:col-span-12 xl:col-span-7 bg-[#10161F] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                  <ChassisDiagram
                    relays={relays}
                    axlePsi={axlePsi}
                    tankPsi={tankPsi}
                    controlMode={controlMode}
                    onChangeControlMode={(mode) => {
                      stopAll();
                      setControlMode(mode);
                    }}
                    onAxleAction={setAxleAction}
                  />
                </div>

                {/* Right Column: Thumb-Zone Axle / All-Wheel Rockers & Ride Height Presets */}
                <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-4">
                  {/* Axle & All-Wheel Tactile Rocker Panel */}
                  <div className="bg-[#10161F] border border-white/10 rounded-2xl p-3.5 sm:p-4">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                      <h3 className="text-sm font-semibold text-slate-100">
                        Axle &amp; All-Wheel Control
                      </h3>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        U/D · F/G · R/S
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-1 gap-3 pt-3">
                      {/* Front Axle */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">
                            Front Axle
                          </span>
                          <span className="font-mono text-slate-400">
                            CH1 · CH2
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onPointerDown={() =>
                              handleGroupStart('front', 'inflate', frontInflating)
                            }
                            onPointerUp={() => handleGroupEnd('front', 'inflate')}
                            onPointerLeave={() => handleGroupEnd('front', 'inflate')}
                            onPointerCancel={() => handleGroupEnd('front', 'inflate')}
                            className={`touch-rocker min-h-[50px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                              frontInflating
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25'
                                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/25'
                            }`}
                          >
                            <ArrowUp className="w-4 h-4 shrink-0" />
                            <span>Front Up</span>
                          </button>
                          <button
                            type="button"
                            onPointerDown={() =>
                              handleGroupStart('front', 'deflate', frontDeflating)
                            }
                            onPointerUp={() => handleGroupEnd('front', 'deflate')}
                            onPointerLeave={() => handleGroupEnd('front', 'deflate')}
                            onPointerCancel={() => handleGroupEnd('front', 'deflate')}
                            className={`touch-rocker min-h-[50px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                              frontDeflating
                                ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-md shadow-amber-500/25'
                                : 'bg-amber-500/12 border-amber-500/30 text-amber-200 hover:bg-amber-500/22'
                            }`}
                          >
                            <ArrowDown className="w-4 h-4 shrink-0" />
                            <span>Front Down</span>
                          </button>
                        </div>
                      </div>

                      {/* Rear Axle */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">
                            Rear Axle
                          </span>
                          <span className="font-mono text-slate-400">
                            CH3 · CH4
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onPointerDown={() =>
                              handleGroupStart('rear', 'inflate', rearInflating)
                            }
                            onPointerUp={() => handleGroupEnd('rear', 'inflate')}
                            onPointerLeave={() => handleGroupEnd('rear', 'inflate')}
                            onPointerCancel={() => handleGroupEnd('rear', 'inflate')}
                            className={`touch-rocker min-h-[50px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                              rearInflating
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25'
                                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/25'
                            }`}
                          >
                            <ArrowUp className="w-4 h-4 shrink-0" />
                            <span>Rear Up</span>
                          </button>
                          <button
                            type="button"
                            onPointerDown={() =>
                              handleGroupStart('rear', 'deflate', rearDeflating)
                            }
                            onPointerUp={() => handleGroupEnd('rear', 'deflate')}
                            onPointerLeave={() => handleGroupEnd('rear', 'deflate')}
                            onPointerCancel={() => handleGroupEnd('rear', 'deflate')}
                            className={`touch-rocker min-h-[50px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                              rearDeflating
                                ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-md shadow-amber-500/25'
                                : 'bg-amber-500/12 border-amber-500/30 text-amber-200 hover:bg-amber-500/22'
                            }`}
                          >
                            <ArrowDown className="w-4 h-4 shrink-0" />
                            <span>Rear Down</span>
                          </button>
                        </div>
                      </div>

                      {/* All 4 Wheels Together */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">
                            All 4 Wheels Together
                          </span>
                          <span className="font-mono text-slate-400">
                            Sync U/D
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onPointerDown={() =>
                              handleGroupStart('all', 'inflate', allInflating)
                            }
                            onPointerUp={() => handleGroupEnd('all', 'inflate')}
                            onPointerLeave={() => handleGroupEnd('all', 'inflate')}
                            onPointerCancel={() => handleGroupEnd('all', 'inflate')}
                            className={`touch-rocker min-h-[50px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                              allInflating
                                ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md shadow-emerald-500/25'
                                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200 hover:bg-emerald-500/25'
                            }`}
                          >
                            <ArrowUp className="w-4 h-4 shrink-0" />
                            <span>All Up</span>
                          </button>
                          <button
                            type="button"
                            onPointerDown={() =>
                              handleGroupStart('all', 'deflate', allDeflating)
                            }
                            onPointerUp={() => handleGroupEnd('all', 'deflate')}
                            onPointerLeave={() => handleGroupEnd('all', 'deflate')}
                            onPointerCancel={() => handleGroupEnd('all', 'deflate')}
                            className={`touch-rocker min-h-[50px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                              allDeflating
                                ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-md shadow-amber-500/25'
                                : 'bg-amber-500/12 border-amber-500/30 text-amber-200 hover:bg-amber-500/22'
                            }`}
                          >
                            <ArrowDown className="w-4 h-4 shrink-0" />
                            <span>All Down</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Voice Command Control (Phone Mic & M5 Core2 BtnA / M5.Mic Trigger) */}
                    <div className="mt-3.5 pt-3 border-t border-white/10 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Mic
                            className={`w-4 h-4 shrink-0 ${
                              voiceListening
                                ? 'text-cyan-400 animate-pulse'
                                : 'text-emerald-400'
                            }`}
                          />
                          <span className="text-xs font-semibold text-slate-100">
                            Voice Command
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 truncate">
                            M5 BtnA · Mic Wake
                          </span>
                        </div>

                        <div
                          className="inline-flex rounded-lg border border-white/10 bg-[#0B1017] p-0.5"
                          role="group"
                          aria-label="Voice pulse duration"
                        >
                          {[
                            { label: '1.0s', value: 1000 },
                            { label: '1.5s', value: 1500 },
                            { label: '2.5s', value: 2500 },
                            { label: 'Hold', value: 0 },
                          ].map((opt) => (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setVoicePulseMs(opt.value)}
                              className={`px-2 py-1 text-[11px] font-mono rounded-md transition-colors ${
                                voicePulseMs === opt.value
                                  ? 'bg-emerald-500/25 text-emerald-300 font-semibold'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (voiceListening) {
                              void stopVoiceListening();
                            } else {
                              void startVoiceListening('app');
                            }
                          }}
                          disabled={!voiceSupported}
                          className={`touch-rocker flex-1 min-h-[48px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 ${
                            voiceListening
                              ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-md shadow-cyan-500/25'
                              : 'bg-[#0B1017] border-white/15 text-slate-100 hover:bg-slate-800/80'
                          }`}
                        >
                          {voiceListening ? (
                            <>
                              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                              <span>Listening... Tap to Cancel</span>
                            </>
                          ) : (
                            <>
                              <Mic className="w-4 h-4 text-emerald-400 shrink-0" />
                              <span>Tap &amp; Speak (&quot;Front Up&quot;, &quot;Rear Down&quot;, &quot;Stop&quot;)</span>
                            </>
                          )}
                        </button>
                      </div>

                      {(voiceFeedback || voiceTranscript) && (
                        <div className="text-[11px] text-slate-300 bg-[#0B1017] border border-white/10 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-cyan-300">
                            {voiceFeedback}
                          </span>
                          {voiceTranscript && (
                            <span className="font-mono text-slate-400">
                              &quot;{voiceTranscript}&quot;
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Ride Height Presets Strip */}
                  <div className="bg-[#10161F] border border-white/10 rounded-2xl p-3.5 sm:p-4 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                      <h3 className="text-sm font-semibold text-slate-100">
                        Ride Height Presets
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowPresetForm((v) => !v)}
                        className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 bg-[#0B1017] text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Save Current</span>
                      </button>
                    </div>

                    {showPresetForm && (
                      <form
                        onSubmit={handleCreatePreset}
                        className="mt-3 pb-3 border-b border-white/10 flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="text"
                          value={newPresetName}
                          onChange={(e) => setNewPresetName(e.target.value)}
                          placeholder="Preset name"
                          className="min-h-[42px] px-3 py-1.5 text-xs bg-[#0B1017] border border-white/10 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 min-w-[150px] flex-1"
                        />
                        <button
                          type="submit"
                          className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPresetForm(false)}
                          className="min-h-[42px] px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200"
                        >
                          Cancel
                        </button>
                      </form>
                    )}

                    <div className="grid grid-cols-2 gap-2.5 pt-3">
                      {presets.map((preset) => {
                        const isActive = activePresetId === preset.id;
                        return (
                          <div
                            key={preset.id}
                            className={`rounded-xl border p-3 flex items-start justify-between gap-2 transition-colors ${
                              isActive
                                ? 'bg-emerald-500/20 border-emerald-400/70'
                                : 'bg-[#0B1017] border-white/10 hover:bg-slate-800/70'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => applyPreset(preset)}
                              className="text-left flex-1 min-w-0 min-h-[40px]"
                            >
                              <div className="text-xs font-semibold text-slate-100 truncate">
                                {preset.name}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-1">
                                F {preset.targetPsi.front} · R {preset.targetPsi.rear} PSI
                              </div>
                            </button>
                            {preset.id.startsWith('custom-') && (
                              <button
                                type="button"
                                onClick={() => deletePreset(preset.id)}
                                aria-label={`Delete preset ${preset.name}`}
                                className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg transition-colors shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Channel Relay Bank & Live M5 Core2 Bluetooth Command Stream */}
              <RelayBankPanel
                relays={relays}
                activeLowLogic={activeLowLogic}
                onToggleRelay={setSingleRelay}
                bluetoothLogs={bluetoothLogs}
                onClearLogs={clearLogs}
              />
            </>
          )}

          {activeView === 'wiring' && <WiringDiagramView />}

          {activeView === 'm5core2' && <M5Core2CodeView />}

          {activeView === 'uno' && (
            <ArduinoCodeView
              activeLowLogic={activeLowLogic}
              onChangeActiveLow={setActiveLowLogic}
            />
          )}

          {activeView === 'apk' && <ApkDownloadView />}
        </main>
      </div>

      {/* Samsung S20 Fixed Bottom Navigation Dock (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0B0F15]/92 backdrop-blur-md border-t border-white/10 pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors px-1 ${
                  active
                    ? 'text-emerald-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[10px] font-medium tracking-tight leading-none whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
