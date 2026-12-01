import { useEffect, useRef, useState } from "react";
import { Laptop, Smartphone, RefreshCw, QrCode, ShieldCheck } from "lucide-react";
import QRCode from "qrcode";

export function DevicesSyncView() {
  const [serverRunning, setServerRunning] = useState(true);
  const [pairingCode, setPairingCode] = useState("123456");
  const [pairedDevices, setPairedDevices] = useState<string[]>([]);
  const qrRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const res = await fetch("http://localhost:8765/devices");
        if (res.ok) {
          setPairedDevices(await res.json());
        }
      } catch {
        // ignore in web-only preview
      }
    };
    fetchDevices();
    const timer = setInterval(fetchDevices, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (qrRef.current) {
      QRCode.toCanvas(
        qrRef.current,
        JSON.stringify({ app: "nexus", pin: pairingCode, port: 8765 }),
        { width: 120, margin: 1 }
      ).catch(() => {});
    }
  }, [pairingCode]);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* LAN Sync Server Card */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
              <Laptop className="h-4 w-4 text-indigo-400" />
              <span>Windows LAN Sync Host</span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                serverRunning
                  ? "bg-emerald-500/15 text-emerald-400"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {serverRunning ? "Listening on :8765" : "Stopped"}
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Local-first Axum/WebSocket sync endpoint. Android connects directly over your local Wi-Fi.
          </p>
          <button
            onClick={() => setServerRunning(!serverRunning)}
            className="px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100 inline-flex items-center gap-2"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {serverRunning ? "Stop LAN Server" : "Start LAN Server"}
          </button>
        </div>

        {/* Device Pairing Card */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
            <QrCode className="h-4 w-4 text-indigo-400" />
            <span>Pair Android Companion</span>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-800 gap-3">
            <div>
              <div className="text-[11px] text-zinc-500 uppercase">One-Time Pairing PIN</div>
              <div className="text-2xl font-mono tracking-widest text-indigo-400 mt-0.5">
                {pairingCode}
              </div>
              <button
                onClick={() =>
                  setPairingCode(Math.floor(100000 + Math.random() * 900000).toString())
                }
                className="mt-2 px-3 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200"
              >
                Regenerate
              </button>
            </div>
            <canvas ref={qrRef} className="rounded bg-white p-1 shrink-0" />
          </div>
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>End-to-end LAN token authentication</span>
          </div>
        </div>
      </div>

      {/* Paired Devices */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <h3 className="text-sm font-semibold text-zinc-200 mb-3">Paired Devices</h3>
        {pairedDevices.length === 0 ? (
          <div className="flex items-center gap-3 text-sm text-zinc-500 py-4">
            <Smartphone className="h-5 w-5 text-zinc-600" />
            <span>No Android devices paired yet. Enter PIN 123456 on Android to pair.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {pairedDevices.map((dev) => (
              <div key={dev} className="flex items-center justify-between p-3 rounded-lg bg-zinc-950/70 border border-zinc-800">
                <div className="flex items-center gap-2.5">
                  <Smartphone className="h-4 w-4 text-emerald-400" />
                  <span className="text-sm font-medium text-zinc-100">{dev}</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-xs">
                  Connected
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
