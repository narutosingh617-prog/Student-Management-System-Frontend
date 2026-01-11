import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Dashboard.css';

const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'teachers') {
      fetchTeachers();
    } else if (activeTab === 'students') {
      fetchStudents();
    } else if (activeTab === 'semesters') {
      fetchSemesters();
    } else if (activeTab === 'subjects') {
      fetchSubjects();
    }
  }, [activeTab]);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/super-admin/teachers');
      if (response.data.success) {
        setTeachers(response.data.teachers);
      }
    } catch (error) {
      toast.error('Failed to fetch teachers');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/super-admin/students');
      if (response.data.success) {
        setStudents(response.data.students);
      }
    } catch (error) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const fetchSemesters = async () => {
    setLoading(true);
    try {
      const response = await api.get('/super-admin/semesters');
      if (response.data.success) {
        setSemesters(response.data.semesters);
      }
    } catch (error) {
      toast.error('Failed to fetch semesters');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const response = await api.get('/super-admin/subjects');
      if (response.data.success) {
        setSubjects(response.data.subjects);
      }
    } catch (error) {
      toast.error('Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      email: formData.get('email'),
      phone: formData.get('phone'),
      password: formData.get('password'),
      name: formData.get('name'),
      employeeId: formData.get('employeeId'),
      department: formData.get('department')
    };

    try {
      const response = await api.post('/super-admin/teachers', data);
      if (response.data.success) {
        toast.success('Teacher created successfully');
        e.target.reset();
        fetchTeachers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create teacher');
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      email: formData.get('email'),
      phone: formData.get('phone'),
      password: formData.get('password'),
      name: formData.get('name'),
      studentId: formData.get('studentId'),
      program: formData.get('program'),
      currentSemester: parseInt(formData.get('currentSemester')) || 1
    };

    try {
      const response = await api.post('/super-admin/students', data);
      if (response.data.success) {
        toast.success('Student created successfully');
        e.target.reset();
        fetchStudents();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create student');
    }
  };

  const handleCreateSemester = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      semesterNumber: parseInt(formData.get('semesterNumber')),
      name: formData.get('name'),
      academicYear: formData.get('academicYear')
    };

    try {
      const response = await api.post('/super-admin/semesters', data);
      if (response.data.success) {
        toast.success('Semester created successfully');
        e.target.reset();
        fetchSemesters();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create semester');
    }
  };

  const handleCreateSubject = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      semesterId: parseInt(formData.get('semesterId')),
      subjectCode: formData.get('subjectCode'),
      subjectName: formData.get('subjectName'),
      credits: parseFloat(formData.get('credits')) || 3.00
    };

    try {
      const response = await api.post('/super-admin/subjects', data);
      if (response.data.success) {
        toast.success('Subject created successfully');
        e.target.reset();
        fetchSubjects();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create subject');
    }
  };

  return (
    <Layout title="Super Admin Dashboard">
      <div className="dashboard">
        <div className="tabs">
          <button
            className={activeTab === 'overview' ? 'active' : ''}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={activeTab === 'teachers' ? 'active' : ''}
            onClick={() => setActiveTab('teachers')}
          >
            Teachers
          </button>
          <button
            className={activeTab === 'students' ? 'active' : ''}
            onClick={() => setActiveTab('students')}
          >
            Students
          </button>
          <button
            className={activeTab === 'semesters' ? 'active' : ''}
            onClick={() => setActiveTab('semesters')}
          >
            Semesters
          </button>
          <button
            className={activeTab === 'subjects' ? 'active' : ''}
            onClick={() => setActiveTab('subjects')}
          >
            Subjects
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview">
              <h2>Overview</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Teachers</h3>
                  <p className="stat-number">{teachers.length}</p>
                </div>
                <div className="stat-card">
                  <h3>Students</h3>
                  <p className="stat-number">{students.length}</p>
                </div>
                <div className="stat-card">
                  <h3>Semesters</h3>
                  <p className="stat-number">{semesters.length}</p>
                </div>
                <div className="stat-card">
                  <h3>Subjects</h3>
                  <p className="stat-number">{subjects.length}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'teachers' && (
            <div className="teachers-section">
              <h2>Teacher Management</h2>
              <div className="form-section">
                <h3>Create New Teacher</h3>
                <form onSubmit={handleCreateTeacher}>
                  <div className="form-row">
                    <input type="email" name="email" placeholder="Email" required />
                    <input type="tel" name="phone" placeholder="Phone" required />
                  </div>
                  <div className="form-row">
                    <input type="password" name="password" placeholder="Password" required />
                    <input type="text" name="name" placeholder="Name" required />
                  </div>
                  <div className="form-row">
                    <input type="text" name="employeeId" placeholder="Employee ID" required />
                    <input type="text" name="department" placeholder="Department" />
                  </div>
                  <button type="submit" className="btn-primary">Create Teacher</button>
                </form>
              </div>
              <div className="table-section">
                <h3>All Teachers</h3>
                {loading ? (
                  <p>Loading...</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Employee ID</th>
                        <th>Department</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {teachers.map((teacher) => (
                        <tr key={teacher.id}>
                          <td>{teacher.name}</td>
                          <td>{teacher.email}</td>
                          <td>{teacher.phone}</td>
                          <td>{teacher.employee_id}</td>
                          <td>{teacher.department || '-'}</td>
                          <td>{teacher.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="students-section">
              <h2>Student Management</h2>
              <div className="form-section">
                <h3>Create New Student</h3>
                <form onSubmit={handleCreateStudent}>
                  <div className="form-row">
                    <input type="email" name="email" placeholder="Email" required />
                    <input type="tel" name="phone" placeholder="Phone" required />
                  </div>
                  <div className="form-row">
                    <input type="password" name="password" placeholder="Password" required />
                    <input type="text" name="name" placeholder="Name" required />
                  </div>
                  <div className="form-row">
                    <input type="text" name="studentId" placeholder="Student ID" required />
                    <input type="text" name="program" placeholder="Program" required />
                  </div>
                  <div className="form-row">
                    <input type="number" name="currentSemester" placeholder="Current Semester (1-8)" min="1" max="8" />
                  </div>
                  <button type="submit" className="btn-primary">Create Student</button>
                </form>
              </div>
              <div className="table-section">
                <h3>All Students</h3>
                {loading ? (
                  <p>Loading...</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Student ID</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Program</th>
                        <th>Current Semester</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student.id}>
                          <td>{student.name}</td>
                          <td>{student.student_id}</td>
                          <td>{student.email}</td>
                          <td>{student.phone}</td>
                          <td>{student.program}</td>
                          <td>{student.current_semester}</td>
                          <td>{student.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'semesters' && (
            <div className="semesters-section">
              <h2>Semester Management</h2>
              <div className="form-section">
                <h3>Create New Semester</h3>
                <form onSubmit={handleCreateSemester}>
                  <div className="form-row">
                    <input type="number" name="semesterNumber" placeholder="Semester Number (1-8)" min="1" max="8" required />
                    <input type="text" name="name" placeholder="Semester Name" required />
                  </div>
                  <div className="form-row">
                    <input type="text" name="academicYear" placeholder="Academic Year (e.g., 2023-24)" />
                  </div>
                  <button type="submit" className="btn-primary">Create Semester</button>
                </form>
              </div>
              <div className="table-section">
                <h3>All Semesters</h3>
                {loading ? (
                  <p>Loading...</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Semester Number</th>
                        <th>Name</th>
                        <th>Academic Year</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {semesters.map((semester) => (
                        <tr key={semester.id}>
                          <td>{semester.semester_number}</td>
                          <td>{semester.name}</td>
                          <td>{semester.academic_year || '-'}</td>
                          <td>{semester.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'subjects' && (
            <div className="subjects-section">
              <h2>Subject Management</h2>
              <div className="form-section">
                <h3>Create New Subject</h3>
                <form onSubmit={handleCreateSubject}>
                  <div className="form-row">
                    <select name="semesterId" required>
                      <option value="">Select Semester</option>
                      {semesters.map((sem) => (
                        <option key={sem.id} value={sem.id}>
                          Semester {sem.semester_number} - {sem.name}
                        </option>
                      ))}
                    </select>
                    <input type="text" name="subjectCode" placeholder="Subject Code" required />
                  </div>
                  <div className="form-row">
                    <input type="text" name="subjectName" placeholder="Subject Name" required />
                    <input type="number" name="credits" placeholder="Credits" step="0.01" min="0" max="10" defaultValue="3.00" />
                  </div>
                  <button type="submit" className="btn-primary">Create Subject</button>
                </form>
              </div>
              <div className="table-section">
                <h3>All Subjects</h3>
                {loading ? (
                  <p>Loading...</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Subject Code</th>
                        <th>Subject Name</th>
                        <th>Semester</th>
                        <th>Credits</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subjects.map((subject) => (
                        <tr key={subject.id}>
                          <td>{subject.subject_code}</td>
                          <td>{subject.subject_name}</td>
                          <td>Semester {subject.semester_number}</td>
                          <td>{subject.credits}</td>
                          <td>{subject.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default SuperAdminDashboard;
