import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  answer: string;
  askedBy: string;
  answeredBy: string;
  date: string;
}

interface QuestionsSectionProps {
  questions: Question[];
  onAddQuestion: (question: string) => void;
}

const QuestionsSection: React.FC<QuestionsSectionProps> = ({ questions, onAddQuestion }) => {
  const [newQuestion, setNewQuestion] = useState('');
  const [expandedQuestions, setExpandedQuestions] = useState<number[]>([]);

  const handleAddQuestion = () => {
    if (newQuestion.trim()) {
      onAddQuestion(newQuestion);
      setNewQuestion('');
    }
  };

  const toggleQuestion = (questionId: number) => {
    setExpandedQuestions(prev => 
      prev.includes(questionId) 
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    );
  };

  return (
    <div className="space-y-6">
      {/* Add New Question Form */}
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-3">Ask a Question</h3>
        <div className="space-y-3">
          <textarea
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Ask anything about this medicine..."
            className="w-full p-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={3}
          />
          <button
            onClick={handleAddQuestion}
            disabled={!newQuestion.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            Submit Question
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((qa) => (
          <div key={qa.id} className="border border-gray-200 rounded-lg">
            <button
              onClick={() => toggleQuestion(qa.id)}
              className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50"
            >
              <span className="font-medium text-gray-900">{qa.question}</span>
              {expandedQuestions.includes(qa.id) ? (
                <ChevronUp className="w-5 h-5 text-gray-500" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-500" />
              )}
            </button>
            {expandedQuestions.includes(qa.id) && (
              <div className="px-4 pb-4 border-t border-gray-100">
                <div className="bg-blue-50 p-3 rounded-lg mb-2">
                  <p className="text-gray-700">{qa.answer}</p>
                  <div className="flex items-center space-x-2 mt-2 text-sm text-gray-600">
                    <span>Answered by {qa.answeredBy}</span>
                    <span>•</span>
                    <span>{qa.date}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionsSection;
