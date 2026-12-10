import {
  ArrowDown,
  ArrowUp,
  Bluetooth,
  Cable,
  Code2,
  Cpu,
  Gauge,
  Plus,
  Power,
  QrCode,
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

type NavView = 'dashboard' | 'wiring' | 'm5core2' | 'nano' | 'apk';

export function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [newPresetName, setNewPresetName] = useState('');
  const [showPresetForm, setShowPresetForm] = useState(false);

  const {
    relays,
    wheelPsi,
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
    setSingleRelay,
    setWheelAction,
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

  const allInflating = relays[1] && relays[3] && relays[5] && relays[7];
  const allDeflating = relays[2] && relays[4] && relays[6] && relays[8];
  const frontInflating = relays[1] && relays[3];
  const frontDeflating = relays[2] && relays[4];
  const rearInflating = relays[5] && relays[7];
  const rearDeflating = relays[6] && relays[8];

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

  const navItems: Array<{ id: NavView; label: string; icon: typeof Gauge }> = [
    { id: 'dashboard', label: 'Suspension Control', icon: Gauge },
    { id: 'wiring', label: 'Wiring Diagram', icon: Cable },
    { id: 'm5core2', label: 'M5 Core2 Code', icon: TabletSmartphone },
    { id: 'nano', label: 'Nano Code', icon: Code2 },
    { id: 'apk', label: 'APK QR Download', icon: QrCode },
  ];

  const viewTitle: Record<NavView, string> = {
    dashboard: 'Suspension Control',
    wiring: 'Wiring Diagram',
    m5core2: 'M5 Core2 AWS Code',
    nano: 'Arduino Nano Code',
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
    <div className="min-h-screen bg-gray-200 text-slate-900 flex flex-col lg:flex-row">
      {/* Left Navigation Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
        <div>
          <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
              AeroNano 8CH
            </span>
          </div>

          <nav
            className="p-3 flex lg:flex-col gap-1 overflow-x-auto"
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
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-100 border border-emerald-300 text-emerald-950'
                      : 'text-slate-700 hover:text-slate-900 hover:bg-emerald-50 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Hardware Summary Footer in Sidebar */}
        <div className="hidden lg:block p-4 border-t border-slate-200 space-y-2 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span>Controller</span>
            <span className="font-mono text-slate-900">Arduino Nano</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Bluetooth</span>
            <span className="font-mono text-slate-900">M5 Core2 AWS</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Relay Bank</span>
            <span className="font-mono tabular-nums text-slate-900">
              {activeRelayCount} / 8 Active
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Action Bar */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Airlift Manifold
            </span>
            <span className="text-xs text-slate-300 hidden sm:inline">/</span>
            <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
              {viewTitle[activeView]}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {bluetoothConnected ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={disconnectBluetooth}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-blue-300 bg-blue-50 text-xs font-medium text-blue-950 hover:bg-blue-100 transition-colors whitespace-nowrap"
                >
                  <Bluetooth className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>
                    {connectedDeviceName ?? 'M5 Core2'} ·{' '}
                    {bluetoothVerified ? 'Verified' : 'Verifying...'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void verifyBluetoothConnection()}
                  className="px-2.5 py-2 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
                >
                  Verify
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={connectBluetooth}
                disabled={isConnecting}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <Bluetooth className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>
                  {isConnecting ? 'Scanning M5 Core2...' : 'Connect M5 Core2 Bluetooth'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={stopAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-red-600 text-xs font-semibold text-white hover:bg-red-700 transition-colors whitespace-nowrap"
            >
              <Power className="w-3.5 h-3.5 shrink-0" />
              <span>All Off</span>
            </button>
          </div>
        </header>

        {/* Optional Bluetooth Notice / Error Banner */}
        {bluetoothError && (
          <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
            <span>{bluetoothError}</span>
            <span className="font-mono text-amber-700 shrink-0">
              Simulator Active
            </span>
          </div>
        )}

        {/* Workspace Viewport */}
        <main className="flex-1 p-4 sm:p-5 max-w-[1440px] w-full mx-auto space-y-4">
          {activeView === 'dashboard' && (
            <>
              {/* Primary 1-Screen Cockpit: Interactive Chassis (Overlaid Wheel Controls) + Group & Presets */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* Left Column: Live Chassis Manifold Diagram with Overlaid Corner Wheel Buttons */}
                <div className="lg:col-span-12 xl:col-span-7 bg-white border border-slate-200 rounded-xl p-4">
                  <ChassisDiagram
                    relays={relays}
                    wheelPsi={wheelPsi}
                    tankPsi={tankPsi}
                    controlMode={controlMode}
                    onChangeControlMode={(mode) => {
                      stopAll();
                      setControlMode(mode);
                    }}
                    onWheelAction={setWheelAction}
                  />
                </div>

                {/* Right Column: Synchronized Axle / All-Together Controls & Presets */}
                <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-4">
                  {/* All-Together & Axle Synchronization Panel */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Axle &amp; All-Wheel Control
                      </h3>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0">
                        U/D · F/G · R/S
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-1 gap-3 pt-3">
                      {/* All 4 Wheels */}
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-slate-700">
                          All 4 Wheels Together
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
                            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 select-none transition-colors whitespace-nowrap ${
                              allInflating
                                ? 'bg-emerald-600 border-emerald-700 text-white'
                                : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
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
                            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 select-none transition-colors whitespace-nowrap ${
                              allDeflating
                                ? 'bg-amber-600 border-amber-700 text-white'
                                : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
                            }`}
                          >
                            <ArrowDown className="w-4 h-4 shrink-0" />
                            <span>All Down</span>
                          </button>
                        </div>
                      </div>

                      {/* Front Axle */}
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-slate-700">
                          Front Axle (FL + FR)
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
                            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 select-none transition-colors whitespace-nowrap ${
                              frontInflating
                                ? 'bg-emerald-600 border-emerald-700 text-white'
                                : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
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
                            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 select-none transition-colors whitespace-nowrap ${
                              frontDeflating
                                ? 'bg-amber-600 border-amber-700 text-white'
                                : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
                            }`}
                          >
                            <ArrowDown className="w-4 h-4 shrink-0" />
                            <span>Front Down</span>
                          </button>
                        </div>
                      </div>

                      {/* Rear Axle */}
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-slate-700">
                          Rear Axle (RL + RR)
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
                            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 select-none transition-colors whitespace-nowrap ${
                              rearInflating
                                ? 'bg-emerald-600 border-emerald-700 text-white'
                                : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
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
                            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 select-none transition-colors whitespace-nowrap ${
                              rearDeflating
                                ? 'bg-amber-600 border-amber-700 text-white'
                                : 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200 hover:border-emerald-400'
                            }`}
                          >
                            <ArrowDown className="w-4 h-4 shrink-0" />
                            <span>Rear Down</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Ride Height Presets Strip */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Ride Height Presets
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowPresetForm((v) => !v)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Save Current</span>
                      </button>
                    </div>

                    {showPresetForm && (
                      <form
                        onSubmit={handleCreatePreset}
                        className="mt-3 pb-3 border-b border-slate-100 flex flex-wrap items-center gap-2"
                      >
                        <input
                          type="text"
                          value={newPresetName}
                          onChange={(e) => setNewPresetName(e.target.value)}
                          placeholder="Preset name"
                          className="px-2.5 py-1.5 text-xs bg-gray-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-emerald-600 min-w-[160px] flex-1"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-100 text-xs font-medium text-emerald-950 hover:bg-emerald-200 transition-colors whitespace-nowrap"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPresetForm(false)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900"
                        >
                          Cancel
                        </button>
                      </form>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3">
                      {presets.map((preset) => {
                        const isActive = activePresetId === preset.id;
                        return (
                          <div
                            key={preset.id}
                            className={`rounded-lg border p-3.5 flex items-start justify-between gap-2 transition-colors ${
                              isActive
                                ? 'bg-emerald-200 border-emerald-400'
                                : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 hover:border-emerald-300'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => applyPreset(preset)}
                              className="text-left flex-1 min-w-0"
                            >
                              <div className="text-xs font-semibold text-slate-900 truncate">
                                {preset.name}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-slate-500 mt-1">
                                F {preset.targetPsi.FL}/{preset.targetPsi.FR} · R{' '}
                                {preset.targetPsi.RL}/{preset.targetPsi.RR} PSI
                              </div>
                            </button>
                            {preset.id.startsWith('custom-') && (
                              <button
                                type="button"
                                onClick={() => deletePreset(preset.id)}
                                aria-label={`Delete preset ${preset.name}`}
                                className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors shrink-0"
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

              {/* 8-Channel Relay Bank & Live M5 Core2 Bluetooth Command Stream */}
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

          {activeView === 'nano' && (
            <ArduinoCodeView
              activeLowLogic={activeLowLogic}
              onChangeActiveLow={setActiveLowLogic}
            />
          )}

          {activeView === 'apk' && <ApkDownloadView />}
        </main>
      </div>
    </div>
  );
}

export default App;
