import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Contact({
  fields = [],
  onSubmit,
  submitButtonText = 'Submit',
  renderField,
}) {
  const initialState = fields.reduce((acc, f) => ({
    ...acc,
    [f.name]: f.type === 'file' ? null : '',
  }), { role: '' });

  const [values, setValues] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await axios.get(`/api/candidates/status?email=${values.email}`);
        setStatus(res.data.status);
      } catch (err) {
        console.error(err);
      }
    };

    if (values.email) checkStatus();
  }, [values.email]);

  const handleChange = (e, field) => {
    setValues(prev => ({
      ...prev,
      [field.name]: field.type === 'file' ? e.target.files[0] : e.target.value,
    }));
  };

  const handleRoleChange = (e) => {
    setValues(prev => ({ ...prev, role: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      fields.forEach(f => {
        const val = values[f.name];
        if (f.type === 'file') {
          if (val) formData.append(f.name, val);
        } else {
          formData.append(f.name, val || '');
        }
      });
      formData.append('role', values.role);
      await onSubmit(formData);
      setValues(initialState);
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };
const styles = {
  page: {
    minHeight: '100vh',
    backgroundImage: `url('/image/photo_1.png')`, // Your background image
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    background: 'rgba(0, 0, 0, 0.6)',  // Darker semi-transparent background
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    borderRadius: 16,
    padding: '40px 30px',
    maxWidth: 600,
    width: '100%',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.7)',
    color: '#fff',
    border: '1px solid rgba(255, 255, 255, 0.2)',  // subtle border for clarity
  },
  title: {
    textAlign: 'center',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#fff',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    display: 'block',
    marginBottom: 8,
    fontWeight: 600,
    fontSize: 15,
    color: '#fff',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    border: '1px solid rgba(255, 255, 255, 0.8)',  // stronger border
    borderRadius: 10,
    fontSize: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',  // darker input background
    color: '#fff',
    outline: 'none',
    transition: 'border 0.3s, box-shadow 0.3s',
    boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.3)',  // slight inset shadow
  },
  inputFocus: {
    borderColor: '#28a745',
    boxShadow: '0 0 8px #28a745',
  },
  error: {
    color: '#ff6b6b',
    fontSize: 14,
    marginBottom: 12,
  },
  button: {
    width: '100%',
    padding: '14px 0',
    fontSize: 16,
    fontWeight: 600,
    borderRadius: 10,
    border: 'none',
    backgroundColor: '#28a745',
    color: 'white',
    cursor: 'pointer',
    transition: 'background 0.3s ease',
  },
  buttonDisabled: {
    backgroundColor: '#999',
    cursor: 'not-allowed',
  },
};



  if (status === 'accepted') {
    return <div style={styles.container}><h2>✅ Your application was accepted!</h2></div>;
  }
  if (status === 'rejected') {
    return <div style={styles.container}><h2>❌ Your application was not accepted.</h2></div>;
  }

  return (
    <div style={styles.page}>
      <form onSubmit={handleSubmit} encType="multipart/form-data" style={styles.container}>
        <div style={styles.title}>Apply for a Role</div>

        {fields.map((f) => (
          <div key={f.name} style={styles.inputGroup}>
            <label htmlFor={f.name} style={styles.label}>
              {f.label}{f.required && ' *'}
            </label>
            {renderField ? renderField(f, values[f.name], (e) => handleChange(e, f)) : (
              <input
                id={f.name}
                name={f.name}
                type={f.type}
                required={f.required}
                placeholder={f.placeholder}
                value={f.type !== 'file' ? values[f.name] : undefined}
                onChange={(e) => handleChange(e, f)}
                style={styles.input}
              />
            )}
          </div>
        ))}

        <div style={styles.inputGroup}>
          <label htmlFor="role" style={styles.label}>Role *</label>
          <input
            id="role"
            name="role"
            required
            type="text"
            placeholder="e.g. Technician, Supervisor..."
            value={values.role}
            onChange={handleRoleChange}
            style={styles.input}
          />
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <button
          type="submit"
          disabled={submitting}
          style={{
            ...styles.button,
            ...(submitting ? styles.buttonDisabled : {})
          }}
        >
          {submitting ? 'Submitting...' : submitButtonText}
        </button>
      </form>
    </div>
  );
}
