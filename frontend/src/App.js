import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const TOTAL_ROOMS = 5;

const App = () => {
  const [teamName, setTeamName] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [room, setRoom] = useState(1);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [hint, setHint] = useState('');
  const [timer, setTimer] = useState(300); // 5 minutes per room

  const hints = {
    1: "Check if YAML keys have proper colons.",
    2: "300 is not a valid IP octet. Stay within 10.0.x.x.",
    3: "You're missing the command to install Node packages.",
    4: "Check what instance type is running out of memory.",
    5: "Terraform resource blocks require quoted names."
  };

  const fetchRoom = async () => {
    try {
      const res = await axios.get(`http://184.73.34.212:3001/api/room/${room}`);
      setQuestion(res.data.question);
      setHint('');
      setTimer(300);
    } catch (err) {
      setQuestion('⚠️ Error fetching question. Please try again.');
    }
  };

  const handleLogin = async () => {
    try {
      await axios.post('http://184.73.34.212:3001/api/login', { teamName });
      setLoggedIn(true);
    } catch (err) {
      alert('Login failed. Please check connection.');
    }
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post('http://184.73.34.212:3001/api/submit', { teamName, answer });
      if (res.data.correct) {
        setRoom(res.data.nextRoom);
        setAnswer('');
        setFeedback('✅ Correct! Moving to next room...');
      } else {
        setFeedback('❌ Wrong answer. Try again.');
      }
    } catch (err) {
      setFeedback('⚠️ Submission failed. Try again.');
    }
  };

  useEffect(() => {
    if (!loggedIn || room > TOTAL_ROOMS) return;

    fetchRoom();

    const interval = setInterval(() => {
      setTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    const hintTimer = setTimeout(() => {
      setHint(hints[room]);
    }, 120000); // after 2 mins

    return () => {
      clearInterval(interval);
      clearTimeout(hintTimer);
    };
  }, [room, loggedIn]); // 👈 triggers on room change

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!loggedIn) {
    return (
      <div className="app">
        <h2 className="title">Team Login</h2>
        <input
          className="input"
          type="text"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          placeholder="Enter your team name"
        />
        <button className="button" onClick={handleLogin}>Start Game</button>
      </div>
    );
  }

  if (room > TOTAL_ROOMS) {
    return (
      <div className="app">
        <h2 className="title">🎉 Congratulations!</h2>
        <p>You’ve escaped all rooms. Well done, {teamName}! 🎯</p>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="progress-bar">
        <div className="progress" style={{ width: `${(room - 1) / TOTAL_ROOMS * 100}%` }}></div>
      </div>
      <h2 className="title">Room {room}</h2>
      <div className="question-box">
        <strong>Challenge:</strong>
        <pre>{question}</pre>
      </div>

      <p><strong>Time left:</strong> {formatTime(timer)}</p>

      <label htmlFor="answer">Your Fix:</label>
      <textarea
        id="answer"
        className="textarea"
        placeholder="Type your corrected YAML, command, or explanation here..."
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
      />

      <button className="button" onClick={handleSubmit}>Submit</button>

      {feedback && <p className="feedback">{feedback}</p>}
      {hint && <div className="hint">💡 Hint: {hint}</div>}
    </div>
  );
};

export default App;
