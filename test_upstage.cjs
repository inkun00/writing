const fetch = require('node-fetch') || globalThis.fetch;

const apiKey = 'up_Z2iYbYi1dbF93JNYv3pFJmexmxuZi';
const systemPrompt = `당신은 초등학교 4학년 어린이들을 가르치는 다정하고 똑똑한 글쓰기 지도 선생님입니다. 아이들이 적은 문장의 내용과 상황을 분석하여, 가장 잘 어울리는 쉽고 예쁜 감각적 표현(의성어, 의태어 등) 5가지를 추천해 주어야 합니다.\n\n[절대 규칙] 반드시 부가 설명 없이 순수한 JSON 배열([]) 형식으로만 출력하세요. 마크다운(\`\`\`json 등)도 포함하지 마세요.`;
const userPrompt = `어린이가 쓴 문장: 비가 내린다\n장면의 느낌: 무서운\n\n[중요 추천 규칙]\n1. 위 문장의 문맥을 진짜 사람처럼 완벽히 이해하고, 이 문장에 수식어로 들어갔을 때 가장 자연스러운 단어를 고르세요.\n2. 뜻풀이는 예시나 감정 묘사 없이 사전적 의미만 ~뜻해요 형식으로 작성하세요.\n\n반드시 아래 JSON 형태의 배열 데이터만 출력하세요.\n[\n  { "word": "단어", "meaning": "뜻풀이", "sensory_type": "시각/청각/촉각/후각/미각 중 택1" }\n]`;

fetch('https://api.upstage.ai/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  },
  body: JSON.stringify({
    model: 'solar-open2',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: 0.7,
    stream: false
  })
})
.then(res => res.json())
.then(data => console.log(JSON.stringify(data.choices[0].message, null, 2)))
.catch(console.error);
