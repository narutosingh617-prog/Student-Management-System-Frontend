import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Dashboard.css';

const TeacherDashboard = () => {
  const [activeTab, setActiveTab] = useState('subjects');
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSubjects();
  }, []);

  useEffect(() => {
    if (selectedSubject) {
      fetchEnrolledStudents();
      fetchAttendance();
      fetchMarks();
    }
  }, [selectedSubject]);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const response = await api.get('/teacher/subjects');
      if (response.data.success) {
        setSubjects(response.data.subjects);
        if (response.data.subjects.length > 0 && !selectedSubject) {
          setSelectedSubject(response.data.subjects[0].id);
        }
      }
    } catch (error) {
      toast.error('Failed to fetch subjects');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledStudents = async () => {
    if (!selectedSubject) return;
    setLoading(true);
    try {
      const response = await api.get(`/teacher/subjects/${selectedSubject}/students`);
      if (response.data.success) {
        setEnrolledStudents(response.data.students);
      }
    } catch (error) {
      toast.error('Failed to fetch enrolled students');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async () => {
    if (!selectedSubject) return;
    setLoading(true);
    try {
      const response = await api.get(`/teacher/subjects/${selectedSubject}/attendance`);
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
    if (!selectedSubject) return;
    setLoading(true);
    try {
      const response = await api.get(`/teacher/subjects/${selectedSubject}/marks`);
      if (response.data.success) {
        setMarks(response.data.marks);
      }
    } catch (error) {
      toast.error('Failed to fetch marks');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAttendance = async (attendanceId, status) => {
    try {
      const response = await api.put(`/teacher/attendance/${attendanceId}/status`, { status });
      if (response.data.success) {
        toast.success(`Attendance ${status.toLowerCase()} successfully`);
        fetchAttendance();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update attendance');
    }
  };

  const handleEnterMarks = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      studentId: parseInt(formData.get('studentId')),
      subjectId: parseInt(selectedSubject),
      semesterId: parseInt(formData.get('semesterId')),
      internalMarks: parseFloat(formData.get('internalMarks')) || 0,
      practicalMarks: parseFloat(formData.get('practicalMarks')) || 0,
      finalExamMarks: parseFloat(formData.get('finalExamMarks')) || 0
    };

    try {
      const response = await api.post('/teacher/marks', data);
      if (response.data.success) {
        toast.success('Marks entered successfully');
        e.target.reset();
        fetchMarks();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to enter marks');
    }
  };

  const handlePublishMarks = async (marksId) => {
    try {
      const response = await api.put(`/teacher/marks/${marksId}/publish`);
      if (response.data.success) {
        toast.success('Marks published successfully');
        fetchMarks();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to publish marks');
    }
  };

  const currentSubject = subjects.find(s => s.id === parseInt(selectedSubject));

  return (
    <Layout title="Teacher Dashboard">
      <div className="dashboard">
        <div className="subject-selector">
          <label>Select Subject: </label>
          <select
            value={selectedSubject || ''}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.subject_name} - Semester {subject.semester_number}
              </option>
            ))}
          </select>
        </div>

        <div className="tabs">
          <button
            className={activeTab === 'students' ? 'active' : ''}
            onClick={() => setActiveTab('students')}
          >
            Students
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
        </div>

        <div className="tab-content">
          {activeTab === 'students' && (
            <div className="students-section">
              <h2>Enrolled Students - {currentSubject?.subject_name}</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Enrollment Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrolledStudents.map((student) => (
                      <tr key={student.id}>
                        <td>{student.student_id_number}</td>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.phone}</td>
                        <td>{new Date(student.enrolled_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="attendance-section">
              <h2>Attendance - {currentSubject?.subject_name}</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Submission Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance
                      .filter(a => a.submission_status === 'PENDING')
                      .map((record) => (
                        <tr key={record.id}>
                          <td>{record.student_id_number}</td>
                          <td>{record.student_name}</td>
                          <td>{new Date(record.attendance_date).toLocaleDateString()}</td>
                          <td>{record.status}</td>
                          <td>{record.submission_status}</td>
                          <td>
                            <button
                              className="btn-success"
                              onClick={() => handleApproveAttendance(record.id, 'APPROVED')}
                            >
                              Approve
                            </button>
                            <button
                              className="btn-danger"
                              onClick={() => handleApproveAttendance(record.id, 'REJECTED')}
                            >
                              Reject
                            </button>
                          </td>
                        </tr>
                      ))}
                    {attendance.filter(a => a.submission_status === 'PENDING').length === 0 && (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center' }}>
                          No pending attendance records
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'marks' && (
            <div className="marks-section">
              <h2>Marks - {currentSubject?.subject_name}</h2>
              <div className="form-section">
                <h3>Enter Marks</h3>
                <form onSubmit={handleEnterMarks}>
                  <div className="form-row">
                    <select name="studentId" required>
                      <option value="">Select Student</option>
                      {enrolledStudents.map((student) => (
                        <option key={student.id} value={student.id}>
                          {student.student_id_number} - {student.name}
                        </option>
                      ))}
                    </select>
                    <input type="number" name="semesterId" placeholder="Semester ID" required />
                  </div>
                  <div className="form-row">
                    <input type="number" name="internalMarks" placeholder="Internal Marks (0-30)" min="0" max="30" step="0.01" />
                    <input type="number" name="practicalMarks" placeholder="Practical Marks (0-20)" min="0" max="20" step="0.01" />
                  </div>
                  <div className="form-row">
                    <input type="number" name="finalExamMarks" placeholder="Final Exam Marks (0-50)" min="0" max="50" step="0.01" />
                  </div>
                  <button type="submit" className="btn-primary">Enter Marks</button>
                </form>
              </div>
              <div className="table-section">
                <h3>All Marks</h3>
                {loading ? (
                  <p>Loading...</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Internal</th>
                        <th>Practical</th>
                        <th>Final</th>
                        <th>Total</th>
                        <th>Grade</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {marks.map((mark) => (
                        <tr key={mark.id}>
                          <td>{mark.student_id_number}</td>
                          <td>{mark.student_name}</td>
                          <td>{mark.internal_marks}</td>
                          <td>{mark.practical_marks}</td>
                          <td>{mark.final_exam_marks}</td>
                          <td>{mark.total_marks}</td>
                          <td>{mark.grade}</td>
                          <td>{mark.status}</td>
                          <td>
                            {mark.status === 'DRAFT' && (
                              <button
                                className="btn-success"
                                onClick={() => handlePublishMarks(mark.id)}
                              >
                                Publish
                              </button>
                            )}
                          </td>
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

export default TeacherDashboard;
