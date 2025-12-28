import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';

function App() {
  const [config, setConfig] = useState(null);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [teachers, setTeachers] = useState([]);
  const [selectedTeachers, setSelectedTeachers] = useState([]);
  const [timeslots, setTimeslots] = useState([]);

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    try {
      const cfg = await window.api.getConfig();
      setConfig(cfg);
      setSelectedTeachers(cfg.favoriteTeachers || []);
      setTimeslots(cfg.favoriteTimeSlots || []);
    } catch (error) {
      setMessage('Failed to load config: ' + error.message);
    }
  }

  async function handleManualLogin() {
    setStatus('logging-in');
    setMessage('Please complete login in the browser window...');
    try {
      await window.api.loginManual();
      setStatus('logged-in');
      setMessage('Login successful!');
    } catch (error) {
      setStatus('error');
      setMessage('Login failed: ' + error.message);
    }
  }

  async function handleAutoLogin(email, password) {
    setStatus('logging-in');
    setMessage('Logging in...');
    try {
      await window.api.loginAuto({ email, password });
      setStatus('logged-in');
      setMessage('Auto-login successful!');
    } catch (error) {
      setStatus('error');
      setMessage('Auto-login failed: ' + error.message);
    }
  }

  async function handleFetchTeachers() {
    setMessage('Fetching teachers...');
    try {
      const teacherList = await window.api.fetchTeachers();
      setTeachers(teacherList);
      setMessage(`Found ${teacherList.length} teachers`);
    } catch (error) {
      setMessage('Failed to fetch teachers: ' + error.message);
    }
  }

  async function handleStartRush() {
    setStatus('rushing');
    setMessage('Starting booking rush...');
    try {
      const results = await window.api.startRush();
      setStatus('complete');
      setMessage(`Rush complete! Success: ${results.success}, Failed: ${results.failed}, Time: ${results.totalTime}ms`);
    } catch (error) {
      setStatus('error');
      setMessage('Rush failed: ' + error.message);
    }
  }

  async function handleSaveConfig() {
    try {
      const newConfig = {
        ...config,
        favoriteTeachers: selectedTeachers,
        favoriteTimeSlots: timeslots
      };
      await window.api.saveConfig(newConfig);
      setConfig(newConfig);
      setMessage('Configuration saved!');
    } catch (error) {
      setMessage('Failed to save config: ' + error.message);
    }
  }

  async function handleEnableAutoSchedule() {
    try {
      await window.api.enableAutoSchedule();
      setMessage('Auto-schedule enabled: Every Monday at 11:50 AM');
    } catch (error) {
      setMessage('Failed to enable auto-schedule: ' + error.message);
    }
  }

  async function handleDisableAutoSchedule() {
    try {
      await window.api.disableAutoSchedule();
      setMessage('Auto-schedule disabled');
    } catch (error) {
      setMessage('Failed to disable auto-schedule: ' + error.message);
    }
  }

  function toggleTeacher(teacherId) {
    if (selectedTeachers.includes(teacherId)) {
      setSelectedTeachers(selectedTeachers.filter(id => id !== teacherId));
    } else {
      setSelectedTeachers([...selectedTeachers, teacherId]);
    }
  }

  function addTimeslot() {
    const weekday = document.getElementById('weekday-select').value;
    const time = document.getElementById('time-input').value;
    if (weekday && time) {
      const slot = `${weekday}|${time}`;
      if (!timeslots.includes(slot)) {
        setTimeslots([...timeslots, slot]);
      }
    }
  }

  function removeTimeslot(slot) {
    setTimeslots(timeslots.filter(s => s !== slot));
  }

  if (!config) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app">
      <header>
        <h1>🎓 Oikid Booking Rush</h1>
        <p className="status">Status: {status}</p>
        {message && <p className="message">{message}</p>}
      </header>

      <main>
        <section className="auth-section">
          <h2>🔐 Authentication</h2>
          <div className="button-group">
            <button onClick={handleManualLogin}>Manual Login</button>
          </div>
          <div className="auto-login-form">
            <input type="email" id="email-input" placeholder="Email" />
            <input type="password" id="password-input" placeholder="Password" />
            <button onClick={() => {
              const email = document.getElementById('email-input').value;
              const password = document.getElementById('password-input').value;
              handleAutoLogin(email, password);
            }}>Auto Login & Save</button>
          </div>
        </section>

        <section className="teachers-section">
          <h2>👨‍🏫 Teachers</h2>
          <button onClick={handleFetchTeachers}>Fetch Teachers</button>
          <div className="selected-teachers">
            <h3>Selected Teachers: {selectedTeachers.length}</h3>
            {selectedTeachers.map(id => (
              <span key={id} className="teacher-badge">
                {id}
                <button onClick={() => toggleTeacher(id)}>×</button>
              </span>
            ))}
          </div>
          <div className="teacher-list">
            {teachers.slice(0, 20).map(teacher => (
              <div key={teacher.id} className="teacher-item">
                <input
                  type="checkbox"
                  checked={selectedTeachers.includes(teacher.id)}
                  onChange={() => toggleTeacher(teacher.id)}
                />
                <span>{teacher.name} (ID: {teacher.id})</span>
              </div>
            ))}
          </div>
        </section>

        <section className="timeslots-section">
          <h2>⏰ Time Slots</h2>
          <div className="timeslot-form">
            <select id="weekday-select">
              <option value="mon">Monday</option>
              <option value="tue">Tuesday</option>
              <option value="wed">Wednesday</option>
              <option value="thu">Thursday</option>
              <option value="fri">Friday</option>
              <option value="sat">Saturday</option>
              <option value="sun">Sunday</option>
            </select>
            <input type="time" id="time-input" />
            <button onClick={addTimeslot}>Add Timeslot</button>
          </div>
          <div className="timeslot-list">
            {timeslots.map(slot => (
              <span key={slot} className="timeslot-badge">
                {slot}
                <button onClick={() => removeTimeslot(slot)}>×</button>
              </span>
            ))}
          </div>
        </section>

        <section className="config-section">
          <h2>⚙️ Configuration</h2>
          <button onClick={handleSaveConfig}>Save Configuration</button>
          <div className="config-display">
            <p>Teachers: {selectedTeachers.length}</p>
            <p>Timeslots: {timeslots.length}</p>
            <p>Max Classes: {config.rushSettings.maxClassesToBook}</p>
          </div>
        </section>

        <section className="rush-section">
          <h2>🚀 Booking Rush</h2>
          <button className="rush-button" onClick={handleStartRush}>
            Start Rush Now
          </button>
          <div className="schedule-controls">
            <button onClick={handleEnableAutoSchedule}>
              Enable Auto-Schedule
            </button>
            <button onClick={handleDisableAutoSchedule}>
              Disable Auto-Schedule
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('app'));
root.render(<App />);


