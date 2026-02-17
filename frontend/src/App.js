import React from 'react';
import LandingPage from './components/LandingPage/';
import './App.css';

function App() {
  return (
    <div className="App" style={{ textAlign: 'center' }}>
      <header className="App-header">
        <h1 className="typewriter">Smart Transcript Playground</h1>
      </header>
      <LandingPage />
    </div>
  );
}

export default App;
