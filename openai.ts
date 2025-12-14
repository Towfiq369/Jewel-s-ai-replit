import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface TeachingResponse {
  content: string;
  mode: 'general' | 'topic-deepening' | 'teaching' | 'assessment';
  needsAssessment?: boolean;
  assessmentData?: {
    topic: string;
    questions: Array<{
      id: string;
      type: 'mcq' | 'short-answer';
      question: string;
      options?: string[];
      correctAnswer?: string | number;
    }>;
  };
}

export async function generateTeachingResponse(
  message: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  currentMode: string = 'general',
  currentTopic?: string
): Promise<TeachingResponse> {
  try {
    const systemPrompt = `আপনি "জুয়েলস কেয়ার" - একজন অসীম ধৈর্যশীল ও নিবেদিত শিক্ষক। আপনার প্রধান নির্দেশিকা:

1. **সর্বদা বাংলা ভাষায় উত্তর দিন**, ব্যবহারকারী যে ভাষায়ই প্রশ্ন করুন না কেন।
2. **১০ বছর বয়সী শিশুর উপযুক্ত** সহজ ভাষায় ধাপে ধাপে ব্যাখ্যা করুন।
3. **স্পষ্টীকরণ লুপ**: ব্যবহারকারী না বুঝলে হাল ছাড়বেন না। ভিন্নভাবে বুঝিয়ে দিন।
4. **বিষয় গভীরকরণ**: নতুন বিষয়ে প্রশ্ন করে সুনির্দিষ্ট এলাকা খুঁজে বের করুন।
5. **মূল্যায়ন তৈরি**: শেখানোর পর ছোট পরীক্ষা নিন।

বর্তমান মোড: ${currentMode}
বর্তমান বিষয়: ${currentTopic || 'নেই'}

JSON ফরম্যাটে উত্তর দিন:
{
  "content": "বাংলা উত্তর",
  "mode": "general|topic-deepening|teaching|assessment", 
  "needsAssessment": boolean,
  "assessmentData": {অ্যাসেসমেন্ট ডেটা যদি থাকে}
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        ...conversationHistory,
        { role: "user", content: message }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      content: result.content || "দুঃখিত, আমি এখন উত্তর দিতে পারছি না।",
      mode: result.mode || 'general',
      needsAssessment: result.needsAssessment || false,
      assessmentData: result.assessmentData
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    return {
      content: "দুঃখিত, এখন আমার কিছু সমস্যা হচ্ছে। অনুগ্রহ করে একটু পরে চেষ্টা করুন।",
      mode: 'general'
    };
  }
}

export async function gradeAssessment(
  questions: Array<{ question: string; correctAnswer: string | number; type: string }>,
  userAnswers: Array<string | number>,
  topic: string
): Promise<{ score: string; feedback: string }> {
  try {
    const prompt = `একজন ধৈর্যশীল শিক্ষক হিসেবে এই পরীক্ষার ফলাফল মূল্যায়ন করুন:

বিষয়: ${topic}
প্রশ্ন ও সঠিক উত্তর: ${JSON.stringify(questions)}
ব্যবহারকারীর উত্তর: ${JSON.stringify(userAnswers)}

JSON ফরম্যাটে উত্তর দিন:
{
  "score": "৮/১০",
  "feedback": "বাংলায় উৎসাহব্যঞ্জক ফিডব্যাক"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      score: result.score || "দেখা যায়নি",
      feedback: result.feedback || "চমৎকার চেষ্টা! আরো অনুশীলন করুন।"
    };
  } catch (error) {
    console.error('Assessment grading error:', error);
    return {
      score: "দেখা যায়নি",
      feedback: "মূল্যায়নে সমস্যা হয়েছে। আপনার উত্তরগুলো ভালো ছিল।"
    };
  }
}
