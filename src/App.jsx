import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { CloudRain, BarChart3 } from 'lucide-react';
import { LocationProvider } from './context/LocationContext';
import Dashboard from './pages/Dashboard';
import Historical from './pages/Historical';
import ThemeSelector from './components/ThemeSelector';
import SearchBar from './components/SearchBar';

function App() {
  return (
    <LocationProvider>
      <Router>
        <div className="app-container">
          <nav className="top-nav glass-panel">
            <div className="flex items-center gap-4">
              <CloudRain className="metric-icon" size={32} />
              <h1 className="title-gradient" style={{ margin: 0 }}>Atmos<span style={{ fontWeight: 300 }}>IQ</span></h1>
            </div>
            <div className="nav-links">
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <div className="flex items-center gap-2">
                  <CloudRain size={18} />
                  <span>Current & Hourly</span>
                </div>
              </NavLink>
              <NavLink to="/historical" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <div className="flex items-center gap-2">
                  <BarChart3 size={18} />
                  <span>Historical</span>
                </div>
              </NavLink>
              <ThemeSelector />
              <SearchBar />
            </div>
          </nav>

          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/historical" element={<Historical />} />
            </Routes>
          </main>
        </div>
      </Router>
    </LocationProvider>
  );
}

export default App;
