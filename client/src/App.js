import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [titulo, setTitulo] = useState('');
  const [areaAcademica, setAreaAcademica] = useState('');
  const [dedicacion, setDedicacion] = useState('');
  const [aniosExperiencia, setAniosExperiencia] = useState(0);

  const [registros, setRegistros] = useState([]);
  
  // CORRECCIÓN 1: Usar ID en lugar de index
  const [editId, setEditId] = useState(null); 

  useEffect(() => {
    cargarDocentes();
  }, []);
  
  const cargarDocentes = async () => {
    try {
      const response = await fetch('http://localhost:3001/docentes');
      const data = await response.json();
      setRegistros(data);
    } catch (error) {
      alert('Error al cargar los docentes');
    }
  };

  const limpiarFormulario = () => {
    setNombre('');
    setCorreo('');
    setTelefono('');
    setTitulo('');
    setAreaAcademica('');
    setDedicacion('');
    setAniosExperiencia(0);
    setEditId(null); // Asegurarnos de limpiar el ID al limpiar el formulario
  };

  const registraDatos = async (e) => {
    e.preventDefault();

    const payload = {
      nombre,
      correo,
      telefono,
      titulo,
      area_academica: areaAcademica,
      dedicacion,
      anios_experiencia: aniosExperiencia
    };

    if (editId !== null) { // Si hay un ID, es una actualización
      try {
        const response = await fetch(`http://localhost:3001/docentes/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        
        if (response.ok) {
          // CORRECCIÓN 2: Actualizar el estado local usando map y el ID
          const registrosActualizados = registros.map(docente => 
            docente.id === editId ? { ...docente, ...payload } : docente
          );
          
          setRegistros(registrosActualizados);
          setEditId(null);
          limpiarFormulario();
          alert('Docente actualizado correctamente');
        } else {
          const err = await response.json().catch(() => ({})); 
          alert(err.error || 'Error al actualizar el docente');
        }
      } catch (error) {
        alert('Error de conexion al actualizar');
      }
    } else { // Si no hay ID, es un nuevo registro
      try {
        const response = await fetch('http://localhost:3001/docentes/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        
        if (response.ok) {
          // Asumiendo que el backend devuelve el objeto insertado con su nuevo ID
          setRegistros([...registros, data]); 
          limpiarFormulario();
          alert('Docente registrado correctamente');
        } else {
          alert(data.error || 'Error al guardar el docente');
        }
      } catch (error) {
        alert('Error de conexion al guardar');
      }
    }
  };

  const eliminarRegistro = async (id) => { // Recibe el ID directamente
    try {
      const response = await fetch(`http://localhost:3001/docentes/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        // Filtrar por ID
        setRegistros(registros.filter((docente) => docente.id !== id));
        if (editId === id) {
          limpiarFormulario();
        }
        alert('Docente eliminado correctamente');
      } else {
        alert('Error al eliminar el docente');
      }
    } catch (error) {
      alert('Error de conexion al eliminar el docente');
    }
  };

  const editarRegistro = (docente) => { // Pasa el objeto completo en lugar del index
    setEditId(docente.id); // CORRECCIÓN 3: Guardar el ID que se está editando
    setNombre(docente.nombre);
    setCorreo(docente.correo);
    setTelefono(docente.telefono);
    setTitulo(docente.titulo);
    setAreaAcademica(docente.area_academica);
    setDedicacion(docente.dedicacion);
    setAniosExperiencia(docente.anios_experiencia);
  };

  return (
    <div className="app-container">
      {/* ... (tu header y form permanecen igual) ... */}
      <header className="header">
        <h1>Gestión de docentes universitarios</h1>
        <p>Registro de profesores: datos académicos y de contacto</p>
      </header>

      <form className="docente-form" onSubmit={registraDatos}>
        <div className="form-group">
          <label>Nombre completo:</label>
          <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. María Fernanda López" />
        </div>
        <div className="form-group">
          <label>Correo institucional:</label>
          <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="nombre@universidad.edu" />
        </div>
        <div className="form-group">
          <label>Teléfono:</label>
          <input type="text" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Ej. +57 300 1234567" />
        </div>
        <div className="form-group">
          <label>Título académico máximo:</label>
          <input type="text" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Doctorado, Maestría, Especialización" />
        </div>
        <div className="form-group">
          <label>Área o programa académico:</label>
          <input type="text" value={areaAcademica} onChange={(e) => setAreaAcademica(e.target.value)} placeholder="Ej. Ingeniería de Software" />
        </div>
        <div className="form-group">
          <label>Dedicación:</label>
          <input type="text" value={dedicacion} onChange={(e) => setDedicacion(e.target.value)} placeholder="Ej. Tiempo completo, Medio tiempo" />
        </div>
        <div className="form-group full-width">
          <label>Años de experiencia docente:</label>
          <input type="number" value={aniosExperiencia} onChange={(e) => setAniosExperiencia(e.target.value)} placeholder="0" />
        </div>
        
        <button type="submit" className="submit-button">
          {editId !== null ? 'Actualizar' : 'Registrar'} {/* Cambiado a editId */}
        </button>
      </form>

      <table className="docentes-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Teléfono</th>
            <th>Título</th>
            <th>Área académica</th>
            <th>Dedicación</th>
            <th>Años exp.</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {/* Asegúrate de usar docente.id como key si es único */}
          {registros.map((docente) => (
            <tr key={docente.id}> 
              <td>{docente.nombre}</td>
              <td>{docente.correo}</td>
              <td>{docente.telefono}</td>
              <td>{docente.titulo}</td>
              <td>{docente.area_academica}</td>
              <td>{docente.dedicacion}</td>
              <td>{docente.anios_experiencia}</td>
              <td className="action-buttons">
                {/* Pasamos el objeto entero para editar, y solo el ID para eliminar */}
                <button className="edit-btn" onClick={() => editarRegistro(docente)}>Editar</button>
                <button className="delete-btn" onClick={() => eliminarRegistro(docente.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;