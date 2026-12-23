import React, { useState } from 'react';

function DailyTable({ rows = [], onRowsChange, onSave, dayDate }) {
  const [editingIndex, setEditingIndex] = useState(null);
  const [editValues, setEditValues] = useState({});

  const handleEdit = (index) => {
    setEditingIndex(index);
    setEditValues(rows[index]);
  };

  const handleSave = (index) => {
    const updated = [...rows];
    updated[index] = editValues;
    onRowsChange?.(updated);
    
    // Save to localStorage
    if (onSave) {
      const success = onSave(updated);
      if (success) {
        setEditingIndex(null);
        setEditValues({});
      }
    } else {
      setEditingIndex(null);
      setEditValues({});
    }
  };

  const handleCancel = () => {
    setEditingIndex(null);
    setEditValues({});
  };

  const handleChange = (field, value) => {
    setEditValues(prev => ({ ...prev, [field]: value }));
  };

  const parseTime = (timeStr) => {
    if (!timeStr) return null;
    // Handle formats like "09:00", "9:00 AM", "9:00AM", etc.
    const match = timeStr.match(/(\d{1,2}):?(\d{2})?\s?(AM|PM|am|pm)?/i);
    if (!match) return null;
    
    let hours = parseInt(match[1]);
    const period = match[3]?.toUpperCase();
    
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    
    return hours;
  };

  const isBusinessHours = (timeStr) => {
    const hours = parseTime(timeStr);
    return hours !== null && hours >= 8 && hours < 16; // 8am to 4pm (16:00)
  };

  return (
    <div className="relative flex flex-col w-full h-full overflow-scroll text-gray-700 bg-white bg-clip-border">
      <table className="w-full text-left table-auto min-w-max">
        <thead>
          <tr>
            <th className="p-4 border-t border-b border-blue-gray-100 bg-blue-gray-50">
              <p className="block font-sans text-sm antialiased font-normal leading-none text-blue-gray-900 opacity-70">
                Time
              </p>
            </th>
            <th className="p-4 border-t border-b border-blue-gray-100 bg-blue-gray-50">
              <p className="block font-sans text-sm antialiased font-normal leading-none text-blue-gray-900 opacity-70">
                Appointment
              </p>
            </th>
            <th className="p-4 border-t border-b border-blue-gray-100 bg-blue-gray-50">
              <p className="block font-sans text-sm antialiased font-normal leading-none text-blue-gray-900 opacity-70">
                To Do
              </p>
            </th>
            <th className="p-4 border-t border-b border-blue-gray-100 bg-blue-gray-50">
              <p className="block font-sans text-sm antialiased font-normal leading-none text-blue-gray-900 opacity-70">
                Actual Work
              </p>
            </th>
            <th className="p-4 border-t border-b border-blue-gray-100 bg-blue-gray-50">
              <p className="block font-sans text-sm antialiased font-normal leading-none text-blue-gray-900 opacity-70"></p>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row, index) => (
              <tr 
                key={index} 
                className={`${
                  editingIndex === index ? 'bg-blue-50' : isBusinessHours(row.time) ? 'bg-yellow-50' : ''
                }`}
              >
                <td className="p-4 border-b border-blue-gray-50">
                  {editingIndex === index ? (
                    <input
                      type="text"
                      value={editValues.time ?? ''}
                      onChange={(e) => handleChange('time', e.target.value)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  ) : (
                    <p className="block font-sans text-sm antialiased font-normal leading-normal text-blue-gray-900 cursor-pointer hover:text-slate-600" onClick={() => handleEdit(index)}>
                      {row.time}
                    </p>
                  )}
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  {editingIndex === index ? (
                    <input
                      type="text"
                      value={editValues.appointment ?? ''}
                      onChange={(e) => handleChange('appointment', e.target.value)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  ) : (
                    <p className="block font-sans text-sm antialiased font-normal leading-normal text-blue-gray-900 cursor-pointer hover:text-slate-600" onClick={() => handleEdit(index)}>
                      {row.appointment}
                    </p>
                  )}
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  {editingIndex === index ? (
                    <input
                      type="text"
                      value={editValues.todo ?? ''}
                      onChange={(e) => handleChange('todo', e.target.value)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  ) : (
                    <p className="block font-sans text-sm antialiased font-normal leading-normal text-blue-gray-900 cursor-pointer hover:text-slate-600" onClick={() => handleEdit(index)}>
                      {row.todo}
                    </p>
                  )}
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  {editingIndex === index ? (
                    <input
                      type="text"
                      value={editValues.actualWork ?? ''}
                      onChange={(e) => handleChange('actualWork', e.target.value)}
                      className="w-full px-2 py-1 border border-slate-300 rounded text-sm"
                    />
                  ) : (
                    <p className="block font-sans text-sm antialiased font-normal leading-normal text-blue-gray-900 cursor-pointer hover:text-slate-600" onClick={() => handleEdit(index)}>
                      {row.actualWork}
                    </p>
                  )}
                </td>
                <td className="p-4 border-b border-blue-gray-50">
                  {editingIndex === index ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSave(index)}
                        className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={handleCancel}
                        className="px-2 py-1 bg-slate-400 text-white text-xs rounded hover:bg-slate-500"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    row.action ? (
                      <a href={row.action.href ?? '#'} className="block font-sans text-sm antialiased font-medium leading-normal text-blue-gray-900">
                        {row.action.label}
                      </a>
                    ) : null
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="p-4 text-sm text-slate-500">
                No row data is available for the selected day.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DailyTable;
