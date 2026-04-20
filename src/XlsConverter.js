import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import './XlsConverter.css';

function XlsConverter() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [converted, setConverted] = useState(false);
  const [convertedData, setConvertedData] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();

  function handleFile(selectedFile) {
    setError('');
    setConverted(false);
    setConvertedData(null);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith('.xls')) {
      setError('Please upload a .xls file');
      setFile(null);
      return;
    }

    setFile(selectedFile);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  }

  function handleConvert() {
    if (!file) {
      setError('Please select a .xls file first');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const xlsxData = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        setConvertedData(xlsxData);
        setConverted(true);
        setError('');
      } catch {
        setError('Failed to convert file. Make sure it is a valid .xls file.');
      }
    };
    reader.readAsArrayBuffer(file);
  }

  function handleDownload() {
    if (!convertedData) return;
    const blob = new Blob([convertedData], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name.replace(/\.xls$/i, '.xlsx');
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="converter-container">
      <div className="converter-card">
        <h2>XLS to XLSX Converter</h2>

        <div
          className={`drop-zone${dragOver ? ' drag-over' : ''}${file ? ' has-file' : ''}`}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".xls"
            style={{ display: 'none' }}
            onChange={(e) => handleFile(e.target.files[0])}
          />
          {file ? (
            <span className="file-name">{file.name}</span>
          ) : (
            <>
              <div className="upload-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 16 12 12 8 16" />
                  <line x1="12" y1="12" x2="12" y2="21" />
                  <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                </svg>
              </div>
              <p className="drop-label">Drag & drop a .xls file here</p>
              <span className="browse-link">or click to browse</span>
            </>
          )}
        </div>

        {error && <span className="error">{error}</span>}

        <button className="convert-btn" onClick={handleConvert} disabled={!file}>
          Convert
        </button>

        {converted && (
          <>
            <p className="success-message">Conversion successful!</p>
            <button className="download-btn" onClick={handleDownload}>
              Download .xlsx
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default XlsConverter;
