import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain, BookOpen, Clock, Trophy, CheckCircle, XCircle, 
  AlertCircle, Play, Sparkles, Target, Zap, History, Timer
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useSearchParams } from 'react-router-dom';

interface Quiz {
  id: string;
  title: string;
  description: string;
  aircraft: string;
  system: string;
  courseId?: string;
  timeLimit: number;
  passingScore: number;
  questionCount: number;
  createdBy: string;
  generatedBy: string;
  createdAt: string;
  attempts?: number;
  bestScore?: number;
  lastAttempt?: string;
}

interface Question {
  id: string;
  type: 'multiple-choice' | 'true-false' | 'fill-blank' | 'matching';
  question: string;
  options?: string[];
  points: number;
  difficulty: string;
  topic: string;
}

interface QuizResult {
  attemptId: string;
  score: number;
  percentage: number;
  passed: boolean;
  passingScore: number;
  results: {
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
    explanation: string;
    correctAnswer: string;
  }[];
  timeTaken: number;
}

const difficultyColors: Record<string, string> = {
  easy: 'bg-green-500/20 text-green-400',
  medium: 'bg-yellow-500/20 text-yellow-400',
  hard: 'bg-red-500/20 text-red-400',
};

const aircraftLabels: Record<string, string> = {
  'su-30mki': 'Su-30MKI',
  'mig-29': 'MiG-29',
  'tejas': 'Tejas',
  'mi-17': 'Mi-17',
  'general': 'General',
};

export default function QuizPage() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('browse');
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [takingQuiz, setTakingQuiz] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<QuizResult | null>(null);
  const [showGenerator, setShowGenerator] = useState(false);
  const [generateParams, setGenerateParams] = useState({
    topic: '',
    aircraft: 'su-30mki',
    system: 'engine',
    questionCount: 5,
  });
  const [generating, setGenerating] = useState(false);
  const [attemptHistory, setAttemptHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchQuizzes();
    fetchAttemptHistory();
    
    const quizId = searchParams.get('quiz');
    if (quizId) {
      loadQuiz(quizId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (takingQuiz && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (takingQuiz && timeLeft === 0 && quizQuestions.length > 0) {
      submitQuiz();
    }
  }, [takingQuiz, timeLeft]);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<any>('/quizzes');
      setQuizzes(data.quizzes);
    } catch (error) {
      console.error('Failed to fetch quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttemptHistory = async () => {
    try {
      const data = await apiFetch<any>('/quizzes/attempts/history');
      setAttemptHistory(data.attempts);
    } catch (error) {
      console.error('Failed to fetch attempt history:', error);
    }
  };

  const loadQuiz = async (quizId: string) => {
    try {
      const data = await apiFetch<any>(`/quizzes/${quizId}`);
      setQuizQuestions(data.questions);
      setSelectedQuiz(data);
      setActiveTab('take');
    } catch (error) {
      console.error('Failed to load quiz:', error);
    }
  };

  const startQuiz = async (quiz: Quiz) => {
    try {
      const data = await apiFetch<any>(`/quizzes/${quiz.id}`);
      setQuizQuestions(data.questions);
      setSelectedQuiz(quiz);
      setAnswers({});
      setCurrentQuestion(0);
      setTimeLeft((data.timeLimit || 15) * 60);
      setTakingQuiz(true);
      setShowResults(false);
      setResults(null);
      setActiveTab('take');
    } catch (error) {
      console.error('Failed to start quiz:', error);
    }
  };

  const submitQuiz = async () => {
    if (!selectedQuiz) return;
    
    setTakingQuiz(false);
    
    try {
      const data = await apiFetch<any>(`/quizzes/${selectedQuiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          answers,
          timeTaken: (selectedQuiz.timeLimit || 15) * 60 - timeLeft,
        }),
      });
      setResults(data);
      setShowResults(true);
      fetchAttemptHistory();
    } catch (error) {
      console.error('Failed to submit quiz:', error);
    }
  };

  const generateQuiz = async () => {
    setGenerating(true);
    try {
      const data = await apiFetch<any>('/quizzes/generate', {
        method: 'POST',
        body: JSON.stringify(generateParams),
      });
      setSelectedQuiz(data);
      setQuizQuestions(data.questions);
      setAnswers({});
      setCurrentQuestion(0);
      setTimeLeft((data.timeLimit || 15) * 60);
      setTakingQuiz(true);
      setShowResults(false);
      setResults(null);
      setShowGenerator(false);
      setActiveTab('take');
    } catch (error) {
      console.error('Failed to generate quiz:', error);
    } finally {
      setGenerating(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col p-4 gap-4 overflow-hidden">
      <PageHeader
        title="Assessment Center"
        subtitle="AI-powered quiz generation and assessment tools"
        icon={Brain}
        actions={
          <div className="flex gap-2">
            <Button
              onClick={() => setShowGenerator(true)}
              className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              AI Generate Quiz
            </Button>
          </div>
        }
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="bg-iaf-navy/60 border border-iaf-navy-light/30 shrink-0">
          <TabsTrigger value="browse" className="data-[state=active]:bg-iaf-gold/20">
            <BookOpen className="w-4 h-4 mr-2" />
            Browse Quizzes
          </TabsTrigger>
          <TabsTrigger value="take" className="data-[state=active]:bg-iaf-gold/20" disabled={!selectedQuiz}>
            <Play className="w-4 h-4 mr-2" />
            Take Quiz
          </TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-iaf-gold/20">
            <History className="w-4 h-4 mr-2" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="flex-1 overflow-hidden mt-4">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-2 border-iaf-blue border-t-transparent rounded-full animate-spin" />
            </div>
          ) : quizzes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <Brain className="w-12 h-12 text-iaf-sky/30 mb-3" />
              <p className="text-iaf-sky/60">No quizzes available</p>
              <p className="text-sm text-iaf-sky/40">Generate a new quiz using the AI quiz generator</p>
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {quizzes.map((quiz) => (
                  <Card
                    key={quiz.id}
                    className="bg-iaf-navy/60 border-iaf-navy-light/30 hover:border-iaf-gold/50 transition-colors"
                  >
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-sm text-iaf-sky">{quiz.title}</CardTitle>
                          <CardDescription className="text-xs text-iaf-sky/50 line-clamp-2 mt-1">
                            {quiz.description}
                          </CardDescription>
                        </div>
                        <Badge className={quiz.generatedBy === 'ai' ? 'bg-iaf-gold/20 text-iaf-gold' : 'bg-iaf-cyan/20 text-iaf-cyan'}>
                          {quiz.generatedBy === 'ai' ? 'AI' : 'Manual'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-2">
                      <div className="flex items-center gap-2 flex-wrap mb-3">
                        <Badge variant="secondary" className="bg-iaf-navy-light/50 text-iaf-sky/70 text-xs">
                          {aircraftLabels[quiz.aircraft] || quiz.aircraft}
                        </Badge>
                        <Badge variant="secondary" className="bg-iaf-navy-light/50 text-iaf-sky/70 text-xs capitalize">
                          {quiz.system.replace('-', ' ')}
                        </Badge>
                        <Badge variant="secondary" className="bg-iaf-navy-light/50 text-iaf-sky/70 text-xs">
                          {quiz.questionCount} Q
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-xs text-iaf-sky/60">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {quiz.timeLimit} min
                          </span>
                          <span className="flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            Pass: {quiz.passingScore}%
                          </span>
                        </div>
                        {quiz.attempts !== undefined && quiz.attempts > 0 && (
                          <div className="flex items-center justify-between text-xs text-iaf-sky/60">
                            <span>{quiz.attempts} attempt{quiz.attempts !== 1 ? 's' : ''}</span>
                            {quiz.bestScore && (
                              <span className="flex items-center gap-1">
                                <Trophy className="w-3 h-3 text-iaf-gold" />
                                Best: {quiz.bestScore}%
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <Button
                        onClick={() => startQuiz(quiz)}
                        className="w-full bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Quiz
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>

        <TabsContent value="take" className="flex-1 overflow-hidden mt-4">
          {!takingQuiz && !showResults ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Brain className="w-16 h-16 text-iaf-sky/30 mb-4" />
              <p className="text-iaf-sky/60 text-lg mb-2">Select a quiz to begin</p>
              <p className="text-iaf-sky/40 text-sm mb-6">Choose from the available quizzes above or generate a new one</p>
              <Button onClick={() => setActiveTab('browse')} className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark">
                Browse Quizzes
              </Button>
            </div>
          ) : takingQuiz ? (
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 bg-iaf-navy/60 rounded-lg border border-iaf-navy-light/30 mb-4">
                <div className="flex items-center gap-4">
                  <h3 className="text-iaf-sky font-medium">{selectedQuiz?.title}</h3>
                  <Badge variant="secondary" className="bg-iaf-navy-light/50 text-iaf-sky/70">
                    Question {currentQuestion + 1} of {quizQuestions.length}
                  </Badge>
                </div>
                <div className="flex items-center gap-4">
                  <Badge className={timeLeft < 60 ? 'bg-red-500/20 text-red-400' : 'bg-iaf-navy-light/50 text-iaf-sky'}>
                    <Timer className="w-4 h-4 mr-1" />
                    {formatTime(timeLeft)}
                  </Badge>
                  <Button onClick={submitQuiz} variant="outline" className="border-iaf-navy-light text-iaf-sky">
                    Submit Quiz
                  </Button>
                </div>
              </div>

              <Progress 
                value={(currentQuestion + 1) / quizQuestions.length * 100} 
                className="mb-4 h-2 bg-iaf-navy-light/30 [&>div]:bg-iaf-gold"
              />

              <Card className="flex-1 bg-iaf-navy/60 border-iaf-navy-light/30 overflow-hidden">
                <CardContent className="p-6">
                  <ScrollArea className="h-full">
                    {quizQuestions[currentQuestion] && (
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Badge className={difficultyColors[quizQuestions[currentQuestion].difficulty]}>
                            {quizQuestions[currentQuestion].difficulty}
                          </Badge>
                          <Badge variant="secondary" className="bg-iaf-navy-light/50 text-iaf-sky/70">
                            {quizQuestions[currentQuestion].topic}
                          </Badge>
                          <Badge variant="secondary" className="bg-iaf-navy-light/50 text-iaf-sky/70">
                            {quizQuestions[currentQuestion].points} pts
                          </Badge>
                        </div>

                        <h3 className="text-xl text-iaf-sky mb-6">{quizQuestions[currentQuestion].question}</h3>

                        {quizQuestions[currentQuestion].type === 'multiple-choice' && (
                          <div className="space-y-3">
                            {quizQuestions[currentQuestion].options?.map((option, idx) => (
                              <button
                                key={idx}
                                onClick={() => setAnswers({ ...answers, [quizQuestions[currentQuestion].id]: option })}
                                className={`w-full text-left p-4 rounded-lg border transition-colors ${
                                  answers[quizQuestions[currentQuestion].id] === option
                                    ? 'bg-iaf-gold/20 border-iaf-gold text-iaf-sky'
                                    : 'bg-iaf-navy-light/30 border-iaf-navy-light/30 text-iaf-sky/80 hover:border-iaf-gold/50'
                                }`}
                              >
                                <span className="font-medium">{String.fromCharCode(65 + idx)}.</span> {option}
                              </button>
                            ))}
                          </div>
                        )}

                        {quizQuestions[currentQuestion].type === 'true-false' && (
                          <div className="grid grid-cols-2 gap-4">
                            {['True', 'False'].map((option) => (
                              <button
                                key={option}
                                onClick={() => setAnswers({ ...answers, [quizQuestions[currentQuestion].id]: option })}
                                className={`p-4 rounded-lg border transition-colors ${
                                  answers[quizQuestions[currentQuestion].id] === option
                                    ? 'bg-iaf-gold/20 border-iaf-gold text-iaf-sky'
                                    : 'bg-iaf-navy-light/30 border-iaf-navy-light/30 text-iaf-sky/80 hover:border-iaf-gold/50'
                                }`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        )}

                        {quizQuestions[currentQuestion].type === 'fill-blank' && (
                          <Input
                            placeholder="Type your answer..."
                            value={answers[quizQuestions[currentQuestion].id] || ''}
                            onChange={(e) => setAnswers({ ...answers, [quizQuestions[currentQuestion].id]: e.target.value })}
                            className="bg-iaf-navy-light/50 border-iaf-navy-light text-iaf-sky text-lg p-6"
                          />
                        )}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>

              <div className="flex items-center justify-between mt-4">
                <Button
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  disabled={currentQuestion === 0}
                  variant="outline"
                  className="border-iaf-navy-light text-iaf-sky"
                >
                  Previous
                </Button>
                
                <div className="flex gap-1">
                  {quizQuestions.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentQuestion(idx)}
                      className={`w-8 h-8 rounded text-sm transition-colors ${
                        currentQuestion === idx
                          ? 'bg-iaf-gold text-iaf-navy-dark'
                          : answers[quizQuestions[idx].id]
                          ? 'bg-iaf-cyan/30 text-iaf-cyan'
                          : 'bg-iaf-navy-light/30 text-iaf-sky/60'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <Button
                  onClick={() => setCurrentQuestion(Math.min(quizQuestions.length - 1, currentQuestion + 1))}
                  disabled={currentQuestion === quizQuestions.length - 1}
                  className="bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark"
                >
                  Next
                </Button>
              </div>
            </div>
          ) : showResults && results ? (
            <Card className="bg-iaf-navy/60 border-iaf-navy-light/30">
              <CardHeader className="text-center">
                <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${
                  results.passed ? 'bg-green-500/20' : 'bg-red-500/20'
                }`}>
                  {results.passed ? (
                    <Trophy className="w-10 h-10 text-iaf-gold" />
                  ) : (
                    <AlertCircle className="w-10 h-10 text-red-400" />
                  )}
                </div>
                <CardTitle className="text-2xl text-iaf-sky">
                  {results.passed ? 'Congratulations!' : 'Keep Practicing!'}
                </CardTitle>
                <CardDescription className="text-iaf-sky/60">
                  {selectedQuiz?.title}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 rounded-lg bg-iaf-navy-light/30">
                    <p className="text-3xl font-bold text-iaf-gold">{results.percentage}%</p>
                    <p className="text-xs text-iaf-sky/60">Your Score</p>
                  </div>
                  <div className="p-4 rounded-lg bg-iaf-navy-light/30">
                    <p className="text-3xl font-bold text-iaf-sky">{results.passingScore}%</p>
                    <p className="text-xs text-iaf-sky/60">Passing Score</p>
                  </div>
                  <div className="p-4 rounded-lg bg-iaf-navy-light/30">
                    <p className="text-3xl font-bold text-iaf-cyan">{formatTime(results.timeTaken)}</p>
                    <p className="text-xs text-iaf-sky/60">Time Taken</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-iaf-sky">Question Review</h4>
                  {results.results.map((result, idx) => {
                    const question = quizQuestions.find(q => q.id === result.questionId);
                    return (
                      <div
                        key={result.questionId}
                        className={`p-3 rounded-lg border ${
                          result.isCorrect
                            ? 'bg-green-500/10 border-green-500/30'
                            : 'bg-red-500/10 border-red-500/30'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {result.isCorrect ? (
                            <CheckCircle className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1">
                            <p className="text-sm text-iaf-sky">
                              <span className="font-medium">Q{idx + 1}:</span> {question?.question}
                            </p>
                            {!result.isCorrect && (
                              <p className="text-xs text-iaf-sky/60 mt-1">
                                Correct answer: <span className="text-green-400">{result.correctAnswer}</span>
                              </p>
                            )}
                            {result.explanation && (
                              <p className="text-xs text-iaf-sky/50 mt-2 italic">
                                {result.explanation}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => {
                      setShowResults(false);
                      setTakingQuiz(false);
                      setActiveTab('browse');
                    }}
                    variant="outline"
                    className="flex-1 border-iaf-navy-light text-iaf-sky"
                  >
                    Back to Quizzes
                  </Button>
                  <Button
                    onClick={() => selectedQuiz && startQuiz(selectedQuiz)}
                    className="flex-1 bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Retry Quiz
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </TabsContent>

        <TabsContent value="history" className="flex-1 overflow-hidden mt-4">
          {attemptHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <History className="w-12 h-12 text-iaf-sky/30 mb-3" />
              <p className="text-iaf-sky/60">No quiz attempts yet</p>
              <p className="text-sm text-iaf-sky/40">Complete a quiz to see your history here</p>
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div className="space-y-3">
                {attemptHistory.map((attempt) => (
                  <Card key={attempt.id} className="bg-iaf-navy/60 border-iaf-navy-light/30">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm text-iaf-sky font-medium">{attempt.quizTitle}</h4>
                          <p className="text-xs text-iaf-sky/50">
                            Completed: {new Date(attempt.completedAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-2xl font-bold ${
                            attempt.passed ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {attempt.percentage}%
                          </div>
                          <Badge className={attempt.passed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                            {attempt.passed ? 'Passed' : 'Failed'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </TabsContent>
      </Tabs>

      {showGenerator && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-iaf-navy border-iaf-navy-light/30">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-iaf-gold" />
                  <CardTitle className="text-iaf-sky">AI Quiz Generator</CardTitle>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setShowGenerator(false)}
                  className="text-iaf-sky/60 hover:text-iaf-sky"
                >
                  ×
                </Button>
              </div>
              <CardDescription className="text-iaf-sky/50">
                Generate a personalized quiz based on your training needs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-iaf-sky/70 mb-2 block">Topic</label>
                <Input
                  placeholder="e.g., Engine systems, hydraulics, radar..."
                  value={generateParams.topic}
                  onChange={(e) => setGenerateParams({ ...generateParams, topic: e.target.value })}
                  className="bg-iaf-navy-light/50 border-iaf-navy-light text-iaf-sky"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-iaf-sky/70 mb-2 block">Aircraft</label>
                  <select
                    value={generateParams.aircraft}
                    onChange={(e) => setGenerateParams({ ...generateParams, aircraft: e.target.value })}
                    className="w-full h-10 px-3 rounded border bg-iaf-navy-light/50 border-iaf-navy-light text-iaf-sky"
                  >
                    <option value="su-30mki">Su-30MKI</option>
                    <option value="mig-29">MiG-29</option>
                    <option value="tejas">Tejas</option>
                    <option value="general">General</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-iaf-sky/70 mb-2 block">System</label>
                  <select
                    value={generateParams.system}
                    onChange={(e) => setGenerateParams({ ...generateParams, system: e.target.value })}
                    className="w-full h-10 px-3 rounded border bg-iaf-navy-light/50 border-iaf-navy-light text-iaf-sky"
                  >
                    <option value="engine">Engine</option>
                    <option value="hydraulics">Hydraulics</option>
                    <option value="electrical">Electrical</option>
                    <option value="avionics">Avionics</option>
                    <option value="fuel">Fuel</option>
                    <option value="flight-control">Flight Control</option>
                    <option value="weapons">Weapons</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm text-iaf-sky/70 mb-2 block">Number of Questions: {generateParams.questionCount}</label>
                <input
                  type="range"
                  min="3"
                  max="10"
                  value={generateParams.questionCount}
                  onChange={(e) => setGenerateParams({ ...generateParams, questionCount: parseInt(e.target.value) })}
                  className="w-full accent-iaf-gold"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => setShowGenerator(false)}
                  variant="outline"
                  className="flex-1 border-iaf-navy-light text-iaf-sky"
                >
                  Cancel
                </Button>
                <Button
                  onClick={generateQuiz}
                  disabled={generating || !generateParams.topic}
                  className="flex-1 bg-iaf-gold hover:bg-iaf-gold-light text-iaf-navy-dark"
                >
                  {generating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-iaf-navy-dark border-t-transparent rounded-full animate-spin mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Quiz
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
