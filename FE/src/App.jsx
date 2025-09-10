import React from 'react'
import UserManager from './components/UserManager'
import './App.css'

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>User Management App</h1>
      </header>
      <main className="app-main">
        <UserManager />
      </main>
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} - Simple User Management</p>
      </footer>
    </div>
  )
}

export default App