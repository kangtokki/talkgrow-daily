// 수정 요청 06 3.4: 서버 설정. 여기 값은 앱에 그대로 보여도 되는 공개 값이다 (anon key는 공개 키).
// Anthropic API 키는 절대 여기에 넣지 않는다 (Supabase secrets에만).
// aiEnabled:false로 바꾸고 push하면 AI 교정 버튼이 모두 숨는다 (비상 스위치). 주소나 키가 비어 있어도 숨는다.
window.TG_CONFIG = {
  supabaseUrl: '',        // 예: https://abcdefghijklmnop.supabase.co
  supabaseAnonKey: '',    // Supabase → Project Settings → API Keys의 anon public (또는 publishable) 키
  aiEnabled: true,
  ttsEnabled: true,       // 서버 읽어주기(tts-proxy). false면 미리 만든 MP3·기기 목소리만 쓴다
  freePerDay: 1           // 서버 FREE_PER_DAY와 같은 값 (남은 횟수 표시용)
};
