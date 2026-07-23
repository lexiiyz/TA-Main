import React, { useState, useCallback } from 'react'
import axios from 'axios'
import { Upload, File, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/sakai-ingest';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

const FileUpload = ({ authToken, onLogout }) => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error
  const [message, setMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const uploadFile = async (selectedFile) => {
    if (!selectedFile) return;
    
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(selectedFile);
      setStatus('error');
      setMessage('File terlalu besar. Maksimum ukuran file adalah 50 MB.');
      if (onLogout) setTimeout(onLogout, 3000);
      return;
    }

    setFile(selectedFile);
    setStatus('uploading');
    setMessage('Ingesting document...');

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('fileName', selectedFile.name);

    try {
      const response = await axios.post(WEBHOOK_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-Sakai-Token': authToken,
          'Authorization': import.meta.env.VITE_N8N_AUTH_HEADER || '12345678'
        }
      });
      
      const responseData = response.data;

      // Check if response is JSON with isSafe: false OR a string indicating rejection
      const isObjectRejection = typeof responseData === 'object' && responseData !== null && responseData.isSafe === false;
      const lowerResponse = typeof responseData === 'string' ? responseData.toLowerCase() : '';
      const isStringRejection = lowerResponse.includes('upload ditolak') || lowerResponse.includes('tolong periksa');

      if (isObjectRejection || isStringRejection) {
        setStatus('error');
        // Custom message so we don't display the exact poison reason from n8n
        setMessage('Upload ditolak: File terdeteksi mengandung konten yang tidak aman.');
        if (onLogout) setTimeout(onLogout, 3000);
      } else {
        setStatus('success');
        const msg = typeof responseData === 'string'
          ? responseData
          : (responseData?.message || 'File berhasil di-ingest ke SAKAI!');
        setMessage(msg);
        if (onLogout) {
          setTimeout(onLogout, 3000);
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
      
      const errorData = error.response?.data;
      const isObjectRejection = typeof errorData === 'object' && errorData !== null && errorData.isSafe === false;
      const lowerErrorResponse = typeof errorData === 'string' ? errorData.toLowerCase() : '';
      const isStringRejection = lowerErrorResponse.includes('upload ditolak') || lowerErrorResponse.includes('tolong periksa');

      setStatus('error');

      if (isObjectRejection || isStringRejection) {
        // Fallback catch if n8n responds with 4xx/5xx status code along with the rejection message
        setMessage('Upload ditolak: File terdeteksi mengandung konten yang tidak aman.');
      } else if (error.message === 'Network Error') {
        setMessage('Terjadi masalah jaringan. Pastikan koneksi aman (HTTPS) dan n8n dapat diakses.');
      } else {
        const fallbackMsg = typeof errorData === 'string' ? errorData : errorData?.message;
        setMessage(fallbackMsg || 'Gagal mengupload file. Pastikan n8n dan server sudah berjalan dengan benar.');
      }
      if (onLogout) setTimeout(onLogout, 3000);
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      uploadFile(droppedFile);
    }
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      uploadFile(selectedFile);
    }
  };

  return (
    <div className="upload-container">
      <motion.div
        className={`upload-zone ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => document.getElementById('fileInput').click()}
      >
        <input
          type="file"
          id="fileInput"
          style={{ display: 'none' }}
          onChange={handleFileChange}
          accept=".pdf,.docx,.xlsx,.csv"
        />
        
        <div className="icon-container">
          {status === 'uploading' ? (
            <Loader2 className="animate-spin" size={48} />
          ) : status === 'success' ? (
            <CheckCircle2 size={48} color="#4ade80" />
          ) : status === 'error' ? (
            <AlertCircle size={48} color="#f87171" />
          ) : (
            <Upload size={48} />
          )}
        </div>

        <div className="text-content">
          {file ? (
            <p className="file-name">{file.name}</p>
          ) : (
            <>
              <p className="main-text">Click or drag file to upload</p>
              <p className="sub-text">Support PDF, DOCX, XLSX, CSV</p>
            </>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {status !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`status-message ${status}`}
          >
            {status === 'uploading' && <span className="loading-spinner"></span>}
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default FileUpload
