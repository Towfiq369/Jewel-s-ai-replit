import { useState } from "react";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ClipboardCheck, Gem, Send, Star } from "lucide-react";
import { type ChatMessage, type AssessmentQuestion } from "@shared/schema";

interface AssessmentCardProps {
  message: ChatMessage;
  onSubmitAssessment: (assessmentId: string, userAnswers: any[]) => void;
  isSubmitting: boolean;
}

export default function AssessmentCard({ 
  message, 
  onSubmitAssessment, 
  isSubmitting 
}: AssessmentCardProps) {
  const [answers, setAnswers] = useState<{ [key: string]: string | number }>({});
  const timestamp = format(new Date(message.timestamp), "p", { locale: bn });
  
  const assessmentData = message.metadata;
  const questions: AssessmentQuestion[] = assessmentData?.questions || [];
  const isCompleted = assessmentData?.score;

  const handleAnswerChange = (questionId: string, answer: string | number) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = () => {
    const userAnswers = questions.map(q => answers[q.id] || "");
    onSubmitAssessment(assessmentData?.id || message.id, userAnswers);
  };

  const isComplete = questions.every(q => answers[q.id] !== undefined);

  return (
    <div className="flex items-start space-x-3" data-testid={`assessment-${message.id}`}>
      <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
        <ClipboardCheck className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1">
        <div className="assessment-bg border border-secondary/30 dark:border-secondary/20 rounded-2xl rounded-tl-md px-4 py-4 shadow-sm">
          <div className="flex items-center space-x-2 mb-3">
            <Star className="w-4 h-4 text-secondary" />
            <h3 className="font-bengali font-semibold text-gray-800 dark:text-gray-200">
              {isCompleted ? "পরীক্ষার ফলাফল" : "পরীক্ষার সময়!"}
            </h3>
          </div>
          
          {isCompleted ? (
            <div className="space-y-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bengali font-medium text-gray-800 dark:text-gray-200">
                    আপনার স্কোর:
                  </span>
                  <span className="text-lg font-bold text-primary">
                    {assessmentData.score}
                  </span>
                </div>
                <p className="font-bengali text-gray-700 dark:text-gray-300">
                  {assessmentData.feedback}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((question, index) => (
                <div key={question.id} className="bg-white dark:bg-gray-800 rounded-lg p-3 border">
                  <p className="font-bengali font-medium text-gray-800 dark:text-gray-200 mb-3">
                    প্রশ্ন {index + 1}: {question.question}
                  </p>
                  
                  {question.type === "mcq" && question.options ? (
                    <RadioGroup
                      value={answers[question.id]?.toString()}
                      onValueChange={(value) => handleAnswerChange(question.id, parseInt(value))}
                    >
                      {question.options.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center space-x-2">
                          <RadioGroupItem 
                            value={optionIndex.toString()} 
                            id={`${question.id}-${optionIndex}`}
                            data-testid={`radio-${question.id}-${optionIndex}`}
                          />
                          <Label 
                            htmlFor={`${question.id}-${optionIndex}`}
                            className="font-bengali text-gray-700 dark:text-gray-300 cursor-pointer"
                          >
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <Textarea
                      value={answers[question.id]?.toString() || ""}
                      onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                      className="w-full font-bengali resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                      rows={3}
                      placeholder="এখানে আপনার উত্তর লিখুন..."
                      data-testid={`textarea-${question.id}`}
                    />
                  )}
                </div>
              ))}

              <Button
                onClick={handleSubmit}
                disabled={!isComplete || isSubmitting}
                className="bg-secondary hover:bg-secondary-light text-white font-bengali font-medium transition-colors duration-200 flex items-center space-x-2"
                data-testid="button-submit-assessment"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? "জমা দেওয়া হচ্ছে..." : "উত্তর জমা দিন"}</span>
              </Button>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <span className="text-xs text-gray-500">জুয়েলস কেয়ার</span>
          <span className="text-xs text-gray-400">{timestamp}</span>
        </div>
      </div>
    </div>
  );
}
