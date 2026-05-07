import React, { useState, useEffect } from 'react';
import { db } from './firebaseConfig';
import { ref, query, limitToLast, onValue } from 'firebase/database';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { 
  Thermometer, Droplets, Flame, Wind, Activity, AlertTriangle, CheckCircle, Info 
} from 'lucide-react';

// --- KONFIGURASI AMBANG BATAS (THRESHOLD) ---
const THRESHOLDS = {
  suhu: { normal: [18, 30], warning: 35 },
  kelembapan: { normal: [40, 60] },
  gas: { normal: 1000, warning: 2000 } // Berlaku untuk LPG, Asap, dll
};

function App() {
  const [ruangan, setRuangan] = useState('ruang_1');
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('Offline');

  const daftarRuangan = [
    { id: 'ruang_1', nama: 'Ruang Tamu' },
    { id: 'ruang_2', nama: 'Kamar Tidur' },
    { id: 'ruang_3', nama: 'Dapur' }
  ];

  useEffect(() => {
    // Ambil 20 data terakhir untuk grafik
    const dbRef = query(ref(db, `${ruangan}`), limitToLast(20));

    const unsubscribe = onValue(dbRef, (snapshot) => {
      if (snapshot.exists()) {
        const rawData = snapshot.val();
        const formattedData = Object.keys(rawData).map(key => ({
          ...rawData[key],
          time: new Date(rawData[key].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        setHistory(formattedData);
        const lastData = formattedData[formattedData.length - 1];
        setData(lastData);

        // Cek Status Aktif (2 Menit)
        const isOnline = (Date.now() - lastData.timestamp) < 120000;
        setStatus(isOnline ? 'Aktif' : 'Tidak Aktif');
      } else {
        setData(null);
        setHistory([]);
        setStatus('Belum Ada Data');
      }
    });

    return () => unsubscribe();
  }, [ruangan]);

  // Fungsi Helper untuk Level Bahaya
  const getGasStatus = (val) => {
    if (val > THRESHOLDS.gas.warning) return { label: 'BAHAYA', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
    if (val > THRESHOLDS.gas.normal) return { label: 'WASPADA', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' };
    return { label: 'AMAN', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' };
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">AIR QUALITY <span className="text-blue-600">CONTROL</span></h1>
          <p className="text-slate-500 font-medium">Dashboard Monitoring IoT Kelompok D4 TI</p>
        </div>
        <div className={`px-4 py-2 rounded-full flex items-center gap-2 font-bold shadow-sm ${status === 'Aktif' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
          <div className={`w-3 h-3 rounded-full ${status === 'Aktif' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></div>
          Sensor {status}
        </div>
      </header>

      {/* Navigasi Ruangan */}
      <div className="flex gap-2 mb-8 bg-white p-2 rounded-2xl shadow-sm w-fit border border-slate-200">
        {daftarRuangan.map((r) => (
          <button
            key={r.id}
            onClick={() => setRuangan(r.id)}
            className={`px-6 py-2 rounded-xl font-bold transition-all ${
              ruangan === r.id ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            {r.nama}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Kolom Kiri: Cards Sensor */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Card Suhu */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><Thermometer size={24} /></div>
              <span className="text-xs font-bold px-2 py-1 bg-slate-100 rounded-lg text-slate-500">SUHU</span>
            </div>
            <div className="flex items-baseline gap-1">
              <h2 className="text-5xl font-black">{data?.suhu || '--'}</h2>
              <span className="text-2xl font-bold text-slate-300">°C</span>
            </div>
            <p className="text-sm text-slate-400 mt-2 font-medium">Kondisi: {data?.suhu > 30 ? '🔥 Panas' : '✅ Normal'}</p>
          </div>

          {/* Card Kelembapan */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <div className="p-3 bg-cyan-50 text-cyan-600 rounded-2xl"><Droplets size={24} /></div>
              <span className="text-xs font-bold px-2 py-1 bg-slate-100 rounded-lg text-slate-500">HUMIDITY</span>
            </div>
            <div className="flex items-baseline gap-1">
              <h2 className="text-5xl font-black">{data?.kelembapan || '--'}</h2>
              <span className="text-2xl font-bold text-slate-300">%</span>
            </div>
            <p className="text-sm text-slate-400 mt-2 font-medium">Udara {data?.kelembapan > 70 ? '💦 Lembap' : '🌤️ Kering'}</p>
          </div>

          {/* Card Gas LPG (Contoh Warning) */}
          <div className={`p-6 rounded-3xl shadow-sm border transition-all ${getGasStatus(data?.lpg).bg} ${getGasStatus(data?.lpg).border}`}>
            <div className="flex justify-between items-center mb-4">
              <div className={`p-3 rounded-2xl ${data?.lpg > 1000 ? 'bg-orange-200 text-orange-700' : 'bg-slate-100 text-slate-600'}`}><Flame size={24} /></div>
              <span className={`text-xs font-black px-2 py-1 rounded-lg ${getGasStatus(data?.lpg).color} border border-current`}>
                {getGasStatus(data?.lpg).label}
              </span>
            </div>
            <h2 className={`text-5xl font-black ${data?.lpg > 1000 ? 'text-orange-700' : 'text-slate-800'}`}>{data ? Math.round(data.lpg) : '--'}</h2>
            <p className="text-sm font-bold opacity-60 mt-1 uppercase tracking-tighter">Konsentrasi LPG (PPM)</p>
          </div>

          {/* Card Asap */}
          <div className={`p-6 rounded-3xl shadow-sm border transition-all ${getGasStatus(data?.asap).bg} ${getGasStatus(data?.asap).border}`}>
            <div className="flex justify-between items-center mb-4">
              <div className="p-3 bg-slate-200 text-slate-700 rounded-2xl"><Wind size={24} /></div>
              <span className={`text-xs font-black px-2 py-1 rounded-lg ${getGasStatus(data?.asap).color} border border-current`}>
                {getGasStatus(data?.asap).label}
              </span>
            </div>
            <h2 className="text-5xl font-black text-slate-800">{data ? Math.round(data.asap) : '--'}</h2>
            <p className="text-sm font-bold opacity-60 mt-1 uppercase tracking-tighter">Deteksi Asap (PPM)</p>
          </div>
        </div>

        {/* Kolom Kanan: Panduan & Raw Data */}
        <div className="flex flex-col gap-6">
          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
            <h3 className="flex items-center gap-2 font-bold mb-4 text-slate-400 uppercase text-xs tracking-widest"><Info size={16}/> Panduan Normal</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Gas (PPM)</span>
                <span className="text-emerald-400 font-bold">&lt; 1000</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Suhu (°C)</span>
                <span className="text-blue-400 font-bold">20 - 30</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span>Kelembapan</span>
                <span className="text-cyan-400 font-bold">40% - 60%</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 mt-6 leading-tight italic">
              * Jika Gas &gt; 2000 PPM, sistem akan menandai sebagai kondisi BAHAYA.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
             <h3 className="flex items-center gap-2 font-bold mb-4 text-slate-400 uppercase text-xs tracking-widest"><Activity size={16}/> ADC Raw Value</h3>
             <div className="text-center py-4">
                <span className="text-6xl font-black text-slate-200">{data?.raw_analog || '0000'}</span>
             </div>
          </div>
        </div>

        {/* Baris Bawah: Grafik Real-time */}
        <div className="lg:col-span-3 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-black text-slate-800 mb-6 uppercase tracking-wider">Tren Kualitas Udara (PPM)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="lpg" stroke="#4f46e5" strokeWidth={4} dot={false} name="LPG" />
                <Line type="monotone" dataKey="asap" stroke="#94a3b8" strokeWidth={4} dot={false} name="Asap" />
                <Line type="monotone" dataKey="metana" stroke="#10b981" strokeWidth={2} dot={false} name="Metana" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;