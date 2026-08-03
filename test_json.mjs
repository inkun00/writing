const apiKey = 'up_Z2iYbYi1dbF93JNYv3pFJmexmxuZi';
const sys = '초4 글쓰기 교사. 문장과 느낌을 살려줄 감각적 표현(의성어/의태어) 5개 추천. 마크다운 없이 순수 JSON 배열([])만 출력.';
const user = `문장:"엄마가 소리친다" 느낌:"화가 난"
규칙: 1.반드시 소리나 모양을 나타내는 짧은 '의성어/의태어(부사)'만 고를 것. 서술어(예:호통치다)나 구절은 절대금지. 2.제외단어:[없음] 3.뜻풀이는 사전적의미만(~뜻해요).
출력형식:[{"word":"단어(의성/의태어)","meaning":"뜻풀이","sensory_type":"시각/청각/촉각/후각/미각"}]`;

fetch('https://api.upstage.ai/v1/chat/completions', {
  method:'POST',
  headers:{'Content-Type':'application/json','Authorization': 'Bearer ' + apiKey},
  body:JSON.stringify({model:'solar-pro3',messages:[{role:'system',content:sys},{role:'user',content:user}]})
}).then(r=>r.json()).then(d=>console.log(d.choices[0].message.content)).catch(console.error);
