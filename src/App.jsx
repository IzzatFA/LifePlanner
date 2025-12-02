import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Home from './pages/Home';
import Planner from './pages/Planner';
import History from './pages/History';
import Profile from './pages/Profile';
import TaskDetail from './pages/TaskDetail';
import Login from './pages/Login';
import Account from './pages/Account';

function App() {
    return (
        <AuthProvider>
            <ThemeProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />

                        <Route path="/" element={
                            <ProtectedRoute>
                                <Layout />
                            </ProtectedRoute>
                        }>
                            <Route index element={<Home />} />
                            <Route path="planner" element={<Planner />} />
                            <Route path="history" element={<History />} />
                            <Route path="profile" element={<Profile />} />
                            <Route path="account" element={<Account />} />
                            <Route path="task/:id" element={<TaskDetail />} />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </ThemeProvider>
        </AuthProvider>
    );
}

export default App;
