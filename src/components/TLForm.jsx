// src/components/TLForm.jsx

import React, { useState, useEffect } from 'react';

const initialFormState = { location_id: null, city: '', company: '' };

function TLForm({ currentEntry, onSave, onCancel }) {
  const [entry, setEntry] = useState(initialFormState);

  // Syncs the form with the entry being edited
  useEffect(() => {
    setEntry(currentEntry || initialFormState);
  }, [currentEntry]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEntry({ ...entry, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (entry.city.trim() && entry.company.trim()) {
      onSave(entry);
      // Note: We don't reset the form here; App.jsx handles setting currentEntry to null after a successful save.
    }
  };

  const isEditing = !!entry.location_id;

  return (
    <form className="tl-form" onSubmit={handleSubmit}>
      <h2>{isEditing ? `Edit ID: ${entry.location_id}` : 'Add New Location'}</h2>

      <label>City:</label>
      <input type="text" name="city" value={entry.city} onChange={handleChange} required />

      <label>Company:</label>
      <input type="text" name="company" value={entry.company} onChange={handleChange} required />

      <div className="form-actions">
        <button type="submit">{isEditing ? 'Update Entry' : 'Create Entry'}</button>
        {isEditing && (
          <button type="button" onClick={() => { onCancel(); setEntry(initialFormState); }}>
            Cancel Edit
          </button>
        )}
      </div>
    </form>
  );
}

export default TLForm;