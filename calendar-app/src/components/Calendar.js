import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const Calendar = () => {
  const [calendars, setCalendars] = useState([]);
  const calendarContainerRef = useRef(null);
  const BASE_URL = process.env.REACT_APP_API_URL;

  const generateCalendar = (month, year) => {
    const days = [];
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    let date = 1;

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.push(
      <div key="day-names" className="grid grid-cols-7 gap-2 mb-2">
        {dayNames.map(day => (
          <div key={day} className="day-name bg-gray-300 p-2 rounded text-center font-bold">
            {day}
          </div>
        ))}
      </div>
    );

    const grid = [];
    for (let i = 0; i < 6; i++) {
      const row = [];
      for (let j = 0; j < 7; j++) {
        if (i === 0 && j < firstDay) {
          row.push(
            <div key={`${i}-${j}`} className="day prev-month p-2 rounded text-center text-gray-400">
              {prevMonthDays - (firstDay - j - 1)}
            </div>
          );
        } else if (date <= daysInMonth) {
          const fullDate = `${new Date(year, month, date).toISOString().split('T')[0]}`;
          row.push(
            <div
              key={`${i}-${j}`}
              className="day current-month p-2 rounded text-center relative hover:bg-gray-200"
              onMouseEnter={(e) => e.currentTarget.querySelector('.popup')?.classList.remove('hidden')}
              onMouseLeave={(e) => e.currentTarget.querySelector('.popup')?.classList.add('hidden')}
            >
              {date}
              <div className="popup hidden absolute bg-white border border-gray-300 rounded shadow-md p-2 top-[-40px] left-1/2 transform -translate-x-1/2 whitespace-nowrap z-10">
                <span className="block cursor-pointer hover:text-blue-500" onClick={() => createEntry(fullDate)}>Create Entry</span>
                <span className="block cursor-pointer hover:text-blue-500" onClick={() => openEntry(fullDate)}>Open Entry</span>
                <span className="block cursor-pointer hover:text-blue-500" onClick={() => viewOnThisDay(fullDate)}>View on this Day</span>
              </div>
              {date}
            </div>
          );
          date++;
        } else {
          row.push(<div key={`${i}-${j}`} className="day p-2 rounded"></div>);
        }
      }
      grid.push(
        <div key={i} className="grid grid-cols-7 gap-2">
          {row}
        </div>
      );
    }
    days.push(<div key="days-grid">{grid}</div>);
    return {
      month: new Date(year, month).toLocaleString('default', { month: 'short' }),
      year,
      content: days,
    };
  };

  useEffect(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    let month = currentMonth;
    let year = currentYear;
    const initialCalendars = [];

    while (true) {
      initialCalendars.push(generateCalendar(month, year));
      month++;
      if (month > 11) {
        month = 0;
        year++;
      }
      if (year - currentYear > 1) break;
    }
    setCalendars(initialCalendars);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (
        calendarContainerRef.current &&
        window.innerHeight + window.scrollY >= calendarContainerRef.current.scrollHeight - 100
      ) {
        const lastCalendar = calendars[calendars.length - 1];
        let month = new Date(`${lastCalendar.month} 1, ${lastCalendar.year}`).getMonth();
        let year = parseInt(lastCalendar.year);

        month++;
        if (month > 11) {
          month = 0;
          year++;
        }

        setCalendars(prev => [...prev, generateCalendar(month, year)]);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [calendars]);

  const createEntry = async (date) => {
    const content = prompt('Enter entry content:');
    if (content) {
      try {
        const response = await axios.post(`${BASE_URL}/entries`, { date, content });
        alert('Entry created: ' + JSON.stringify(response.data));
      } catch (err) {
        alert('Error creating entry: ' + err.message);
      }
    }
  };

  const openEntry = async (date) => {
    try {
      const response = await axios.get(`${BASE_URL}/entries/${date}`);
      const entries = response.data;
      if (entries.length > 0) {
        const content = prompt('Edit entry content:', entries[0].content);
        if (content) {
          const updateResponse = await axios.put(`${BASE_URL}/entries/${entries[0]._id}`, { content });
          alert('Entry updated: ' + JSON.stringify(updateResponse.data));
        }
      } else {
        alert('No entry found for this date.');
      }
    } catch (err) {
      alert('Error fetching/updating entry: ' + err.message);
    }
  };

  const viewOnThisDay = async (date) => {
    try {
      const response = await axios.get(`${BASE_URL}/entries/${date}`);
      const entries = response.data;
      if (entries.length > 0) {
        alert('Entries for ' + date + ':\n' + entries.map(e => e.content).join('\n'));
      } else {
        alert('No entries found for ' + date + '.');
      }
    } catch (err) {
      alert('Error fetching entries: ' + err.message);
    }
  };

  return (
    <div ref={calendarContainerRef} className="space-y-4">
      {calendars.map((cal, index) => (
        <div key={index} className="container p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-bold text-center mb-2">{cal.month} {cal.year}</h2>
          {cal.content}
        </div>
      ))}
    </div>
  );
};

export default Calendar;