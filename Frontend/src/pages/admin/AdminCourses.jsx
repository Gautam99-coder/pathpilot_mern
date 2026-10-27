import { apiFetch } from '@/api';
import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/admin/AdminSidebar';

export default function AdminCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await apiFetch('/api/user/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setEnrollments(Array.isArray(data) ? data : []);
      } else {
        setError('Failed to fetch courses');
      }
    } catch (err) {
      console.error('Error fetching enrollments:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-background-light min-h-screen flex antialiased">
        <AdminSidebar />
        <main className="flex-grow p-10 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your courses...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-background-light min-h-screen flex antialiased">
      <AdminSidebar />

      <main className="flex-grow p-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Learning</h1>
              <p className="text-gray-500 text-sm">Track your enrolled courses and progress</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {enrollments.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="material-icons-round text-2xl text-gray-400">school</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">No Courses Yet</h3>
              <p className="text-gray-500 mb-6">You haven't enrolled in any courses yet. Start learning today!</p>
              <a 
                href="/admin/career-paths" 
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-dark transition"
              >
                <span className="material-icons-round text-sm">explore</span>
                Browse Courses
              </a>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((enrollment) => (
                <div key={enrollment._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {/* Course Image */}
                  <div className="h-48 bg-gradient-to-br from-green-500 to-green-600 relative overflow-hidden">
                    {enrollment.careerPath?.image ? (
                      <img 
                        src={enrollment.careerPath.image} 
                        alt={enrollment.careerPath.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="material-icons-round text-4xl text-white/80">code</span>
                      </div>
                    )}
                    
                    {/* Progress Badge */}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-xs font-bold text-gray-700">{enrollment.progress || 0}%</span>
                    </div>
                  </div>

                  {/* Course Content */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">
                        {enrollment.careerPath?.category || 'Course'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                      {enrollment.careerPath?.title || 'Untitled Course'}
                    </h3>

                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                      {enrollment.careerPath?.description || 'No description available'}
                    </p>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-gray-600">Progress</span>
                        <span className="text-xs text-gray-500">{enrollment.progress || 0}% Complete</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${enrollment.progress || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4 text-center">
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-lg font-bold text-gray-900">{enrollment.learningHours || 0}</div>
                        <div className="text-xs text-gray-500">Hours</div>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3">
                        <div className="text-lg font-bold text-gray-900">{enrollment.streak || 0}</div>
                        <div className="text-xs text-gray-500">Day Streak</div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <a
                      href={`/admin/progress/${enrollment.careerPath?._id}`}
                      className="w-full bg-primary text-white py-3 rounded-xl font-bold text-center block hover:bg-primary-dark transition"
                    >
                      {enrollment.progress === 100 ? 'View Certificate' : 'Continue Learning'}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}