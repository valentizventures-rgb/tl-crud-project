// src/components/TLTable.jsx

import React from 'react';

function TLTable({ data, onDelete, onEditStart }) {
  return (
    <div className="tl-table-container">
      <h2>Location List ({data.length} entries)</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>City</th>
            <th>Company</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map(item => (
            <tr key={item.location_id}>
              <td>{item.location_id}</td>
              <td>{item.city}</td>
              <td>{item.company}</td>
              <td>
                <button className="edit-btn" onClick={() => onEditStart(item)}>Edit</button>
                <button 
                  className="delete-btn" 
                  onClick={() => onDelete(item.location_id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 && <p className="no-data">No locations found. Add a new entry above.</p>}
    </div>
  );
}

export default TLTable;