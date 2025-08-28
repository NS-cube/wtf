import React, { useState } from 'react';
import { FileText, Download, Search, Filter, Clock, Eye, Star, Plus, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface PYQ {
  id: string;
  title: string;
  subject: string;
  faculty: string;
  class: string;
  year: string;
  type: 'Board Exam' | 'Model Question' | 'Important Questions';
  fileUrl: string;
  fileType: 'pdf' | 'doc';
  downloads: number;
  rating: number;
  createdAt: string;
  answers?: PYQAnswer[];
}

interface PYQAnswer {
  id: string;
  questionNumber: string;
  answer: string;
  explanation?: string;
  createdAt: string;
}

export default function PYQsPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [filterType, setFilterType] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPYQ, setSelectedPYQ] = useState<PYQ | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  // Sample PYQs data with answers
  const [pyqs, setPyqs] = useState<PYQ[]>([
    {
      id: '1',
      title: 'Physics Board Exam 2023',
      subject: 'Physics',
      faculty: 'Science',
      class: '12',
      year: '2023',
      type: 'Board Exam',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf',
      downloads: 1250,
      rating: 4.8,
      createdAt: '2024-01-15T10:00:00Z',
      answers: [
        {
          id: '1',
          questionNumber: '1',
          answer: 'The acceleration due to gravity is 9.8 m/s²',
          explanation: 'This is the standard value at sea level',
          createdAt: '2024-01-16T10:00:00Z'
        },
        {
          id: '2',
          questionNumber: '2',
          answer: 'Newton\'s first law states that an object at rest stays at rest',
          explanation: 'Also known as the law of inertia',
          createdAt: '2024-01-16T10:30:00Z'
        }
      ]
    },
    {
      id: '2',
      title: 'Mathematics Model Questions Set A',
      subject: 'Mathematics',
      faculty: 'Science',
      class: '11',
      year: '2024',
      type: 'Model Question',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf',
      downloads: 890,
      rating: 4.6,
      createdAt: '2024-01-10T14:30:00Z',
      answers: [
        {
          id: '3',
          questionNumber: '1',
          answer: 'The derivative of x² is 2x',
          explanation: 'Using the power rule: d/dx(x^n) = n*x^(n-1)',
          createdAt: '2024-01-11T10:00:00Z'
        }
      ]
    },
    {
      id: '3',
      title: 'Accountancy Important Questions',
      subject: 'Accountancy',
      faculty: 'Management',
      class: '12',
      year: '2024',
      type: 'Important Questions',
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      fileType: 'pdf',
      downloads: 567,
      rating: 4.5,
      createdAt: '2024-01-08T09:15:00Z',
      answers: []
    }
  ]);

  // Filter PYQs by user's faculty and search/filter criteria
  const filteredPYQs = pyqs.filter(pyq => {
    const matchesFaculty = pyq.faculty === user?.faculty;
    const matchesSearch = pyq.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pyq.subject.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = !filterSubject || pyq.subject === filterSubject;
    const matchesYear = !filterYear || pyq.year === filterYear;
    const matchesType = !filterType || pyq.type === filterType;
    return matchesFaculty && matchesSearch && matchesSubject && matchesYear && matchesType;
  });

  // Get unique values for filters
  const subjects = [...new Set(pyqs.filter(p => p.faculty === user?.faculty).map(p => p.subject))];
  const years = [...new Set(pyqs.map(p => p.year))].sort((a, b) => parseInt(b) - parseInt(a));
  const types = ['Board Exam', 'Model Question', 'Important Questions'];

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  const getFacultyColor = (faculty: string) => {
    const colors = {
      Science: 'text-green-600 bg-green-50',
      Management: 'text-blue-600 bg-blue-50',
      Humanities: 'text-purple-600 bg-purple-50',
      Law: 'text-red-600 bg-red-50',
      Education: 'text-orange-600 bg-orange-50'
    };
    return colors[faculty as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  const getTypeColor = (type: string) => {
    const colors = {
      'Board Exam': 'text-red-600 bg-red-50',
      'Model Question': 'text-blue-600 bg-blue-50',
      'Important Questions': 'text-orange-600 bg-orange-50'
    };
    return colors[type as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-3 w-3 ${
          i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const handleDownload = (pyq: PYQ) => {
    // Simulate download
    const link = document.createElement('a');
    link.href = pyq.fileUrl;
    link.download = `${pyq.title}.${pyq.fileType}`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Update download count
    setPyqs(prev => prev.map(p => 
      p.id === pyq.id ? { ...p, downloads: p.downloads + 1 } : p
    ));
  };

  const handleViewPYQ = (pyq: PYQ) => {
    window.open(pyq.fileUrl, '_blank');
  };

  const handleSeeAnswers = (pyq: PYQ) => {
    setSelectedPYQ(pyq);
    setShowAnswers(true);
  };

  const addPYQ = (pyqData: Omit<PYQ, 'id' | 'downloads' | 'rating' | 'createdAt'>) => {
    const newPYQ: PYQ = {
      ...pyqData,
      id: Date.now().toString(),
      downloads: 0,
      rating: 0,
      createdAt: new Date().toISOString(),
      answers: []
    };
    setPyqs(prev => [newPYQ, ...prev]);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Past Year Questions & Important Questions</h1>
          <p className="text-gray-600">Access previous year questions and important questions for {user?.faculty} faculty</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="mt-4 sm:mt-0 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add PYQ</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search PYQs and important questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <select
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Subjects</option>
          {subjects.map(subject => (
            <option key={subject} value={subject}>{subject}</option>
          ))}
        </select>
        <select
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Years</option>
          {years.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Types</option>
          {types.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{filteredPYQs.length}</div>
          <div className="text-sm text-gray-600">Available Papers</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{subjects.length}</div>
          <div className="text-sm text-gray-600">Subjects Covered</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-orange-600">{years.length}</div>
          <div className="text-sm text-gray-600">Years Available</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {filteredPYQs.reduce((acc, pyq) => acc + pyq.downloads, 0)}
          </div>
          <div className="text-sm text-gray-600">Total Downloads</div>
        </div>
      </div>

      {/* PYQs Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPYQs.length > 0 ? (
          filteredPYQs.map((pyq) => (
            <div key={pyq.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getFacultyColor(pyq.faculty)}`}>
                      {pyq.subject}
                    </span>
                    <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      Class {pyq.class}
                    </span>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(pyq.type)}`}>
                  {pyq.type}
                </span>
              </div>

              <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{pyq.title}</h3>
              
              <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
                <span className="font-medium">Year: {pyq.year}</span>
                <div className="flex items-center space-x-1">
                  {renderStars(pyq.rating)}
                  <span className="text-xs">({pyq.rating})</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center space-x-1">
                  <Download className="h-3 w-3" />
                  <span>{pyq.downloads} downloads</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="h-3 w-3" />
                  <span>{formatTimeAgo(pyq.createdAt)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleDownload(pyq)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm font-medium transition-colors flex items-center justify-center space-x-1"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download</span>
                  </button>
                  <button 
                    onClick={() => handleViewPYQ(pyq)}
                    className="px-3 py-2 border border-gray-300 rounded text-sm font-medium hover:bg-gray-50 transition-colors"
                  >
                    <Eye className="h-3 w-3" />
                  </button>
                </div>
                {pyq.answers && pyq.answers.length > 0 && (
                  <button
                    onClick={() => handleSeeAnswers(pyq)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded text-sm font-medium transition-colors"
                  >
                    See Answers ({pyq.answers.length})
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No PYQs found</h3>
            <p className="text-gray-600">No past year questions available for the selected criteria.</p>
          </div>
        )}
      </div>

      {/* Add PYQ Modal */}
      {showAddModal && (
        <AddPYQModal
          onClose={() => setShowAddModal(false)}
          onSubmit={(pyqData) => {
            addPYQ({
              ...pyqData,
              faculty: user?.faculty || 'Science'
            });
            setShowAddModal(false);
          }}
          userFaculty={user?.faculty || ''}
        />
      )}

      {/* Answers Modal */}
      {showAnswers && selectedPYQ && (
        <AnswersModal
          pyq={selectedPYQ}
          onClose={() => {
            setShowAnswers(false);
            setSelectedPYQ(null);
          }}
          onAddAnswer={(answer) => {
            setPyqs(prev => prev.map(p => 
              p.id === selectedPYQ.id 
                ? { ...p, answers: [...(p.answers || []), { ...answer, id: Date.now().toString(), createdAt: new Date().toISOString() }] }
                : p
            ));
            setSelectedPYQ(prev => prev ? { ...prev, answers: [...(prev.answers || []), { ...answer, id: Date.now().toString(), createdAt: new Date().toISOString() }] } : null);
          }}
        />
      )}
    </div>
  );
}

// Add PYQ Modal Component
function AddPYQModal({ 
  onClose, 
  onSubmit, 
  userFaculty 
}: { 
  onClose: () => void; 
  onSubmit: (data: Omit<PYQ, 'id' | 'downloads' | 'rating' | 'createdAt' | 'faculty'>) => void;
  userFaculty: string;
}) {
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    class: '',
    year: '',
    type: 'Board Exam' as 'Board Exam' | 'Model Question' | 'Important Questions',
    fileUrl: '',
    fileType: 'pdf' as 'pdf' | 'doc'
  });

  const subjectsByFaculty = {
    Science: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science'],
    Management: ['Accountancy', 'Economics', 'Business Studies', 'Marketing', 'Finance'],
    Humanities: ['Sociology', 'Psychology', 'History', 'Geography', 'Political Science'],
    Law: ['Constitutional Law', 'Criminal Law', 'Civil Law', 'Legal Studies'],
    Education: ['Teaching Methods', 'Educational Psychology', 'Curriculum Development', 'Pedagogy']
  };

  const subjects = subjectsByFaculty[userFaculty as keyof typeof subjectsByFaculty] || [];
  const types = ['Board Exam', 'Model Question', 'Important Questions'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.subject || !formData.class || !formData.year) return;

    onSubmit({
      ...formData,
      fileUrl: formData.fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Add PYQ</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., Physics Board Exam 2023"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select subject</option>
                  {subjects.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
                <select
                  value={formData.class}
                  onChange={(e) => setFormData(prev => ({ ...prev, class: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select class</option>
                  <option value="11">Class 11</option>
                  <option value="12">Class 12</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData(prev => ({ ...prev, year: e.target.value }))}
                  placeholder="2024"
                  min="2020"
                  max="2030"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {types.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">File URL (Optional)</label>
              <input
                type="url"
                value={formData.fileUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, fileUrl: e.target.value }))}
                placeholder="https://example.com/file.pdf"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="text-xs text-gray-500 mt-1">Leave empty to use default sample PDF</p>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Add PYQ
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Answers Modal Component
function AnswersModal({ 
  pyq, 
  onClose, 
  onAddAnswer 
}: { 
  pyq: PYQ; 
  onClose: () => void;
  onAddAnswer: (answer: Omit<PYQAnswer, 'id' | 'createdAt'>) => void;
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAnswer, setNewAnswer] = useState({
    questionNumber: '',
    answer: '',
    explanation: ''
  });

  const handleAddAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnswer.questionNumber || !newAnswer.answer) return;

    onAddAnswer(newAnswer);
    setNewAnswer({ questionNumber: '', answer: '', explanation: '' });
    setShowAddForm(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Answers - {pyq.title}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-4">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Add Answer</span>
            </button>
          </div>

          {showAddForm && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Add New Answer</h3>
              <form onSubmit={handleAddAnswer} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Question Number</label>
                  <input
                    type="text"
                    value={newAnswer.questionNumber}
                    onChange={(e) => setNewAnswer(prev => ({ ...prev, questionNumber: e.target.value }))}
                    placeholder="e.g., 1, 2a, 3b"
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Answer</label>
                  <textarea
                    value={newAnswer.answer}
                    onChange={(e) => setNewAnswer(prev => ({ ...prev, answer: e.target.value }))}
                    placeholder="Enter the answer..."
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                    rows={3}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Explanation (Optional)</label>
                  <textarea
                    value={newAnswer.explanation}
                    onChange={(e) => setNewAnswer(prev => ({ ...prev, explanation: e.target.value }))}
                    placeholder="Add explanation or working..."
                    className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                    rows={2}
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium transition-colors"
                  >
                    Add Answer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-4">
            {pyq.answers && pyq.answers.length > 0 ? (
              pyq.answers.map((answer) => (
                <div key={answer.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-medium">
                      Q{answer.questionNumber}
                    </span>
                    <span className="text-xs text-gray-500">
                      Added {new Date(answer.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mb-2">
                    <h4 className="font-medium text-gray-900 mb-1">Answer:</h4>
                    <p className="text-gray-700">{answer.answer}</p>
                  </div>
                  {answer.explanation && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Explanation:</h4>
                      <p className="text-gray-600 text-sm">{answer.explanation}</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>No answers available yet.</p>
                <p className="text-sm mt-1">Be the first to add an answer!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}