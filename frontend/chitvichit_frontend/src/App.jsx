import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import DataUpload from './components/DataUpload'
import Visualization from './components/Visualization'
import AIChat from './components/AIChat'
import DashboardBuilder from './components/DashboardBuilder'
import './App.css'

function App() {
  const [datasets, setDatasets] = useState([])
  const [currentDataset, setCurrentDataset] = useState(null)

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route 
              path="/" 
              element={
                <Dashboard 
                  datasets={datasets} 
                  currentDataset={currentDataset}
                  setCurrentDataset={setCurrentDataset}
                />
              } 
            />
            <Route 
              path="/upload" 
              element={
                <DataUpload 
                  datasets={datasets}
                  setDatasets={setDatasets}
                  setCurrentDataset={setCurrentDataset}
                />
              } 
            />
            <Route 
              path="/visualize" 
              element={
                <Visualization 
                  currentDataset={currentDataset}
                  datasets={datasets}
                  setCurrentDataset={setCurrentDataset}
                />
              } 
            />
            <Route 
              path="/dashboard-builder" 
              element={
                <DashboardBuilder 
                  currentDataset={currentDataset}
                  datasets={datasets}
                  setCurrentDataset={setCurrentDataset}
                />
              } 
            />
            <Route 
              path="/ai-chat" 
              element={
                <AIChat 
                  currentDataset={currentDataset}
                  datasets={datasets}
                />
              } 
            />
          </Routes>
        </main>
        <Toaster />
      </div>
    </Router>
  )
}

export default App
