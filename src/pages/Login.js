import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loginType, setLoginType] = useState('email'); // 'email' or 'phone'
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !user.mustChangePassword) {
      if (user.role === 'super_admin') {
        navigate('/super-admin/dashboard');
      } else if (user.role === 'teacher') {
        navigate('/teacher/dashboard');
      } else if (user.role === 'student') {
        navigate('/student/dashboard');
      }
    } else if (user && user.mustChangePassword) {
      navigate('/change-password');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const loginData = {
      password
    };

    if (loginType === 'email') {
      if (!email) {
        alert('Please enter your email');
        return;
      }
      loginData.email = email;
    } else {
      if (!phone) {
        alert('Please enter your phone number');
        return;
      }
      loginData.phone = phone;
    }

    const result = await login(loginData.email, loginData.phone, password);

    if (result.success) {
      if (result.user?.mustChangePassword) {
        navigate('/change-password');
      } else {
        if (result.user?.role === 'super_admin') {
          navigate('/super-admin/dashboard');
        } else if (result.user?.role === 'teacher') {
          navigate('/teacher/dashboard');
        } else if (result.user?.role === 'student') {
          navigate('/student/dashboard');
        }
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Student Management System</h1>
        <h2>Login</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Login with:</label>
            <div className="login-type-toggle">
              <button
                type="button"
                className={loginType === 'email' ? 'active' : ''}
                onClick={() => setLoginType('email')}
              >
                Email
              </button>
              <button
                type="button"
                className={loginType === 'phone' ? 'active' : ''}
                onClick={() => setLoginType('phone')}
              >
                Phone
              </button>
            </div>
          </div>

          {loginType === 'email' ? (
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn-primary">
            Login
          </button>
        </form>

        <div className="login-info">
          <p><strong>Default Super Admin:</strong></p>
          <p>Email: admin@studentmanagement.com</p>
          <p>Password: Hello12@#</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
