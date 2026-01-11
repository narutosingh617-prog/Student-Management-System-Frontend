import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Dashboard.css';

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [gpaCgpa, setGpaCgpa] = useState(null);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');

  useEffect(() => {
    fetchSubjects();
    fetchAttendance();
    fetchMarks();
    fetchGPACGPA();
    fetchFees();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const response = await api.get('/student/subjects');
      if (response.data.success) {
        setSubjects(response.data.subjects);
      }
    } catch (error) {
      toast.error('Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await api.get('/student/attendance', {
        params: selectedSubject ? { subjectId: selectedSubject } : {}
      });
      if (response.data.success) {
        setAttendance(response.data.attendance);
      }
    } catch (error) {
      toast.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  };

  const fetchMarks = async () => {
    setLoading(true);
    try {
      const response = await api.get('/student/marks');
      if (response.data.success) {
        setMarks(response.data.marks);
      }
    } catch (error) {
      toast.error('Failed to fetch marks');
    } finally {
      setLoading(false);
    }
  };

  const fetchGPACGPA = async () => {
    setLoading(true);
    try {
      const response = await api.get('/student/gpa-cgpa');
      if (response.data.success) {
        setGpaCgpa(response.data);
      }
    } catch (error) {
      toast.error('Failed to fetch GPA/CGPA');
    } finally {
      setLoading(false);
    }
  };

  const fetchFees = async () => {
    setLoading(true);
    try {
      const response = await api.get('/student/fees');
      if (response.data.success) {
        setFees(response.data.fees);
      }
    } catch (error) {
      toast.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAttendance = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      subjectId: parseInt(formData.get('subjectId')),
      attendanceDate: formData.get('attendanceDate'),
      status: formData.get('status')
    };

    try {
      const response = await api.post('/student/attendance', data);
      if (response.data.success) {
        toast.success('Attendance submitted successfully');
        e.target.reset();
        fetchAttendance();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit attendance');
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedSubject]);

  return (
    <Layout title="Student Dashboard">
      <div className="dashboard">
        <div className="tabs">
          <button
            className={activeTab === 'overview' ? 'active' : ''}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={activeTab === 'attendance' ? 'active' : ''}
            onClick={() => setActiveTab('attendance')}
          >
            Attendance
          </button>
          <button
            className={activeTab === 'marks' ? 'active' : ''}
            onClick={() => setActiveTab('marks')}
          >
            Marks
          </button>
          <button
            className={activeTab === 'gpa' ? 'active' : ''}
            onClick={() => setActiveTab('gpa')}
          >
            GPA/CGPA
          </button>
          <button
            className={activeTab === 'fees' ? 'active' : ''}
            onClick={() => setActiveTab('fees')}
          >
            Fees
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview">
              <h2>Overview</h2>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Enrolled Subjects</h3>
                  <p className="stat-number">{subjects.length}</p>
                </div>
                <div className="stat-card">
                  <h3>Current CGPA</h3>
                  <p className="stat-number">{gpaCgpa?.latestCGPA || '-'}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending Attendance</h3>
                  <p className="stat-number">
                    {attendance.filter(a => a.submission_status === 'PENDING').length}
                  </p>
                </div>
                <div className="stat-card">
                  <h3>Published Marks</h3>
                  <p className="stat-number">{marks.length}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="attendance-section">
              <h2>Attendance</h2>
              <div className="form-section">
                <h3>Submit Attendance</h3>
                <form onSubmit={handleSubmitAttendance}>
                  <div className="form-row">
                    <select name="subjectId" required>
                      <option value="">Select Subject</option>
                      {subjects.map((subject) => (
                        <option key={subject.subject_id} value={subject.subject_id}>
                          {subject.subject_name} - Semester {subject.semester_number}
                        </option>
                      ))}
                    </select>
                    <input type="date" name="attendanceDate" required />
                  </div>
                  <div className="form-row">
                    <select name="status" required>
                      <option value="">Select Status</option>
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT">Absent</option>
                    </select>
                  </div>
                  <button type="submit" className="btn-primary">Submit Attendance</button>
                </form>
              </div>
              <div className="filter-section">
                <label>Filter by Subject: </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                >
                  <option value="">All Subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject.subject_id} value={subject.subject_id}>
                      {subject.subject_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="table-section">
                <h3>Attendance Records</h3>
                {loading ? (
                  <p>Loading...</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Submission Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map((record) => (
                        <tr key={record.id}>
                          <td>{record.subject_name}</td>
                          <td>{new Date(record.attendance_date).toLocaleDateString()}</td>
                          <td>{record.status}</td>
                          <td>
                            <span className={`status-badge ${record.submission_status.toLowerCase()}`}>
                              {record.submission_status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'marks' && (
            <div className="marks-section">
              <h2>Marks</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Semester</th>
                      <th>Internal</th>
                      <th>Practical</th>
                      <th>Final</th>
                      <th>Total</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.map((mark) => (
                      <tr key={mark.id}>
                        <td>{mark.subject_name}</td>
                        <td>Semester {mark.semester_number}</td>
                        <td>{mark.internal_marks}</td>
                        <td>{mark.practical_marks}</td>
                        <td>{mark.final_exam_marks}</td>
                        <td>{mark.total_marks}</td>
                        <td>{mark.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'gpa' && (
            <div className="gpa-section">
              <h2>GPA/CGPA</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <div>
                  <div className="gpa-summary">
                    <div className="gpa-card">
                      <h3>Current CGPA</h3>
                      <p className="gpa-value">{gpaCgpa?.latestCGPA || '-'}</p>
                    </div>
                    <div className="gpa-card">
                      <h3>Current Semester</h3>
                      <p className="gpa-value">Semester {gpaCgpa?.currentSemester || '-'}</p>
                    </div>
                  </div>
                  <div className="table-section">
                    <h3>Semester-wise GPA/CGPA</h3>
                    <table>
                      <thead>
                        <tr>
                          <th>Semester</th>
                          <th>Semester GPA</th>
                          <th>Cumulative CGPA</th>
                          <th>Total Credits</th>
                        </tr>
                      </thead>
                      <tbody>
                        {gpaCgpa?.semesterRecords?.map((record) => (
                          <tr key={record.id}>
                            <td>Semester {record.semester_number}</td>
                            <td>{record.semester_gpa || '-'}</td>
                            <td>{record.cumulative_cgpa || '-'}</td>
                            <td>{record.total_credits || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="fees-section">
              <h2>Fee Records</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Semester</th>
                      <th>Academic Year</th>
                      <th>Total Amount</th>
                      <th>Paid Amount</th>
                      <th>Due Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fees.map((fee) => (
                      <tr key={fee.id}>
                        <td>Semester {fee.semester_number}</td>
                        <td>{fee.academic_year}</td>
                        <td>{fee.total_amount}</td>
                        <td>{fee.paid_amount}</td>
                        <td>{fee.due_amount}</td>
                        <td>
                          <span className={`status-badge ${fee.status.toLowerCase()}`}>
                            {fee.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default StudentDashboard;
