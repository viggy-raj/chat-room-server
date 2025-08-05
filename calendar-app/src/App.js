import React from 'react';
import Calendar from './components/Calendar';

function App() {
  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-center mb-4">Calendar App</h1>
      <Calendar />
    </div>
  );
}

export default App;