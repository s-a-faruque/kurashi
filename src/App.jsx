import { useState, useEffect } from "react";
import { Routes, Route, useParams, Link, useNavigate } from "react-router-dom";
import DailyTable from "./components/dailyTable";

const dayModules = import.meta.glob('../data/*.json', { eager: true });

const loadedDays = Object.entries(dayModules)
  .map(([path, module]) => {
    const day = module?.default ?? module;
    const fileName = path.split('/').pop();
    return {
      ...day,
      _sourceFile: fileName,
      _displayDate: day.date || fileName,
    };
  })
  .sort((a, b) => (a.date || a._sourceFile).localeCompare(b.date || b._sourceFile));

function DayView() {
  const { date } = useParams();
  const navigate = useNavigate();
  const [showNewDayDialog, setShowNewDayDialog] = useState(false);
  const [newDayDate, setNewDayDate] = useState('');
  
  const selectedDay = loadedDays.find(day => day.date === date || day._sourceFile === date) || loadedDays[0];
  const dateKey = selectedDay?.date || selectedDay?._sourceFile;
  
  // Load rows from localStorage or use default from loaded day
  const [rows, setRows] = useState(() => {
    const saved = localStorage.getItem(`day_${dateKey}`);
    return saved ? JSON.parse(saved) : selectedDay?.rows ?? [];
  });

  useEffect(() => {
    // When switching days, load from localStorage or use default
    const saved = localStorage.getItem(`day_${dateKey}`);
    setRows(saved ? JSON.parse(saved) : selectedDay?.rows ?? []);
  }, [selectedDay, dateKey]);

  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const exportJson = (payload, fileName) => {
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const saveDay = (updatedRows) => {
    try {
      localStorage.setItem(`day_${dateKey}`, JSON.stringify(updatedRows));
      console.log(`Saved ${dateKey} to localStorage`);
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  };

  const generateHourlySlots = () => {
    const slots = [];
    for (let hour = 8; hour < 17; hour++) {
      const ampm = hour < 12 ? 'AM' : 'PM';
      const displayHour = hour > 12 ? hour - 12 : hour;
      slots.push({
        time: `${displayHour}:00 ${ampm}`,
        appointment: '',
        todo: '',
        actualWork: ''
      });
    }
    return slots;
  };

  const createNewDay = () => {
    if (!newDayDate.trim()) {
      alert('Please enter a date');
      return;
    }
    
    const newDay = {
      date: newDayDate,
      plan: '',
      actualWork: '',
      uncertainTask: '',
      log: '',
      rows: generateHourlySlots()
    };
    
    localStorage.setItem(`day_${newDayDate}`, JSON.stringify(newDay.rows));
    setShowNewDayDialog(false);
    setNewDayDate('');
    navigate(`/day/${newDayDate}`);
  };

  return (
    <div className="min-h-screen bg-white-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
              Day Planner
              <span className="ml-3 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                Today: {today}
              </span>
            </h1>
            <p className="text-slate-600">Daily plan, actual work, uncertain task tracking, and filesystem save.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowNewDayDialog(true)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              + New Day
            </button>
            <button
              type="button"
              onClick={() => exportJson({...selectedDay, rows}, selectedDay?._sourceFile ?? 'day.json')}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              Export current day
            </button>
            <button
              type="button"
              onClick={() => exportJson(loadedDays, 'all-days.json')}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-50"
            >
              Export all days
            </button>
          </div>
        </header>

        <section className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {loadedDays.map((day) => (
              <Link
                key={day._sourceFile}
                to={`/day/${day.date || day._sourceFile}`}
                className={`rounded-full border px-3 py-1 text-sm font-medium ${selectedDay?._sourceFile === day._sourceFile ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                {day._displayDate}
              </Link>
            ))}
          </div>

          {/* <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Date</p>
              <p className="mt-2 text-xl font-semibold text-slate-900">{selectedDay?.date ?? 'No day loaded'}</p>
              <p className="mt-4 text-sm text-slate-500">Source file: {selectedDay?._sourceFile ?? 'N/A'}</p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Summary</p>
              <div className="mt-4 space-y-4 text-sm text-slate-700">
                <div>
                  <p className="font-semibold text-slate-900">Plan</p>
                  <p>{selectedDay?.plan ?? 'No plan available'}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Actual work</p>
                  <p>{selectedDay?.actualWork ?? 'No actual work recorded'}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Uncertain task</p>
                  <p>{selectedDay?.uncertainTask ?? 'No uncertain task'}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Log</p>
                  <p>{selectedDay?.log ?? 'No log entry'}</p>
                </div>
              </div>
            </div>
          </div> */}
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <DailyTable rows={rows} onRowsChange={setRows} onSave={saveDay} dayDate={selectedDay?.date || selectedDay?._sourceFile} />
        </section>

        {showNewDayDialog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Create New Day</h2>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Date (YYYY-MM-DD format)
                </label>
                <input
                  type="text"
                  value={newDayDate}
                  onChange={(e) => setNewDayDate(e.target.value)}
                  placeholder="2026-04-30"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowNewDayDialog(false);
                    setNewDayDate('');
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={createNewDay}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/day/:date" element={<DayView />} />
      <Route path="/" element={<DayView />} />
    </Routes>
  );
}

export default App;
