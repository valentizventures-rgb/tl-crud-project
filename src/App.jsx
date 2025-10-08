// src/App.jsx (REPLACE all existing content with this)

import React, { useState, useEffect } from 'react';
import TLTable from './components/TLTable';
import TLForm from './components/TLForm';
import './App.css'; // Make sure this CSS file exists!

const API_BASE_URL = 'http://localhost:5000/api/locations'; // Must match Express port

function App() {
  const [tlData, setTlData] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);

  // --- READ (R) - Fetch Data ---
  const fetchLocations = async () => {
    try {
      // NOTE: This will fail if your backend (server.js) is not running on port 5000
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setTlData(data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  // --- DELETE (D) ---
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Deletion failed');
      fetchLocations();
    } catch (error) {
      console.error('Error deleting data:', error);
    }
  };

  // --- CREATE/UPDATE (C & U) ---
  const handleSave = async (item) => {
    try {
      let response;
      const bodyData = JSON.stringify({ city: item.city, company: item.company });

      if (item.location_id) {
        // UPDATE
        response = await fetch(`${API_BASE_URL}/${item.location_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: bodyData,
        });
      } else {
        // CREATE
        response = await fetch(API_BASE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: bodyData,
        });
      }

      if (response.ok) {
        fetchLocations(); 
        setEditingEntry(null);
      } else {
        console.error('Failed to save entry. Response status:', response.status);
      }
    } catch (error) {
      console.error('Network error during save:', error);
    }
  };

  const handleEditStart = (entry) => setEditingEntry(entry);

  return (
    <div className="app-container">
      <h1>TL Location CRUD Project (PostgreSQL)</h1>
      <div className="content-area">
        <TLForm 
          currentEntry={editingEntry} 
          onSave={handleSave} 
          onCancel={() => setEditingEntry(null)}
        />
        <TLTable
          data={tlData}
          onDelete={handleDelete}
          onEditStart={handleEditStart}
        />
      </div>
    </div>
  );
}

export default App;