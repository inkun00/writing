import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Copy, 
  RotateCw, 
  Plus, 
  Check, 
  BookOpen, 
  Trash2, 
  RefreshCw, 
  Heart,
  Bookmark,
  X,
  Palette,
  Smile,
  Star,
  ExternalLink
} from 'lucide-react';

const BACKUP_SENSORY_WORDS = [
  { word: "몽글몽글", meaning: "덩이진 것이 겉보기나 느낌에 아주 부드럽고 둥글게 뭉쳐 있는 모양을 뜻해요.", sensory_type: "시각" },
  { word: "뽀드득", meaning: "단단히 다져진 눈이나 깨끗한 유리를 문지를 때 부딪쳐 나는 맑은 소리를 뜻해요.", sensory_type: "청각" },
  { word: "보슬보슬", meaning: "눈이나 비가 성기고 가늘게 조용히 내리는 모양을 뜻해요.", sensory_type: "시각" },
  { word: "포근하다", meaning: "겨울 이불이나 품에 안겼을 때처럼 따뜻하고 부드러운 느낌이 있는 상태를 뜻해요.", sensory_type: "촉각" },
  { word: "새콤달콤하다", meaning: "약간 시면서도 달콤하여 맛깔스러운 맛이 있는 상태를 뜻해요.", sensory_type: "미각" },
  { word: "싱그럽다", meaning: "풀잎이나 과일처럼 싱싱하고 맑은 기운이나 향기가 가득한 상태를 뜻해요.", sensory_type: "후각" }
];

const SENSORY_METADATA = {
  "전체": { badge: "bg-amber-100 text-amber-800" },
  "시각": { badge: "bg-blue-100 text-blue-800" },
  "청각": { badge: "bg-purple-100 text-purple-800" },
  "촉각": { badge: "bg-rose-100 text-rose-800" },
  "후각": { badge: "bg-emerald-100 text-emerald-800" },
  "미각": { badge: "bg-amber-100 text-amber-800" },
  "공감각": { badge: "bg-indigo-100 text-indigo-800" }
};

const MOOD_PRESETS = [
  { emoji: "☀️", label: "신나고 밝은" },
  { emoji: "☁️", label: "차분하고 조용한" },
  { emoji: "✨", label: "마법 같은" },
  { emoji: "🦕", label: "긴장감 넘치는" },
  { emoji: "🧸", label: "따뜻하고 편안한" }
];

export default function App() {
  const [cumulativeText, setCumulativeText] = useState(() => localStorage.getItem('child_sensory_story_v3') || '');
  
  const [classroomCode, setClassroomCode] = useState('');
  const [currentInput, setCurrentInput] = useState('');
  const [moodInput, setMoodInput] = useState('신나고 밝은');
  
  const [recommendedExpressions, setRecommendedExpressions] = useState([]);
  const [selectedExpression, setSelectedExpression] = useState(null);
  const [generatedSentence, setGeneratedSentence] = useState('');
  const [editingGenerated, setEditingGenerated] = useState('');
  
  const [recommendedWordsHistory, setRecommendedWordsHistory] = useState([]);
  const [activeFilter, setActiveFilter] = useState('전체');
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  
  const textareaRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('child_sensory_story_v3', cumulativeText);
  }, [cumulativeText]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // 수업 접속 코드는 이 탭의 메모리에만 두며, Upstage 키는 서버에서만 읽습니다.
  const callSensory = async (data) => {
    if (!classroomCode.trim()) return null;
    const response = await fetch('/api/sensory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Classroom-Code': classroomCode.trim() },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(String(response.status));
    const result = await response.json();
    if (typeof result.content !== 'string') throw new Error('invalid_response');
    return result.content;
  };

  const handleRecommendExpressions = async () => {
    const sentence = currentInput.trim();
    const mood = moodInput.trim();

    if (!sentence) {
      showToast("먼저 아래 상자에 문장을 적어주세요!", "error");
      return;
    }

    setIsProcessing(true);
    setSelectedExpression(null);
    setGeneratedSentence('');

    try {
      const responseText = await callSensory({
        action: 'recommend', sentence, mood,
        excluded: recommendedWordsHistory.filter(word => typeof word === 'string' && word.length <= 24),
      });
      if (!responseText) throw new Error('manual');
      const withoutThink = responseText.replace(/<think>[\s\S]*?<\/think>/gi, '');
      
      // AI가 대괄호([])를 빼먹고 객체({})만 나열하더라도 완벽히 찾아내는 강건한 추출 로직
      const objectMatches = withoutThink.match(/\{[^{}]+\}/g);
      
      if (!objectMatches || objectMatches.length === 0) {
        throw new Error("JSON 추출 실패");
      }

      // 찾아낸 텍스트 객체들을 실제 JSON 객체로 파싱하고 유효한 것만 필터링
      const parsedList = objectMatches.map(str => {
        try { return JSON.parse(str); } catch(e) { return null; }
      }).filter(item => item !== null && item.word);
      
      if (Array.isArray(parsedList) && parsedList.length > 0) {
        setRecommendedExpressions(parsedList);
        const newlyRecommended = parsedList.map(item => item.word);
        setRecommendedWordsHistory(prev => [...prev, ...newlyRecommended].slice(-60));
        showToast("Solar AI 요정이 문맥에 딱 맞는 단어를 찾아왔어요! ⭐");
      } else {
        throw new Error("포맷 에러");
      }
    } catch (err) {
      
      // 에러 발생 시 최후의 폴백
      let filteredBackup = BACKUP_SENSORY_WORDS.filter(item => !recommendedWordsHistory.includes(item.word));
      if (filteredBackup.length < 5) filteredBackup = BACKUP_SENSORY_WORDS;
      
      const fallbackList = [...filteredBackup].sort(() => 0.5 - Math.random()).slice(0, 5);
      setRecommendedExpressions(fallbackList);
      showToast(err.message === '401' ? "수업 코드를 확인해 주세요. 지금은 기본 단어를 보여 드려요."
        : "기본 단어 카드를 골라 직접 문장을 고쳐 보세요.", "info");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectExpressionAndGenerate = async (wordObj) => {
    setSelectedExpression(wordObj);
    setIsProcessing(true);
    setGeneratedSentence('');

    try {
      const finalSentence = await callSensory({
        action: 'rewrite', sentence: currentInput.trim(), word: wordObj.word,
      });
      if (!finalSentence) throw new Error('manual');
      // 추론 모델(solar-open2)의 <think> 태그 제거
      const withoutThink = finalSentence.replace(/<think>[\s\S]*?<\/think>/gi, '');
      
      let sanitized = withoutThink.replace(/```/g, '').replace(/^"|"$/g, '').trim();
      sanitized = sanitized.replace(/^(완성된 문장: |완성: |문장: |정답: )/i, '');
      
      setGeneratedSentence(sanitized);
      setEditingGenerated(sanitized);
      showToast(`'${wordObj.word}' 단어를 가장 자연스러운 곳에 넣었어요!`);
    } catch (err) {
      const original = currentInput.trim();
      setGeneratedSentence(original);
      setEditingGenerated(original);
      showToast(err.message === '401' ? "수업 코드를 확인해 주세요. 지금은 원문을 직접 고칠 수 있어요."
        : "원문을 그대로 두었어요. 고른 낱말을 직접 넣어 보세요!", "info");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCommitSentence = () => {
    const finalSentence = editingGenerated.trim();
    if (!finalSentence) {
      showToast("넣을 문장이 비어 있어요.", "error");
      return;
    }

    setCumulativeText(prev => {
      const separator = prev.length > 0 ? ' ' : '';
      return prev + separator + finalSentence;
    });

    setCurrentInput('');
    setRecommendedExpressions([]);
    setSelectedExpression(null);
    setGeneratedSentence('');
    setEditingGenerated('');
    showToast("새로운 이야기 조각이 완성되고 있는 글에 쏙 추가되었습니다! ✍️");

    if (textareaRef.current) {
      setTimeout(() => {
        textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
      }, 100);
    }
  };

  const handleCopyToClipboard = () => {
    if (!cumulativeText.trim()) {
      showToast("복사할 소설이 아직 없어요. 글을 먼저 완성해 보세요!", "error");
      return;
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = cumulativeText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast("완성한 멋진 글이 전부 복사되었어요! 📋");
    } catch (err) {
      showToast("복사하는 중에 작은 말썽이 일어났어요.", "error");
    }
  };

  const handleShareStory = () => {
    if (!cumulativeText.trim()) {
      showToast("자랑할 소설이 아직 없어요.", "error");
      return;
    }
    window.open("https://samboard.vivasam.com/studentEntry/?brdId=brd-0R0RYN26NMTZ0", "_blank", "noopener,noreferrer");
  };

  const handleClearAll = () => {
    setCumulativeText('');
    setRecommendedWordsHistory([]);
    localStorage.removeItem('child_sensory_story_v3');
    setShowClearConfirm(false);
    showToast("원고판을 하얗게 비웠어요. 새로운 이야기를 시작해 볼까요?", "info");
  };

  const filteredExpressions = recommendedExpressions.filter(item => {
    if (activeFilter === '전체') return true;
    return item.sensory_type === activeFilter;
  });

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-stone-800 font-sans flex flex-col antialiased relative">
      
      {toast.show && (
        <div className={`fixed top-5 left-1/2 transform -translate-x-1/2 z-50 px-5 py-3 rounded-2xl shadow-xl border text-xs font-bold tracking-tight transition-all duration-300 flex items-center gap-2 animate-bounce ${
          toast.type === 'success' ? 'bg-indigo-600 text-white border-indigo-500 shadow-indigo-900/15' : 
          toast.type === 'error' ? 'bg-rose-600 text-white border-rose-500 shadow-rose-900/15' : 
          'bg-stone-900 text-stone-50 border-stone-850'
        }`}>
          <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
          <span>{toast.message}</span>
        </div>
      )}

      <header className="border-b border-indigo-100 bg-white/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 text-white p-2.5 rounded-2xl shadow-md">
              <Smile className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-stone-900 flex items-center gap-1.5">
                감각적 표현 추천 도구
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleCopyToClipboard}
              className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              <Copy className="w-4 h-4" />
              <span className="hidden sm:inline">글 복사하기</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col gap-5">
        
        <section className="bg-white border-2 border-indigo-50 rounded-2xl p-5 shadow-sm relative flex flex-col min-h-[250px] md:min-h-[290px] transition-all focus-within:border-indigo-100">
          <div className="flex items-center justify-between mb-3 border-b border-stone-100 pb-2.5">
            <span className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              완성되고 있는 글
            </span>
            {cumulativeText.length > 0 && (
              <button 
                onClick={() => setShowClearConfirm(true)}
                className="text-stone-400 hover:text-rose-600 transition-all text-xs flex items-center gap-1 font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>다시 쓰기</span>
              </button>
            )}
          </div>
          
          <div className="relative flex-1 flex flex-col">
            <textarea
              ref={textareaRef}
              value={cumulativeText}
              onChange={(e) => setCumulativeText(e.target.value)}
              placeholder="아직 비어 있어요! 아래에서 첫 문장과 느낌을 적고 단어를 골라 한 줄씩 이야기를 수놓아 보세요..."
              className="w-full flex-1 min-h-[160px] md:min-h-[200px] outline-none border-0 p-0 text-stone-800 font-serif leading-loose text-base resize-none bg-transparent placeholder-stone-300"
            />
          </div>
        </section>

        <section className="bg-gradient-to-r from-indigo-900 to-purple-950 text-stone-100 rounded-2xl p-5 shadow-lg flex flex-col gap-4">
          <details className="text-xs text-indigo-100">
            <summary className="cursor-pointer">수업 코드로 AI 추천 사용하기 (선택)</summary>
            <label className="mt-2 flex items-center gap-2">
              수업 코드
              <input type="password" autoComplete="off" spellCheck={false} maxLength={128}
                value={classroomCode} onChange={(e) => setClassroomCode(e.target.value)}
                className="rounded border border-indigo-300 px-2 py-1" />
            </label>
            <p className="mt-2">코드를 넣고 AI 추천이나 문장 수정을 누르면 입력한 문장을 Upstage에 보냅니다. 이름이나 개인정보는 넣지 마세요.</p>
          </details>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-800 pb-2">
            <span className="text-[10px] text-indigo-200 font-semibold">표현 느낌 예시:</span>
            <div className="flex flex-wrap gap-1.5">
              {MOOD_PRESETS.map((p, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setMoodInput(p.label)}
                  className={`text-[10px] px-2.5 py-1 rounded-xl border transition-all flex items-center gap-1.5 ${
                    moodInput === p.label 
                    ? 'bg-amber-300 text-stone-950 border-amber-300 font-extrabold shadow-md transform -translate-y-0.5' 
                    : 'bg-indigo-950/50 text-indigo-200 border-indigo-800 hover:bg-indigo-800'
                  }`}
                >
                  <span>{p.emoji}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-8 flex flex-col gap-1.5">
              <label className="text-[11px] text-indigo-200 font-bold flex items-center gap-1">
                <span className="bg-indigo-700 text-indigo-100 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold">1</span>
                내가 표현하고 싶은 문장
              </label>
              <div className="bg-indigo-950/70 rounded-xl p-1 border-2 border-indigo-800 focus-within:border-amber-300 transition-all">
                <input 
                  type="text"
                  maxLength={500}
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder="예: 비가 내린다 / 고양이가 잠을 잔다"
                  className="w-full bg-transparent text-sm text-stone-100 py-2.5 px-3 focus:outline-none placeholder-indigo-600/80 font-semibold"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRecommendExpressions();
                  }}
                />
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col gap-1.5">
              <label className="text-[11px] text-indigo-200 font-bold flex items-center gap-1">
                <span className="bg-indigo-700 text-indigo-100 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold">2</span>
                느낌
              </label>
              <div className="bg-indigo-950/70 rounded-xl p-1 border-2 border-indigo-800 focus-within:border-amber-300 transition-all">
                <input 
                  type="text"
                  maxLength={40}
                  value={moodInput}
                  onChange={(e) => setMoodInput(e.target.value)}
                  placeholder="예: 마법 같은"
                  className="w-full bg-transparent text-sm text-stone-100 py-2.5 px-3 focus:outline-none placeholder-indigo-600/80 font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-1">
            <button 
              onClick={handleRecommendExpressions}
              disabled={isProcessing || !currentInput.trim()}
              className="w-full md:w-auto bg-amber-300 hover:bg-amber-200 text-stone-950 font-extrabold px-6 py-3.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-md disabled:bg-indigo-900 disabled:text-indigo-400 disabled:cursor-not-allowed active:scale-95"
            >
              {isProcessing ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>AI가 예쁜 단어를 고르고 있어요... ⏳</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-700 fill-amber-700" />
                  <span>감각적 표현 추천 받기 🚀</span>
                </>
              )}
            </button>
          </div>
        </section>

        {recommendedExpressions.length > 0 && (
          <section className="bg-white border-2 border-indigo-50 rounded-2xl p-5 shadow-sm flex flex-col gap-4 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                  인공지능이 찾아낸 맞춤형 낱말 사전 카드
                </h3>
              </div>
              
              <button 
                onClick={handleRecommendExpressions}
                disabled={isProcessing}
                className="self-end sm:self-center flex items-center gap-1.5 text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 font-bold px-3.5 py-2 rounded-xl border-2 border-indigo-100 transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                <span>다시 고르기</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["전체", "시각", "청각", "촉각", "후각", "미각"].map(category => {
                const isSelected = activeFilter === category;
                return (
                  <button
                    key={category}
                    onClick={() => setActiveFilter(category)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      isSelected 
                        ? 'bg-indigo-600 text-white shadow-sm' 
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {category === "전체" ? "🌈 전체" : category}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5">
              {filteredExpressions.map((item, index) => {
                const isSelected = selectedExpression?.word === item.word;
                const metadata = SENSORY_METADATA[item.sensory_type] || SENSORY_METADATA["전체"];
                
                return (
                  <button
                    key={index}
                    onClick={() => handleSelectExpressionAndGenerate(item)}
                    className={`flex flex-col text-left p-4 rounded-xl border-2 transition-all relative ${
                      isSelected 
                        ? 'border-indigo-500 bg-indigo-50/50 shadow-md ring-2 ring-indigo-500/10 scale-98' 
                        : 'border-stone-150 hover:border-indigo-200 hover:bg-indigo-50/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full mb-2">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${metadata.badge}`}>
                        {item.sensory_type || "시각"}
                      </span>
                      {isSelected && (
                        <span className="bg-indigo-600 rounded-full p-0.5 text-white">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-extrabold text-indigo-900 tracking-tight mb-1 flex items-center gap-1">
                      {item.word}
                    </span>
                    <span className="text-[10px] text-stone-500 leading-relaxed font-semibold">
                      {item.meaning}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {selectedExpression && (
          <section className="bg-gradient-to-tr from-indigo-50/20 via-white to-purple-50/10 border-2 border-indigo-100 rounded-2xl p-5 shadow-sm flex flex-col gap-4 animate-slideUp">
            <div className="flex items-center gap-2 text-stone-900 font-bold text-xs uppercase tracking-wider">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
              <span>단어 쏙 융합 결과: <strong className="text-indigo-900 font-extrabold">"{selectedExpression.word}"</strong></span>
            </div>

            {isProcessing ? (
              <div className="py-6 flex flex-col items-center justify-center gap-2">
                <RotateCw className="w-6 h-6 animate-spin text-indigo-600" />
                <p className="text-xs text-stone-500 font-semibold">AI 문장 요정이 문맥을 분석하며 낱말을 자연스럽게 엮어주고 있어요...</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="bg-white border-2 border-indigo-50 rounded-xl p-3 focus-within:border-indigo-400">
                  <textarea
                    value={editingGenerated}
                    onChange={(e) => setEditingGenerated(e.target.value)}
                    rows={2}
                    className="w-full text-sm font-serif leading-relaxed text-stone-800 outline-none border-0 p-0 focus:ring-0 resize-none bg-transparent"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mt-1">
                  <div className="text-[10px] text-stone-500">
                    문장이 마음에 들면 완료 버튼을 눌러 보관하세요!
                  </div>
                  <button 
                    onClick={handleCommitSentence}
                    className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-3 rounded-xl text-xs shadow-md transition-all active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>작성 완료 ✔️</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="bg-stone-100 border-t border-stone-200 py-6 mt-12 text-xs text-stone-500 text-center">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="font-semibold text-stone-500">© 2026 초등학교 4학년 감각적 표현 추천 도구</span>
        </div>
      </footer>

      {showClearConfirm && (
        <div className="fixed inset-0 bg-stone-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-stone-200 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="bg-rose-50 text-rose-800 p-2.5 rounded-xl">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-stone-900">글을 처음부터 다시 쓸까요?</h3>
            </div>
            <div className="flex justify-end gap-2.5 mt-2">
              <button onClick={() => setShowClearConfirm(false)} className="px-4 py-2 hover:bg-stone-50 text-stone-600 font-bold rounded-xl text-xs transition-all border border-stone-200">
                취소
              </button>
              <button onClick={handleClearAll} className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-md">
                다시 쓰기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
