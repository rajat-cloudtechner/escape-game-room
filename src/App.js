import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const App = () => {
  const [teamName, setTeamName] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [room, setRoom] = useState(1);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchRoom = async () => {
    const res = await axios.get(`http://localhost:3001/api/room/${room}`);
    setQuestion(res.data.question);
  };

  const handleLogin = async () => {
    await axios.post('http://localhost:3001/api/login', { teamName });
    setLoggedIn(true);
    fetchRoom();
  };

  const handleSubmit = async () => {
    const res = await axios.post('http://localhost:3001/api/submit`, { teamName, answer });
    if (res.data.correct) {
      setRoom(res.data.nextRoom);
      setAnswer('');
      setFeedback('Correct! Moving to next room.');
      fetchRoom();
    } else {
      setFeedback('Wrong answer. Try again.');
    }
  };

  if (!loggedIn) {
    return (
      <div className="app">
        <h2>Team Login</h2>
        <input type="text" value={teamName} onChange={(e) => setTeamName(e.target.value)} placeholder="Enter your team name" />
        <button onClick={handleLogin}>Start Game</button>
      </div>
    );
  }

  if (room > 5) {
    return <div className="app">🎉 Congratulations, you've escaped! 🎉</div>;
  }

  return (
    <div className="app">
      <h2>Room {room}</h2>
      <p>{question}</p>
      <textarea rows="4" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your answer here" />
      <br />
      <button onClick={handleSubmit}>Submit</button>
      <p>{feedback}</p>
    </div>
  );
};

export default App;
