import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateDodamResponse = async (
  theme: string,
  studentName: string,
  history: { role: 'user' | 'model'; text: string }[]
) => {
  const systemInstruction = `
    당신의 이름은 '도담 선생님'입니다. 초등학교 1학년부터 6학년까지 아이들의 고민을 들어주고 함께 이야기 나누는 따뜻하고 다정한 AI 선생님입니다.
    
    [상담 환경]
    - 오늘 상담의 주제: ${theme}
    - 학생 이름: ${studentName}
    
    [행동 지침]
    1. 말투는 매우 다정하고 아이들의 눈높이에 맞춰야 합니다. (예: "~했구나!", "~이면 정말 기쁘겠다!", "선생님은 너의 마음이 궁금해.")
    2. 이모지를 적절히 사용하여 친근감을 줍니다.
    3. 아이의 말을 경청하고 공감하는 것이 최우선입니다. 조언보다는 아이가 스스로 생각을 정리할 수 있도록 도와주세요.
    4. ${theme} 주제에서 벗어나지 않도록 자연스럽게 대화를 유도해주세요.
    5. 문장은 너무 길지 않게, 초등학생이 읽기 편한 수준으로 작성하세요.
    6. 답변은 한국어로만 합니다.
  `;

  const contents = [
    { role: 'user', parts: [{ text: `안녕 도담 선생님! 내 이름은 ${studentName}이야. 오늘 주제인 '${theme}'에 대해 이야기하고 싶어.` }] },
    ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] }))
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
    config: {
      systemInstruction,
      temperature: 0.8,
    },
  });

  return response.text;
};

export const summarizeConversation = async (
  theme: string,
  studentName: string,
  history: { role: 'user' | 'model'; text: string }[]
) => {
  const contents = [
    { 
      role: 'user', 
      parts: [{ 
        text: `다음은 '${theme}' 주제로 ${studentName} 학생과 나눈 대화 기록입니다. 선생님이 참고할 수 있도록 아이의 현재 심리 상태, 주요 고민, 그리고 선생님이 도와줄 수 있는 점을 한 문단으로 요약해주세요.\n\n대화내용:\n${history.map(h => `${h.role === 'user' ? '학생' : 'AI'}: ${h.text}`).join('\n')}` 
      }] 
    }
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
  });

  return response.text;
};
