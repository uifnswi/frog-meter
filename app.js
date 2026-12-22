{
/* ── 팀 저장소(Supabase) 설정 ─────────────────────────────
   비워 두면 이 브라우저에만 저장돼요.
   Supabase 프로젝트 → Project Settings → API(또는 API Keys)에서 복사해 넣으세요. */
const SB_URL="https://djklsndvoneeozbejgfv.supabase.co";
const SB_KEY="sb_publishable_BCZ16N5GWsWgWaDoYBqzfA_8CUPupk2";   // anon key 또는 publishable key
/* ── 결과 탭 필터로 쓸 설문 질문 ──────────────────────────
   key    : 저장용 이름 (영문, 바꾸면 예전에 저장된 그룹 점수와 이어지지 않아요)
   name   : 필터 이름 {ko, ja}
   q      : 질문 제목을 찾는 정규식 (한국어·일본어 시트 모두)
   values : 같은 선택지로 묶을 답. 위에서부터 차례로 검사해서 먼저 맞는 것으로 정해요.
            v = 저장용 값, ko/ja = 화면에 보일 이름, m = 답을 찾는 정규식
            ("とても好き"처럼 긴 답을 "好き"보다 먼저 두세요)
   order  : (선택) 필터 목록에 보여 줄 순서. 없으면 values 순서대로 보여요.
   규칙에 맞지 않는 답은 원래 글자 그대로 하나의 선택지가 돼요. */
const SURVEY_DIMS=[
  {key:"gender",name:{ko:"성별",ja:"性別"},q:/性別|성별|gender/i,values:[
    {v:"F",ko:"여성",ja:"女性",m:/女|여성|여자|female|woman/i},
    {v:"M",ko:"남성",ja:"男性",m:/男|남성|남자|\bmale\b|\bman\b/i},
    {v:"X",ko:"응답하지 않음",ja:"回答しない",m:/回答しない|答えない|無回答|응답\s*안|응답하지|답하지|밝히지|무응답|비공개|prefer not/i},
    {v:"O",ko:"기타",ja:"その他",m:/その他|기타|other/i}]},
  {key:"age",name:{ko:"나이대",ja:"年齢層"},q:/年齢|年代|나이|연령|\bage\b/i,values:[
    {v:"u10",ko:"10세 미만",ja:"10歳未満",m:/未満|以下|미만|이하|under/i},
    {v:"10",ko:"10대",ja:"10代",m:/10/},
    {v:"20",ko:"20대",ja:"20代",m:/20/},
    {v:"30",ko:"30대",ja:"30代",m:/30/},
    {v:"40",ko:"40대",ja:"40代",m:/40/},
    {v:"50",ko:"50대",ja:"50代",m:/50/},
    {v:"60",ko:"60대 이상",ja:"60代以上",m:/[6-9]0|以上|이상/}]},
  {key:"like",name:{ko:"개구리 호감도",ja:"カエルの好き嫌い"},q:/^(?!.*(身内|家族|가족|식구|부모)).*(カエル.*好き|개구리.*좋아)/,
   order:["love","like","neutral","dislike","hate"],values:[
    {v:"love",ko:"매우 좋아한다",ja:"とても好き",m:/とても好き|大好き|매우\s*좋|아주\s*좋|정말\s*좋|너무\s*좋/},
    {v:"hate",ko:"매우 싫어한다",ja:"とても苦手",m:/とても苦手|とても嫌い|大嫌い|매우\s*싫|아주\s*싫|정말\s*싫|너무\s*싫/},
    {v:"dislike",ko:"싫어한다",ja:"苦手",m:/苦手|嫌い|싫|좋아하지\s*않|안\s*좋아/},
    {v:"neutral",ko:"보통이다",ja:"どちらでもない",m:/どちらでもない|どちらとも|보통|어느\s*쪽도|그저\s*그|중립/},
    {v:"like",ko:"좋아한다",ja:"好き",m:/好き|좋아/}]},
  {key:"keep",name:{ko:"사육 경험",ja:"飼育経験"},q:/飼育|飼った|사육|키워|키운|키우|길러|기른/,
   order:["now","past","never"],values:[
    {v:"never",ko:"키운 적이 없다",ja:"飼育したことはない",m:/ない|없|않/},
    {v:"now",ko:"현재 키우고 있다",ja:"現在飼育している",m:/現在|今|현재|지금/},
    {v:"past",ko:"예전에 키운 적이 있다",ja:"過去に飼育していた",m:/過去|以前|昔|과거|예전|전에/}]},
  {key:"family",name:{ko:"가족의 평가",ja:"身内の評価"},q:/身内|家族|가족|식구|부모|친척/,
   order:["like","dislike","neutral","unknown"],values:[
    {v:"unknown",ko:"모르겠다",ja:"わからない",m:/わから|分から|모르|잘\s*모/},
    {v:"neutral",ko:"어느 쪽도 아니다",ja:"どちらでもない",m:/どちらでもない|どちらとも|어느\s*쪽도|보통|중립|그저\s*그/},
    {v:"dislike",ko:"개구리를 싫어한다",ja:"カエルが苦手",m:/苦手|嫌い|싫|무서|좋아하지\s*않/},
    {v:"like",ko:"개구리를 좋아한다",ja:"カエルが好き",m:/好き|좋아/}]},
  // 국적 질문이 있으면 이렇게 추가하면 돼요:
  // {key:"country",name:{ko:"국적",ja:"国籍"},q:/국적|国籍/,values:[{v:"KR",ko:"한국",ja:"韓国",m:/한국|韓国|korea/i},{v:"JP",ko:"일본",ja:"日本",m:/일본|日本|japan/i}]},
];
/* ───────────────────────────────────────────────────── */
const T={ko:{fEmpty:"설문 응답을 불러오면 필터를 쓸 수 있어요.",rankT:"귀여움 순위",rank:"순위",frog:"개구리",fSheet:"시트",all:"전체",fReset:"필터 해제",fNote:"선택한 그룹의 응답만으로 계산했어요",sheetT:"응답 시트 연결",sheetHint:"Google 스프레드시트에서 파일 → 공유 → 웹에 게시 → 응답 시트 · CSV로 게시한 주소를 넣으세요. 시트가 여러 개면 한 줄에 주소 하나씩 넣으세요. 응답을 전부 합쳐서 계산하고, 결과 탭을 열 때마다 자동 갱신돼요.",sheetN:"{i}번째 시트",sheetGo:"지금 불러오기",remap:"질문 연결 다시 하기",manual:"직접 붙여넣기 / CSV 파일로 가져오기",sheetLoading:"불러오는 중…",sheetOk:"시트 {s}개 합산 · 개구리 {n}마리 점수 갱신 · {t}",sheetMap:"아래에서 질문과 개구리를 한 번만 연결해 주세요",sheetErr:"시트를 못 불러왔어요. 웹에 게시한 CSV 주소인지 확인해 주세요",sheetNotCsv:"CSV가 아니에요",login:"팀 로그인",logout:"로그아웃",loginT:"팀 로그인",loginHint:"점을 찍고 설문을 가져오는 건 팀원만 할 수 있어요. 결과는 로그인 없이 누구나 볼 수 있어요.",email:"이메일",pw:"비밀번호",loginGo:"로그인",close:"닫기",loginFail:"이메일이나 비밀번호가 맞지 않아요",sync_view:"결과 보기 전용",tabM:"점 찍기",tabR:"결과 보기",tabE:"내보내기 · 백업",hintM:"사진을 추가하고, 오른쪽 순서대로 얼굴에 점을 찍어요.",toR:"결과 보기로 →",sync_local:"이 브라우저에만 저장 중",sync_ok:"팀 저장소와 동기화됨",sync_saving:"저장 중…",sync_upload:"사진 올리는 중…",sync_err:"저장 실패",del:"이 개구리 삭제",delSure:"{id} 개구리를 삭제할까요?",delCancel:"취소",delConfirm:"삭제",skipBtn:"안 보이는 점 건너뛰기 (X)",skipped:"안 보임",corrNeedPairs:"지표별로 측정값과 점수가 모두 있는 개구리가 3마리 이상 필요해요.",corrNoVariance:"비교할 수 있는 모든 지표에서 측정값이나 귀여움 점수가 일정해 상관계수를 계산할 수 없어요.",fewC:"데이터 적음",proj:"한일 국제교류 프로젝트 · 개구리는 왜 귀여울까?",listT:"표본",title:"개구리 얼굴 측정기",sub:"사진에 점 11개를 찍으면 얼굴 비율을 계산하고, 설문 점수와 어떤 관계가 있는지 보여줘요.",add:"사진 추가",sample:"연습용 개구리",tipPhoto:"파일 이름이 개구리 ID가 돼요 (예: F01.jpg → F01). 정면 사진일수록 정확해요.",emptyCv:"개구리 사진을 올려주세요.",undo:"되돌리기 (Z)",clear:"점 모두 지우기",zoomIn:"확대 (+)",zoomOut:"축소 (−)",zoomReset:"원래 크기로 (0)",hand:"사진 이동",zoomKeys:"Ctrl+휠로 확대 · 스페이스를 누른 채 끌면 사진 이동",keys:"← → 로 개구리 이동 · 점은 끌어서 옮길 수 있어요",lrNote:"왼쪽·오른쪽은 사진을 보는 사람 기준이에요.",anaTitle:"설문 점수와 비교",anaSub:"설문 응답에서 개구리마다 귀여움 점수(1~5점 평균)를 자동으로 계산하고, 각 수치가 점수와 얼마나 같이 움직이는지(상관계수 r, −1~1) 계산해요.",paste:"설문 응답 가져오기",pasteHint:"Google Forms 응답 시트에서 전체 선택(Ctrl+A) → 복사해서 그대로 붙여넣으세요. 질문 제목에 [F01] 같은 ID가 없으면 질문 순서대로 개구리를 연결하는 표가 나와요. 1~5점 별점 질문만 점수로 계산하고, 성별·나이대 같은 질문은 결과 필터로 써요.",csvBtn:"CSV 파일 열기",imported:"개구리 {n}마리 점수를 넣었어요",mapTitle:"질문과 개구리 연결하기",mapHint:"질문 순서대로 개구리 ID를 넣어 두었어요. 다르면 고쳐 주세요. 비우면 그 질문은 빠져요.",mapGo:"이대로 적용",apply:"적용",expTitle:"데이터 내보내기",csvHint:"복사해서 스프레드시트에 붙여넣으면 돼요.",copy:"복사",copied:"복사했어요",backup:"점 데이터 백업 (JSON)",backupHint:"친구에게 보내거나 다른 컴퓨터에서 이어서 하려면 복사해 두세요. 받은 백업은 여기에 붙여넣고 불러오기를 누르면 돼요.",import:"백업 불러오기",loaded:"불러왔어요",bad:"형식이 맞지 않아요",next:"다음 점: ",done:"모든 점 완료!",move:"옮길 점: ",nophoto:"사진 없음",need:"점수와 측정이 모두 있는 개구리가 3마리 이상 있어야 계산할 수 있어요.",few:"개구리가 10마리 미만이라 우연일 수 있어요. '이런 경향이 보였다' 정도로 해석하세요.",best:"귀여움과 가장 관련이 큰 특징",none:"관계 거의 없음",weak:"약한",mid:"보통",strong:"강한",pos:"양의 관계",neg:"음의 관계",score:"귀여움 점수",samp:"예시(연습용) 데이터로 만든 결과예요.",demoBtn:"예시 전체 보기",demoT:"예시 모드",demoS:"예시 개구리 8마리에 점을 미리 찍어 두고, 1~5점 별점으로 된 가짜 Google Forms 응답 36개(한국 18 · 일본 18)를 붙여넣어 뒀어요. ① 왼쪽 목록에서 개구리를 눌러 점 위치를 보세요 ② 위의 '결과 보기' 탭에서 '이대로 적용'을 누르세요 ③ 그래프와 결론을 확인하세요. 예시 데이터는 저장되지 않아요.",demoGo:"결과 보기로 가기",demoExit:"예시 끝내기",
P:["왼쪽 눈 바깥 끝","왼쪽 눈 안쪽 끝","오른쪽 눈 안쪽 끝","오른쪽 눈 바깥 끝","얼굴 왼쪽 끝 (눈 높이)","얼굴 오른쪽 끝 (눈 높이)","입 왼쪽 꼬리","입 오른쪽 꼬리","입 가운데","머리 위쪽 끝 (두 눈 사이 가운데)","턱 아래쪽 끝 (가운데)"],
M:{eye:["눈 크기 비율","눈 가로 길이 ÷ 얼굴 너비"],gap:["눈 사이 거리 비율","두 눈 중심 거리 ÷ 얼굴 너비"],mouth:["입 너비 비율","입꼬리 사이 거리 ÷ 얼굴 너비"],smile:["입꼬리 각도","+면 올라간 입(웃는 입), −면 처진 입"],low:["눈 위치","머리 끝~눈 높이 ÷ 얼굴 높이 (클수록 눈이 낮음)"],aspect:["얼굴 가로세로 비율","얼굴 너비 ÷ 얼굴 높이 (클수록 납작·넓적)"]}},
ja:{fEmpty:"アンケートの回答を読み込むとフィルターが使えます。",rankT:"かわいさランキング",rank:"順位",frog:"カエル",fSheet:"シート",all:"すべて",fReset:"フィルター解除",fNote:"選んだグループの回答だけで計算しています",sheetT:"回答シートと連携",sheetHint:"Googleスプレッドシートで ファイル → 共有 → ウェブに公開 → 回答シート・CSV で公開したURLを入れてください。シートが複数あるときは1行に1つずつ入れてください。すべての回答を合わせて計算し、結果タブを開くたびに自動更新されます。",sheetN:"{i}つ目のシート",sheetGo:"今すぐ読み込む",remap:"質問のつなぎ直し",manual:"直接貼り付け／CSVファイルで取り込む",sheetLoading:"読み込み中…",sheetOk:"シート{s}件を合算・{n}匹の点数を更新・{t}",sheetMap:"下で質問とカエルを一度だけつないでください",sheetErr:"シートを読み込めませんでした。ウェブに公開したCSVのURLか確認してください",sheetNotCsv:"CSVではありません",login:"チームログイン",logout:"ログアウト",loginT:"チームログイン",loginHint:"点を打ったりアンケートを取り込んだりできるのはチームメンバーだけです。結果はログインなしで誰でも見られます。",email:"メール",pw:"パスワード",loginGo:"ログイン",close:"閉じる",loginFail:"メールかパスワードが違います",sync_view:"閲覧専用",tabM:"点を打つ",tabR:"結果を見る",tabE:"書き出し・バックアップ",hintM:"写真を追加して、右の順番どおりに顔へ点を打ちます。",toR:"結果を見る →",sync_local:"このブラウザだけに保存中",sync_ok:"チームの保存先と同期済み",sync_saving:"保存中…",sync_upload:"写真をアップロード中…",sync_err:"保存に失敗",del:"このカエルを削除",delSure:"{id}のカエルを削除しますか？",delCancel:"キャンセル",delConfirm:"削除",skipBtn:"見えない点をスキップ (X)",skipped:"見えない",corrNeedPairs:"指標ごとに、計測値と点数がそろったカエルが3匹以上必要です。",corrNoVariance:"比較できるすべての指標で計測値かかわいさの点数が一定のため、相関係数を計算できません。",fewC:"データ少なめ",proj:"日韓国際交流プロジェクト・カエルはなぜかわいいのか？",listT:"標本",title:"カエル顔計測ツール",sub:"写真に11個の点を打つと顔の比率を計算し、アンケートの点数との関係を表示します。",add:"写真を追加",sample:"練習用カエル",tipPhoto:"ファイル名がカエルのIDになります（例：F01.jpg → F01）。正面の写真ほど正確です。",emptyCv:"カエルの写真をアップロードしてください。",undo:"元に戻す (Z)",clear:"点をすべて消す",zoomIn:"拡大 (+)",zoomOut:"縮小 (−)",zoomReset:"元のサイズに戻す (0)",hand:"写真を移動",zoomKeys:"Ctrl+ホイールで拡大・スペースを押しながらドラッグで写真を移動",keys:"← → でカエルを移動・点はドラッグで動かせます",lrNote:"左右は写真を見る人から見た向きです。",anaTitle:"アンケート点数と比較",anaSub:"アンケートの回答からカエルごとのかわいさ点数（1〜5点の平均）を自動で計算し、各数値が点数とどれくらい一緒に動くか（相関係数 r、−1〜1）を計算します。",paste:"アンケート回答の取り込み",pasteHint:"Googleフォームの回答シートで全選択（Ctrl+A）→ コピーしてそのまま貼り付けてください。質問タイトルに[F01]などのIDがなければ、質問の順番でカエルをつなぐ表が出ます。1〜5点の星評価の質問だけを点数として計算し、性別・年齢層などの質問は結果のフィルターに使います。",csvBtn:"CSVファイルを開く",imported:"{n}匹の点数を入れました",mapTitle:"質問とカエルをつなぐ",mapHint:"質問の順番にカエルのIDを入れておきました。違っていたら直してください。空にするとその質問は除外されます。",mapGo:"この内容で適用",apply:"適用",expTitle:"データの書き出し",csvHint:"コピーしてスプレッドシートに貼り付けられます。",copy:"コピー",copied:"コピーしました",backup:"点データのバックアップ（JSON）",backupHint:"友達に送ったり別のパソコンで続けたりするときはコピーしておいてください。受け取ったバックアップはここに貼り付けて読み込みを押します。",import:"バックアップを読み込む",loaded:"読み込みました",bad:"形式が正しくありません",next:"次の点：",done:"すべての点が完了！",move:"動かす点：",nophoto:"写真なし",need:"点数と計測がそろったカエルが3匹以上必要です。",few:"10匹未満なので偶然の可能性があります。「こういう傾向が見られた」くらいに解釈してください。",best:"かわいさと最も関係が大きい特徴",none:"ほぼ関係なし",weak:"弱い",mid:"中程度の",strong:"強い",pos:"正の関係",neg:"負の関係",score:"かわいさ点数",samp:"サンプル（練習用）データによる結果です。",demoBtn:"サンプルで全体を見る",demoT:"サンプルモード",demoS:"サンプルのカエル8匹に点を打っておき、1〜5点の星評価による架空のGoogleフォーム回答36件（韓国18・日本18）を貼り付けておきました。① 左のリストでカエルを押して点の位置を見てください ② 上の「結果を見る」タブで「この内容で適用」を押してください ③ グラフと結論を確認してください。サンプルデータは保存されません。",demoGo:"結果を見に行く",demoExit:"サンプルを終了",
P:["左目の外側の端","左目の内側の端","右目の内側の端","右目の外側の端","顔の左端（目の高さ）","顔の右端（目の高さ）","口の左端（口角）","口の右端（口角）","口の中央","頭の上の端（両目の間の中央）","あごの下の端（中央）"],
M:{eye:["目の大きさ比率","目の横幅 ÷ 顔の幅"],gap:["目の間隔比率","両目の中心距離 ÷ 顔の幅"],mouth:["口の幅比率","口角の間の距離 ÷ 顔の幅"],smile:["口角の角度","+は上がった口（笑顔）、−は下がった口"],low:["目の位置","頭の端〜目の高さ ÷ 顔の高さ（大きいほど目が低い）"],aspect:["顔の縦横比","顔の幅 ÷ 顔の高さ（大きいほど横長）"]}}};
const PC=["#f2c230","#f2c230","#f2c230","#f2c230","#7cc8f0","#7cc8f0","#e8587a","#e8587a","#e8587a","#b58cf0","#b58cf0"];const NP=11;
const MK=["eye","gap","mouth","smile","low","aspect"];
const KEY="frogmeter.v1";
Object.assign(T.ko,{
  takeSurvey:"설문하러 가기",
  participants:"설문 참여 {n}명",
  participantsPending:"설문 참여 인원 집계 전",
  remainingRanks:"나머지 순위",
  sheetSession:"입력한 주소는 이 탭을 새로고침하거나 로그아웃하면 지워져요. 원본 응답을 비공개로 유지하려면 아래에서 CSV 파일을 직접 가져오세요.",
  resultsTitle:"개구리 귀여움 설문 결과",
  hintM:"사진을 추가하고 안내에 따라 얼굴에 점을 찍어요.",
  prevSample:"이전",nextSample:"다음",pointOrder:"점 순서 · 위치 수정",
  touchPlace:"위치를 맞춘 뒤 손을 떼면 점이 찍혀요.",
  touchZoom:"두 손가락으로 확대·이동 · 화면 스크롤은 사진 바깥에서",
  touchEdit:"사진이나 목록에서 점을 선택한 뒤 새 위치를 짚으세요. 사진 위의 점은 바로 끌어서 옮길 수도 있어요."
});
Object.assign(T.ja,{
  takeSurvey:"アンケートに回答する",
  participants:"アンケート参加者 {n}人",
  participantsPending:"アンケート参加者数は集計前です",
  remainingRanks:"表彰台以外の順位",
  sheetSession:"入力したURLはタブの再読み込みやログアウト時に消えます。元の回答を非公開にするには、下からCSVファイルを直接取り込んでください。",
  resultsTitle:"カエルのかわいさ\nアンケート結果",
  hintM:"写真を追加して、案内に沿って顔に点を打ちます。",
  prevSample:"前へ",nextSample:"次へ",pointOrder:"点の順番・位置の修正",
  touchPlace:"位置を合わせて指を離すと点が確定します。",
  touchZoom:"2本指で拡大・移動。ページのスクロールは写真の外側で。",
  touchEdit:"写真かリストで点を選び、新しい位置に触れてください。写真上の点を直接ドラッグすることもできます。"
});
let lang="ko",S={frogs:{},order:[]},cur=null,nextIdx=0,imgs={},hover=null,dragI=-1;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const t=k=>T[lang][k];
try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&d.frogs){S=d}lang=localStorage.getItem(KEY+".lang")||"ko"}catch(e){}
const previewResults=new URLSearchParams(location.search).get("preview")==="results";
let demoMode=false;
function save(){if(demoMode)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}queueSync()}
const fr=id=>S.frogs[id]||(S.frogs[id]={points:[],score:null},S.order.push(id),S.frogs[id]);

function metrics(p){
  if(!p)return null;const ok=i=>p[i]&&!p[i].skip;
  const ref=ok(4)&&ok(5)?[4,5]:ok(0)&&ok(3)?[0,3]:null,th=ref?Math.atan2(p[ref[1]].y-p[ref[0]].y,p[ref[1]].x-p[ref[0]].x):0,c=Math.cos(-th),s=Math.sin(-th);
  const q=p.map(v=>v&&!v.skip?{x:v.x*c-v.y*s,y:v.x*s+v.y*c}:null);
  const d=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y),m=(u,v)=>({x:(u.x+v.x)/2,y:(u.y+v.y)/2}),all=(...k)=>k.every(ok);
  const W=all(4,5)?d(q[4],q[5]):0,H=all(9,10)?q[10].y-q[9].y:0;
  const ew=[all(0,1)&&d(q[0],q[1]),all(2,3)&&d(q[2],q[3])].filter(Boolean);
  const ang=k=>Math.atan2(q[8].y-q[k].y,Math.abs(q[8].x-q[k].x)||1e-9)*180/Math.PI,cs=[6,7].filter(k=>ok(k)&&ok(8));
  const ey=[0,1,2,3].filter(ok).map(i=>q[i].y);
  const o={eye:W&&ew.length?ew.reduce((x,y)=>x+y)/ew.length/W:null,gap:W&&all(0,1,2,3)?d(m(q[0],q[1]),m(q[2],q[3]))/W:null,mouth:W&&all(6,7)?d(q[6],q[7])/W:null,smile:cs.length?cs.map(ang).reduce((x,y)=>x+y)/cs.length:null,low:H>0&&ey.length?(ey.reduce((x,y)=>x+y)/ey.length-q[9].y)/H:null,aspect:W&&H>0?W/H:null};
  return MK.some(k=>o[k]!=null)?o:null;
}
const fmt=(k,v)=>v==null||isNaN(v)?"–":k==="smile"?(v>0?"+":"")+v.toFixed(1)+"°":v.toFixed(3);

function applyLang(){setTimeout(()=>{setSync(syncS,syncX);const a=$("authBtn");if(a&&!a.hidden)a.textContent=sess?t("logout")+(sess.email?" · "+sess.email.split("@")[0]:""):t("login")});
  document.documentElement.lang=lang;
  document.querySelectorAll("[data-i]").forEach(e=>{e.textContent=t(e.dataset.i)});
  document.querySelectorAll("[data-a]").forEach(e=>{e.setAttribute("aria-label",t(e.dataset.a));e.title=t(e.dataset.a)});
  themeLabel();document.title=t(document.body.dataset.activeView==="results"?"resultsTitle":"title").replace("\n","");$("lk").setAttribute("aria-pressed",lang==="ko");$("lj").setAttribute("aria-pressed",lang==="ja");
  renderAll();
}
function renderList(){
  const index=S.order.indexOf(cur);
  $("samplePosition").textContent=index<0?"":`${cur} (${index+1}/${S.order.length})`;
  $("prevSample").disabled=index<=0;
  $("nextSample").disabled=index<0||index>=S.order.length-1;
  $("list").innerHTML=S.order.map(id=>{const n=S.frogs[id].points.filter(Boolean).length;return `<button class="fr${imgs[id]?"":" nophoto"}" data-id="${esc(id)}" aria-current="${id===cur}"><span>${esc(id)}</span><small>${imgs[id]?n+"/"+NP:t("nophoto")}</small></button>`}).join("");
}
function renderSteps(){
  const p=cur?S.frogs[cur].points:[];
  $("steps").innerHTML=t("P").map((n,i)=>`<li class="${p[i]?"ok":""}${p[i]&&p[i].skip?" sk":""}"><button data-k="${i}" aria-current="${cur&&i===nextIdx}"><span class="dot" style="background:${PC[i]};color:${PC[i]}"><b style="color:#13261b">${i+1}</b></span>${esc(n)}${p[i]&&p[i].skip?` <em>· ${esc(t("skipped"))}</em>`:""}</button></li>`).join("");
  $("nextLbl").hidden=!cur;
  $("nextLbl").textContent=!cur?"":nextIdx>=NP?t("done"):
    `${nextIdx+1}/${NP} · ${p[nextIdx]?t("move"):""}${t("P")[nextIdx]}`;
  const m=cur&&metrics(p);
  $("mt").innerHTML=MK.map(k=>`<span>${esc(t("M")[k][0])}</span><i></i><b>${m?fmt(k,m[k]):"–"}</b>`).join("");
  $("skip").disabled=!cur||nextIdx>=NP;
}
function fit(){
  const img=cur&&imgs[cur],cv=$("cv"),st=$("stage");
  st.classList.toggle("has-photo",!!img);
  if(!img){cv.hidden=true;$("empty").hidden=false;zoomUI();return}
  cv.hidden=false;$("empty").hidden=true;
  const {paddingLeft,paddingRight}=getComputedStyle(st);
  const maxW=Math.max(1,st.clientWidth-parseFloat(paddingLeft)-parseFloat(paddingRight)),maxH=Math.max(320,innerHeight*.72);
  let w=maxW,h=w*img.height/img.width;if(h>maxH){h=maxH;w=h*img.width/img.height}
  const r=devicePixelRatio||1;cv.style.width=w+"px";cv.style.height=h+"px";cv.width=Math.round(w*r);cv.height=Math.round(h*r);
  draw();
}
/* 확대 보기: 화면에 보이는 범위만 바꿔요. 점은 항상 원본 사진 좌표로 저장돼서 확대해도 값이 달라지지 않아요.
   z = 배율, x·y = 화면 왼쪽 위에 오는 사진 좌표 */
const ZMAX=8;let V={img:null,z:1,x:0,y:0},hand=false,space=false;
function clampView(){const{img,z}=V;V.x=Math.max(0,Math.min(img.width*(1-1/z),V.x));V.y=Math.max(0,Math.min(img.height*(1-1/z),V.y))}
function zoomAt(z,fx=.5,fy=.5){const img=cur&&imgs[cur];if(!img||V.img!==img)return;z=Math.max(1,Math.min(ZMAX,z));if(z<1.01)z=1;
  V.x+=fx*img.width*(1/V.z-1/z);V.y+=fy*img.height*(1/V.z-1/z);V.z=z;clampView();draw()}
function panBy(dx,dy){const b=$("cv").getBoundingClientRect();V.x-=dx/b.width*V.img.width/V.z;V.y-=dy/b.height*V.img.height/V.z;clampView();draw()}
function zoomUI(){const on=!!(cur&&imgs[cur]);$("zPct").textContent=Math.round(V.z*100)+"%";$("zOut").disabled=$("zPct").disabled=!on||V.z<=1;$("zIn").disabled=!on||V.z>=ZMAX;$("zHand").disabled=!on||V.z<=1;
  if(V.z<=1)hand=false;$("zHand").setAttribute("aria-pressed",hand);$("cv").classList.toggle("pan",V.z>1&&(hand||space))}
function draw(){
  const img=cur&&imgs[cur];if(!img)return;
  if(V.img!==img)V={img,z:1,x:0,y:0};zoomUI();
  const cv=$("cv"),x=cv.getContext("2d"),r=devicePixelRatio||1,sc=cv.width/img.width*V.z,p=S.frogs[cur].points;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.drawImage(img,-V.x*sc,-V.y*sc,cv.width*V.z,cv.height*V.z);
  const P=i=>p[i]&&!p[i].skip&&[(p[i].x-V.x)*sc,(p[i].y-V.y)*sc];
  const line=(i,j,c,dash)=>{const a=P(i),b=P(j);if(!a||!b)return;x.setLineDash(dash?[8*r,6*r]:[]);x.strokeStyle=c;x.lineWidth=2.5*r;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()};
  line(0,1,PC[0]);line(2,3,PC[0]);line(4,5,PC[4],1);line(6,8,PC[6]);line(8,7,PC[6]);line(9,10,PC[9],1);x.setLineDash([]);
  p.forEach((v,i)=>{if(!v||v.skip)return;const [a,b]=P(i);x.fillStyle=PC[i];x.strokeStyle="#13261b";x.lineWidth=2*r;x.beginPath();x.arc(a,b,9*r,0,7);x.fill();x.stroke();x.fillStyle="#13261b";x.font=`700 ${11*r}px sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(i+1,a,b+.5)});
  const selected=P(nextIdx);
  if(selected){x.strokeStyle="#fff";x.lineWidth=3*r;x.beginPath();x.arc(...selected,13*r,0,7);x.stroke();
    x.strokeStyle="#13261b";x.lineWidth=1.5*r;x.beginPath();x.arc(...selected,15*r,0,7);x.stroke()}
  const preview=placement&&placement.id===cur?placement:null;
  if(preview){
    const {x:px,y:py}=preview.point;
    x.fillStyle=PC[preview.index];x.strokeStyle="#13261b";x.lineWidth=2*r;
    x.beginPath();x.arc((px-V.x)*sc,(py-V.y)*sc,7*r,0,7);x.fill();x.stroke();
  }
  const aim=preview?.point||hover;
  if(aim){const R=Math.min(70*r,cv.width/4,cv.height/4),z=3,hx=(aim.x-V.x)*sc,hy=(aim.y-V.y)*sc;
    const cx=hx<cv.width/2?cv.width-R-8*r:R+8*r;
    const cy=preview?.touch&&hy<R*2+24*r?cv.height-R-8*r:R+8*r;
    x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();
    x.fillStyle="#13261b";x.fillRect(cx-R,cy-R,2*R,2*R);
    x.drawImage(img,aim.x-R/z/sc,aim.y-R/z/sc,2*R/z/sc,2*R/z/sc,cx-R,cy-R,2*R,2*R);
    x.strokeStyle="#fff";x.lineWidth=1.5*r;x.beginPath();x.moveTo(cx-12*r,cy);x.lineTo(cx+12*r,cy);x.moveTo(cx,cy-12*r);x.lineTo(cx,cy+12*r);x.stroke();x.restore();
    x.strokeStyle=PC[preview?.index??Math.min(nextIdx,NP-1)];x.lineWidth=4*r;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke()}
}
function toImg(e){
  const b=$("cv").getBoundingClientRect(),img=imgs[cur];
  const fx=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width));
  const fy=Math.max(0,Math.min(1,(e.clientY-b.top)/b.height));
  return{x:V.x+fx*img.width/V.z,y:V.y+fy*img.height/V.z};
}
function hit(pt,radius=16){const img=imgs[cur],sc=$("cv").getBoundingClientRect().width/img.width*V.z,p=S.frogs[cur].points;let best=-1,bd=radius;p.forEach((v,i)=>{if(!v||v.skip)return;const d=Math.hypot(v.x-pt.x,v.y-pt.y)*sc;if(d<bd){bd=d;best=i}});return best}
const firstEmpty=()=>{const p=S.frogs[cur].points;for(let i=0;i<NP;i++)if(!p[i])return i;return NP};
function select(id){cur=id;nextIdx=cur?firstEmpty():0;hover=null;renderList();renderSteps();fit()}
Object.assign(T.ko,{overall:"전체 응답",place:"{n}위",noScores:"표시할 귀여움 점수가 없어요.",fullRanks:"전체 순위",measurements:"얼굴 측정값 보기",featureCompare:"얼굴 특징 비교",correlationHint:"0에서 멀수록 관련성이 커요. 특징을 누르면 그래프를 볼 수 있어요.",pairedFrogs:"개구리 {n}마리 비교",noChart:"그래프에 표시할 측정값과 점수가 없어요."});
Object.assign(T.ja,{overall:"すべての回答",place:"{n}位",noScores:"表示できるかわいさの点数がありません。",fullRanks:"すべての順位",measurements:"顔の計測値を見る",featureCompare:"顔の特徴を比較",correlationHint:"0から離れるほど関連が強くなります。特徴を選ぶとグラフが表示されます。",pairedFrogs:"カエル{n}匹を比較",noChart:"グラフに表示できる計測値と点数がありません。"});

let chartObserver;
function rankingPhotoFocus(points){
  const visible=(points||[]).filter(p=>p&&!p.skip&&Number.isFinite(p.x)&&Number.isFinite(p.y));
  if(visible.length<2)return "";
  const xs=visible.map(p=>p.x),ys=visible.map(p=>p.y);
  return ` data-focus="${(Math.min(...xs)+Math.max(...xs))/2},${(Math.min(...ys)+Math.max(...ys))/2}"`;
}
$("tbl").addEventListener("load",({target:img})=>{
  if(!img.dataset.focus||!img.naturalWidth||!img.naturalHeight)return;
  const [x,y]=img.dataset.focus.split(",").map(Number);
  const w=img.naturalWidth,h=img.naturalHeight;
  const position=(center,size,crop)=>size>crop?100*Math.max(0,Math.min(1,(center-crop/2)/(size-crop))):50;
  img.style.objectPosition=`${position(x,w,Math.min(w,h*4/3))}% ${position(y,h,Math.min(h,w*3/4))}%`;
},true);
function participantLabel(frogs){
  let latest=null;
  for(const frog of frogs){
    const survey=frog.groups?.survey;
    if(Number.isInteger(survey?.count)&&survey.count>=0&&(!latest||survey.updatedAt>latest.updatedAt))latest=survey;
  }
  return latest?t("participants").replace("{n}",latest.count.toLocaleString(lang)):t("participantsPending");
}
const crownSvg=place=>place===1?`<svg class="crown-svg crown-king" viewBox="0 0 64 52" aria-hidden="true"><defs><linearGradient id="crown-g-1" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" class="crown-hi"/><stop offset="1" class="crown-lo"/></linearGradient><clipPath id="crown-clip-1"><path d="M8 41 4 16l7 11 7-16 7 13 7-19 7 19 7-13 7 16 7-11-4 25Z"/><rect x="7" y="38.5" width="50" height="9.5" rx="3.5"/></clipPath></defs><path class="crown-body" d="M8 41 4 16l7 11 7-16 7 13 7-19 7 19 7-13 7 16 7-11-4 25Z" fill="url(#crown-g-1)" stroke="url(#crown-g-1)"/><circle cx="4" cy="14" r="3" fill="url(#crown-g-1)"/><circle cx="18" cy="9" r="3.2" fill="url(#crown-g-1)"/><circle cx="32" cy="3.5" r="4" fill="url(#crown-g-1)"/><circle cx="46" cy="9" r="3.2" fill="url(#crown-g-1)"/><circle cx="60" cy="14" r="3" fill="url(#crown-g-1)"/><rect class="crown-band" x="7" y="38.5" width="50" height="9.5" rx="3.5"/><path class="crown-shine" d="M12.5 35.5 11 25"/><circle class="crown-gem crown-gem-blue" cx="17" cy="43.25" r="2.1"/><path class="crown-gem-main" d="M32 39.6 35.4 43.25 32 46.9 28.6 43.25Z"/><circle class="crown-gem crown-gem-blue" cx="47" cy="43.25" r="2.1"/><circle class="crown-glint" cx="30.7" cy="2.2" r="1.3"/><g clip-path="url(#crown-clip-1)"><rect class="crown-sweep" x="-30" y="-5" width="12" height="70" transform="rotate(20 0 0)"/></g><path class="crown-spark s1" d="M-5 6l1.4 3.6L0 11l-3.6 1.4L-5 16l-1.4-3.6L-10 11l3.6-1.4Z"/><path class="crown-spark s2" d="M69 2l1.1 2.9L73 6l-2.9 1.1L69 10l-1.1-2.9L65 6l2.9-1.1Z"/><path class="crown-spark s3" d="M70 26l.9 2.1L73 29l-2.1.9L70 32l-.9-2.1L67 29l2.1-.9Z"/></svg>`:`<svg class="crown-svg" viewBox="0 0 64 52" aria-hidden="true"><defs><linearGradient id="crown-g-${place}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" class="crown-hi"/><stop offset="1" class="crown-lo"/></linearGradient></defs><path class="crown-body" d="M9 41 6 18l14 10 12-18 12 18 14-10-3 23Z" fill="url(#crown-g-${place})" stroke="url(#crown-g-${place})"/><circle cx="6" cy="15.5" r="3.6" fill="url(#crown-g-${place})"/><circle cx="32" cy="7.5" r="4.3" fill="url(#crown-g-${place})"/><circle cx="58" cy="15.5" r="3.6" fill="url(#crown-g-${place})"/><rect class="crown-band" x="7" y="38.5" width="50" height="9.5" rx="3.5"/><path class="crown-shine" d="M12.5 35.5 11 24.5"/><circle class="crown-gem" cx="18" cy="43.25" r="1.9"/><circle class="crown-gem crown-gem-main" cx="32" cy="43.25" r="2.4"/><circle class="crown-gem" cx="46" cy="43.25" r="1.9"/><circle class="crown-glint" cx="30.6" cy="6" r="1.3"/></svg>`;
function renderAna(){
  const rows=S.order.map(id=>({id,m:metrics(S.frogs[id].points),s:S.frogs[id].score}));
  $("surveyParticipants").textContent=participantLabel(S.order.map(id=>S.frogs[id]));
  const has=r=>r.s!=null&&!isNaN(r.s),ranked=[...rows].sort((a,b)=>has(a)&&has(b)?b.s-a.s:has(b)-has(a));
  const rankOf=r=>has(r)?1+rows.filter(o=>has(o)&&+o.s>+r.s).length:null;   // 동점이면 같은 순위
  const photoOf=id=>imgs[id]?imgs[id].src:S.frogs[id].photo?photoUrl(S.frogs[id].photo):"";
  const thumb=(id,focus=false)=>{const u=photoOf(id);return u?`<img class="thumb"${focus?rankingPhotoFocus(S.frogs[id].points):""} src="${esc(u)}" alt="${esc(t("frog"))}" crossorigin="anonymous" loading="lazy" width="112" height="84">`:`<span class="thumb none">${esc(t("nophoto"))}</span>`};
  const score=r=>has(r)?`<strong class="result-score">${Number(r.s).toFixed(2)}</strong>${r.s>=1&&r.s<=5?' <span class="score-scale">/ 5</span>':""}`:"–";
  $("topRanks").innerHTML=[1,2,3].map(place=>{
    const frogs=ranked.filter(r=>rankOf(r)===place);
    if(!frogs.length)return "";
    return `<div class="podium-place podium-${place}" aria-labelledby="place-${place}">
      <div class="podium-frogs">${frogs.map(r=>`<div class="podium-frog"><div class="podium-portrait">${thumb(r.id)}${place===1?'<span class="podium-crown" aria-hidden="true"></span>':""}</div><div>${score(r)}</div></div>`).join("")}</div>
      <h3 class="podium-step" id="place-${place}" aria-label="${esc(t("place").replace("{n}",place))}">${crownSvg(place)}<span class="podium-number" aria-hidden="true">${place}</span></h3></div>`;
  }).join("");
  const hasScores=ranked.some(has);
  $("rankEmpty").hidden=hasScores;
  $("rankEmpty").closest("[data-view]").classList.toggle("results-unscored",!hasScores);
  $("fullRanks").hidden=!ranked.length;
  const rankingColumns=`<th>${esc(t("rank"))}</th><th class="who">${esc(t("frog"))}</th>`;
  const rankingCells=(r,focus=false)=>`<td class="rank"><span class="rank-badge">${rankOf(r)??"–"}</span></td><td class="who">${thumb(r.id,focus)}</td>`;
  const remaining=ranked.filter(r=>!has(r)||rankOf(r)>3);
  $("remainingRanks").hidden=!remaining.length;
  $("tbl").innerHTML=`<tr>${rankingColumns}<th>${esc(t("score"))}</th></tr>`+remaining.map(r=>`<tr>${rankingCells(r,true)}<td class="score-cell"><div class="score-wrap">${has(r)&&r.s>=1&&r.s<=5?`<span class="score-bar" aria-hidden="true"><i style="--v:${(r.s/5*100).toFixed(1)}%"></i></span>`:""}<span>${score(r)}</span></div></td></tr>`).join("");
  $("measurements").innerHTML=`<tr>${rankingColumns}${MK.map(k=>`<th>${esc(t("M")[k][0])}</th>`).join("")}</tr>`+ranked.map(r=>`<tr>${rankingCells(r)}${MK.map(k=>`<td>${r.m?fmt(k,r.m[k]):"–"}</td>`).join("")}</tr>`).join("");
  const ok=rows.filter(r=>r.m&&r.s!=null&&!isNaN(r.s));
  const res=MK.map(k=>{const okk=ok.filter(r=>r.m[k]!=null),xs=okk.map(r=>r.m[k]),ys=okk.map(r=>r.s),n=xs.length;if(n<3)return{k,r:null,xs,ys};
    const mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0,syy=0;xs.forEach((v,i)=>{sxy+=(v-mx)*(ys[i]-my);sxx+=(v-mx)**2;syy+=(ys[i]-my)**2});
    return{k,r:sxx/n>1e-8&&syy?sxy/Math.sqrt(sxx*syy):null,b:sxx?sxy/sxx:0,mx,my,xs,ys}});
  const desc=r=>{if(r==null)return"–";const a=Math.abs(r);if(a<.2)return t("none");return `${t(a<.4?"weak":a<.6?"mid":"strong")} ${t(r>0?"pos":"neg")}`};
  const hasSample=demoMode||S.order.some(id=>id.startsWith("SAMPLE"));
  const best=res.filter(r=>r.r!=null).sort((a,b)=>Math.abs(b.r)-Math.abs(a.r))[0];
  let summary;
  if(ok.length<3){
    summary=`<p class="mute">${esc(t("need"))}</p>`;
  }else if(!best){
    summary=`<p class="mute">${esc(t(res.some(r=>r.xs.length>=3)?"corrNoVariance":"corrNeedPairs"))}</p>`;
  }else{
    const n=best.xs.length;
    summary=`<p class="result-feature">${esc(t("M")[best.k][0])}</p><p>${esc(desc(best.r))} <span class="mute">· r = ${best.r.toFixed(2)} · ${esc(t("pairedFrogs").replace("{n}",n))}</span></p>`;
    if(n<10)summary+=`<small>${esc(t("few"))}</small>`;
  }
  $("sampleNote").hidden=!hasSample;
  $("sum").innerHTML=`<h3>${esc(t("best"))}</h3>`+summary;
  const charts=$("charts");
  const opened=new Set([...charts.querySelectorAll("details[open]")].map(el=>el.dataset.metric));
  const sorted=[...res].sort((a,b)=>Math.abs(b.r??0)-Math.abs(a.r??0));
  charts.innerHTML=sorted.map(r=>{
    const width=Math.min(50,Math.abs(r.r??0)*50);
    const left=r.r<0?50-width:50;
    const name=esc(t("M")[r.k][0]);
    return `<details class="metric-detail" data-metric="${r.k}"${opened.has(r.k)?" open":""}>
      <summary><span>${name}</span><span class="correlation-track" aria-hidden="true"><i class="${r.r<0?"negative":""}" style="left:${left}%;width:${width}%"></i></span><span class="correlation-value">r = ${r.r==null?"–":r.r.toFixed(2)}</span></summary>
      <div class="metric-content"><p class="mute">${esc(t("M")[r.k][1])} · ${esc(t("pairedFrogs").replace("{n}",r.xs.length))}</p>
      ${r.xs.length?`<div class="fig"><svg data-k="${r.k}" role="img" aria-label="${name}"></svg></div>`:`<p class="mute">${esc(t("noChart"))}</p>`}</div>
    </details>`;
  }).join("");
  chartObserver?.disconnect();
  chartObserver=new ResizeObserver(entries=>entries.forEach(({target})=>scatter(target,res.find(r=>r.k===target.dataset.k))));
  charts.querySelectorAll("svg").forEach(svg=>chartObserver.observe(svg));
  const csv=["id,eye_ratio,eye_gap,mouth_ratio,smile_deg,eye_pos,face_aspect,score",...rows.map(r=>[r.id,...MK.map(k=>r.m&&r.m[k]!=null?(k==="smile"?r.m[k].toFixed(2):r.m[k].toFixed(4)):""),r.s??""].join(","))].join("\n");
  $("csv").value=csv;$("json").value=JSON.stringify(S);
}
function scatter(s,r){
  const W=s.clientWidth,H=s.clientHeight;if(!W)return;const L=38,B=26,Tp=8,R=10;
  if(!r.xs.length){s.innerHTML="";return}
  let x0=Math.min(...r.xs),x1=Math.max(...r.xs);if(x1-x0<1e-6){x0-=.1;x1+=.1}const pad=(x1-x0)*.1;x0-=pad;x1+=pad;
  let y0=Math.min(...r.ys),y1=Math.max(...r.ys);if(y1-y0<1e-9){y0-=1;y1+=1}const pct=y0>=0&&y1<=100&&y1>5,yp=(y1-y0)*.12;y0-=yp;y1+=yp;if(pct){y0=Math.max(0,y0);y1=Math.min(100,y1)}const dec=y1-y0<8?1:0;
  const X=v=>L+(v-x0)/(x1-x0)*(W-L-R),Y=v=>Tp+(y1-v)/(y1-y0)*(H-Tp-B);
  let g=[0,1,2,3,4].map(i=>y0+(y1-y0)*i/4).map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v.toFixed(dec)}</text>`).join("");
  g+=`<text x="${L}" y="${H-6}" font-size="12" fill="var(--mute)">${fmt(r.k,x0+pad)}</text><text x="${W-R}" y="${H-6}" font-size="12" text-anchor="end" fill="var(--mute)">${fmt(r.k,x1-pad)}</text>`;
  if(r.r!=null){const y=v=>r.my+r.b*(v-r.mx);g+=`<line x1="${X(x0)}" y1="${Y(y(x0))}" x2="${X(x1)}" y2="${Y(y(x1))}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="6 5" clip-path="inset(0)"/>`}
  g+=r.xs.map((v,i)=>`<circle cx="${X(v)}" cy="${Y(r.ys[i])}" r="6" fill="var(--leaf)" stroke="var(--paper)" stroke-width="2"><title>${fmt(r.k,v)} · ${esc(t("score"))} ${r.ys[i]}</title></circle>`).join("");
  s.setAttribute("viewBox",`0 0 ${W} ${H}`);s.innerHTML=`<svg x="0" y="0" width="${W}" height="${H}" overflow="hidden">${g}</svg>`;
}
function renderAll(){renderList();renderSteps();renderAna();fit()}
function addFiles(files){
  const arr=[...files].filter(f=>f.type.startsWith("image/"));let first=null;
  arr.forEach(f=>{const id=f.name.replace(/\.[^.]+$/,"").trim()||"frog";const im=new Image();im.onload=()=>{imgs[id]=im;fr(id);if(!first){first=id}save();uploadPhoto(id,f);if(id===first||!cur||!imgs[cur])select(id);else renderList()};im.src=URL.createObjectURL(f)});
}
function genFrog(eye,smile,col,EY=190,RY=150){
  const c=document.createElement("canvas");c.width=640;c.height=520;const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,0,520);g.addColorStop(0,"#cfe7d4");g.addColorStop(1,"#9cc7a6");x.fillStyle=g;x.fillRect(0,0,640,520);
  x.fillStyle=col;x.beginPath();x.ellipse(320,310,210,RY,0,0,7);x.fill();
  [[215,EY],[425,EY]].forEach(([ex,ey])=>{x.fillStyle=col;x.beginPath();x.arc(ex,ey,62*eye,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(ex,ey,46*eye,0,7);x.fill();x.fillStyle="#1b1b1b";x.beginPath();x.arc(ex,ey+4,28*eye,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(ex+10*eye,ey-8*eye,8*eye,0,7);x.fill()});
  x.strokeStyle="#2b3a2f";x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(230,330-smile);x.quadraticCurveTo(320,330+smile*1.6,410,330-smile);x.stroke();
  x.fillStyle="#f4a6b8aa";[[205,320],[435,320]].forEach(([a,b])=>{x.beginPath();x.ellipse(a,b,26,14,0,0,7);x.fill()});
  const im=new Image();im.src=c.toDataURL("image/png");return im;
}

const DEMO=[["F01",1.3,24,190,140,"#7fc96b"],["F02",1.1,14,200,150,"#6dbb5f"],["F03",.75,-10,185,160,"#8a9a52"],["F04",1,4,195,145,"#5fae58"],["F05",1.2,-6,205,135,"#9ccf6a"],["F06",.85,18,180,165,"#78a85a"],["F07",.7,-16,190,150,"#a3a05a"],["F08",1.15,10,210,140,"#64b878"]];
function demoPts(e,sm,ey,ry){const bx=y=>210*Math.sqrt(Math.max(0,1-((y-310)/ry)**2));return[[215-46*e,ey],[215+46*e,ey],[425-46*e,ey],[425+46*e,ey],[Math.min(215-62*e,320-bx(ey)),ey],[Math.max(425+62*e,320+bx(ey)),ey],[230,330-sm],[410,330-sm],[320,330+.3*sm],[320,310-ry],[320,310+ry]].map(([x,y])=>({x,y}))}
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t2=Math.imul(a^a>>>15,1|a);t2=t2+Math.imul(t2^t2>>>7,61|t2)^t2;return((t2^t2>>>14)>>>0)/4294967296};
function prepareDemo(){
  demoMode=true;S={frogs:{},order:[]};imgs={};
  DEMO.forEach(([id,e,sm,ey,ry,c])=>{imgs[id]=genFrog(e,sm,c,ey,ry);fr(id).points=demoPts(e,sm,ey,ry)});
  const r=rng(7),ps=DEMO.map(([id])=>{const m=metrics(S.frogs[id].points);return 1/(1+Math.exp(-(14*(m.eye-.25)+.07*m.smile)))});
  const q="どれくらいかわいいと感じますか？ / 얼마나 귀엽다고 느끼나요?";
  const lines=[["타임스탬프","性別を教えてください / 성별을 알려주세요","年齢層を教えてください / 나이대를 알려주세요","あなたはカエルが好きですか？ / 개구리를 좋아하나요?",...DEMO.map(([id])=>`${q} [${id}]`)].join("\t")];
  const GD=[["여성","女性"],["남성","男性"]],AG=[["10대","10代"],["20대","20代"],["40대","40代"]],LK=[["매우 좋아한다","とても好き"],["좋아한다","好き"],["보통이다","どちらでもない"],["싫어한다","苦手"]];
  for(let i=0;i<36;i++){const kr=i%2===0?0:1,lk=i%4;lines.push([`2026. 12. ${10+i%3} 오후 ${1+i%5}:${String(10+i).padStart(2,"0")}:00`,GD[(i>>1)%2][kr],AG[i%3][kr],LK[lk][kr],...ps.map(p=>Math.max(1,Math.min(5,Math.round(1+4*p+(r()-.5)*2-lk*.4))))].join("\t"))}
  return lines.join("\n");
}
const VIEWS=["measure","results","export"];
function route(){let v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):"measure";if(!canEdit())v="results";
  document.body.dataset.activeView=v;document.title=t(v==="results"?"resultsTitle":"title").replace("\n","");
  document.querySelectorAll("[data-view]").forEach(e=>{e.hidden=e.dataset.view!==v});
  document.querySelectorAll(".tabs a").forEach(a=>a.setAttribute("aria-current",a.getAttribute("href")==="#"+v?"page":"false"));
  if(v==="measure")requestAnimationFrame(fit);if(v!=="measure")renderAna();if(v==="results"&&typeof loadSheet==="function")loadSheet(false);
  if($("viewStart").getBoundingClientRect().top<document.querySelector(".tabs").offsetHeight)$("viewStart").scrollIntoView({block:"start"});}
addEventListener("hashchange",route);

const DB=!!(SB_URL&&SB_KEY),BUCKET="frog-photos",BASE=SB_URL.replace(/\/$/,"");
const SKEY=KEY+".session";let sess=null;try{sess=JSON.parse(localStorage.getItem(SKEY)||"null")}catch(e){}
const canEdit=()=>!previewResults&&(!DB||!!sess);
const hdr=x=>Object.assign({apikey:SB_KEY},sess?{Authorization:"Bearer "+sess.access_token}:SB_KEY.startsWith("eyJ")?{Authorization:"Bearer "+SB_KEY}:{},x||{});
const raw=(path,opt)=>fetch(BASE+path,{...opt,headers:hdr(opt.headers)});
async function api(path,opt={}){let r=await raw(path,opt);if(r.status===401&&sess&&await refresh())r=await raw(path,opt);
  if(!r.ok)throw new Error(r.status+" "+(await r.text()).slice(0,100));const tx=await r.text();if(!tx)return null;try{return JSON.parse(tx)}catch(e){return tx}}
function setSess(d){const em=d&&d.user&&d.user.email||sess&&sess.email;sess=d&&d.access_token?{access_token:d.access_token,refresh_token:d.refresh_token,email:em}:null;
  try{sess?localStorage.setItem(SKEY,JSON.stringify(sess)):localStorage.removeItem(SKEY)}catch(e){}applyRole()}
async function refresh(){try{const r=await fetch(BASE+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{apikey:SB_KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:sess.refresh_token})});if(!r.ok)throw 0;setSess(await r.json());return true}catch(e){setSess(null);return false}}
async function login(email,pw){const r=await fetch(BASE+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:SB_KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password:pw})});if(!r.ok)throw new Error(t("loginFail"));setSess(await r.json())}
function applyRole(){const ed=canEdit();document.body.classList.toggle("viewer",!ed);const a=$("authBtn");
  if(!ed)clearSheetConnection();
  if(a){a.hidden=!DB||previewResults;a.textContent=sess?t("logout")+(sess.email?" · "+sess.email.split("@")[0]:""):t("login")}
  if(DB&&!ed)setSync("view");if(!ed&&location.hash!=="#results")location.hash="#results";route()}
$("authBtn").onclick=()=>{if(sess){setSess(null);pull();return}$("loginBox").hidden=!$("loginBox").hidden;if(!$("loginBox").hidden)$("lgEmail").focus()};
$("lgClose").onclick=()=>{$("loginBox").hidden=true};
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();$("lgMsg").textContent="…";
  try{await login($("lgEmail").value.trim(),$("lgPw").value);$("lgPw").value="";$("lgMsg").textContent="";$("loginBox").hidden=true;location.hash="#measure";setSync("saving");pull()}
  catch(err){$("lgMsg").textContent=err.message}});
const enc=p=>p.split("/").map(encodeURIComponent).join("/");
const photoUrl=p=>BASE+"/storage/v1/object/public/"+BUCKET+"/"+enc(p);
const synced={},pend=new Set(),imgSrc={};let flushT=0,busy=false,syncS="local",syncX="";
const snap=f=>JSON.stringify([f.points||[],f.score??null,f.votes??null,f.photo||null,f.groups||null]);
const localOnly=id=>id.startsWith("SAMPLE");
function setSync(k,x){syncS=k;syncX=x||"";const el=$("sync");if(!el)return;el.dataset.s=k;el.textContent=t("sync_"+k)+(syncX?" · "+syncX:"")}
function queueSync(){if(!DB||demoMode||!canEdit())return;S.order.forEach(id=>{const f=S.frogs[id];if(f&&!localOnly(id)&&synced[id]!==snap(f))pend.add(id)});if(pend.size){clearTimeout(flushT);flushT=setTimeout(flush,700);setSync("saving")}}
async function flush(){if(!pend.size||busy)return;busy=true;const now=new Date().toISOString();
  const rows=[...pend].filter(id=>S.frogs[id]).map(id=>{const f=S.frogs[id];f.u=now;return{id,points:f.points||[],score:f.score??null,votes:f.votes??null,groups:f.groups||null,photo:f.photo||null,updated_at:now}});
  try{if(rows.length)await api("/rest/v1/frogs?on_conflict=id",{method:"POST",headers:{"Content-Type":"application/json",Prefer:"resolution=merge-duplicates,return=minimal"},body:JSON.stringify(rows)});
    rows.forEach(r=>{synced[r.id]=snap(S.frogs[r.id]);pend.delete(r.id)});[...pend].forEach(id=>{if(!S.frogs[id])pend.delete(id)});setSync("ok");try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
  catch(e){setSync("err",e.message)}finally{busy=false;if(pend.size){clearTimeout(flushT);flushT=setTimeout(flush,4000)}}}
function removeLocal(id){delete S.frogs[id];S.order=S.order.filter(x=>x!==id);delete imgs[id];delete synced[id];delete imgSrc[id]}
function loadPhoto(id){const f=S.frogs[id];if(!f||!f.photo||imgSrc[id]===f.photo)return;imgSrc[id]=f.photo;const im=new Image();im.crossOrigin="anonymous";
  im.onload=()=>{if(imgSrc[id]!==f.photo)return;imgs[id]=im;if(!cur||cur===id)select(cur||id);else renderList()};im.onerror=()=>{imgSrc[id]=null};im.src=photoUrl(f.photo)}
async function pull(){if(!DB||demoMode||busy)return;let rows;try{rows=await api("/rest/v1/frogs?select=*&order=id.asc")}catch(e){setSync("err",e.message);return}
  if(demoMode)return;let changed=false;const seen=new Set();
  rows.forEach(r=>{seen.add(r.id);if(pend.has(r.id)||(dragI>=0&&r.id===cur))return;const f=S.frogs[r.id];
    if(!f||f.u!==r.updated_at){const g=fr(r.id);g.points=Array.isArray(r.points)?r.points:[];g.score=r.score;g.votes=r.votes;g.groups=r.groups||null;g.photo=r.photo;g.u=r.updated_at;changed=true}
    synced[r.id]=snap(S.frogs[r.id]);loadPhoto(r.id)});
  S.order.slice().forEach(id=>{const f=S.frogs[id];if(f&&(f.u||!canEdit())&&!seen.has(id)&&!pend.has(id)){removeLocal(id);changed=true}});
  if(changed){S.order.sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));if(cur&&!S.frogs[cur])cur=S.order[0]||null;if(cur)nextIdx=firstEmpty();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}renderList();renderSteps();renderAna();fit()}
  queueSync();if(!canEdit())setSync("view");else if(!pend.size)setSync("ok")}
async function uploadPhoto(id,file){if(!DB||demoMode||localOnly(id))return;const ext=((file.name.match(/\.([a-z0-9]+)$/i)||[0,"jpg"])[1]).toLowerCase(),path=`${id.replace(/[^\w-]/g,"_")}-${Date.now()}.${ext}`;setSync("upload");
  try{await api(`/storage/v1/object/${BUCKET}/${enc(path)}`,{method:"POST",headers:{"Content-Type":file.type||"image/jpeg","x-upsert":"true"},body:file});
    const f=S.frogs[id];if(!f)return;const old=f.photo;f.photo=path;imgSrc[id]=path;save();
    if(old&&old!==path)api(`/storage/v1/object/${BUCKET}/${enc(old)}`,{method:"DELETE"}).catch(()=>{})}
  catch(e){setSync("err",e.message)}}
const deleteDialog=$("deleteDialog");let deleteId=null;
$("del").onclick=()=>{
  if(!cur||!canEdit())return;
  deleteId=cur;
  $("deleteQuestion").textContent=t("delSure").replace("{id}",()=>deleteId);
  deleteDialog.returnValue="";
  deleteDialog.showModal();
};
deleteDialog.addEventListener("close",async()=>{
  const id=deleteId;deleteId=null;
  if(deleteDialog.returnValue!=="delete"||!id||!S.frogs[id]||!canEdit())return;
  const ph=S.frogs[id].photo;removeLocal(id);pend.delete(id);save();select(S.order[0]||null);renderAna();
  if(DB&&!demoMode&&!localOnly(id)){try{await api("/rest/v1/frogs?id=eq."+encodeURIComponent(id),{method:"DELETE"});if(ph)await api(`/storage/v1/object/${BUCKET}/${enc(ph)}`,{method:"DELETE"});setSync("ok")}catch(e){setSync("err",e.message)}}});
$("file").onchange=e=>{addFiles(e.target.files);e.target.value=""};
const st=$("stage");["dragenter","dragover"].forEach(k=>st.addEventListener(k,e=>{e.preventDefault();st.classList.add("drag")}));["dragleave","drop"].forEach(k=>st.addEventListener(k,e=>{e.preventDefault();st.classList.remove("drag")}));st.addEventListener("drop",e=>addFiles(e.dataTransfer.files));
const compactMeasure=matchMedia("(max-width:680px), (max-width:1100px) and (orientation:portrait), (max-width:1250px) and (orientation:portrait) and (any-pointer:coarse)");
function syncMeasureDetails(){
  $("samples").open=$("pointOrder").open=!compactMeasure.matches;
}
compactMeasure.addEventListener("change",syncMeasureDetails);
syncMeasureDetails();
$("list").onclick=e=>{
  const b=e.target.closest("[data-id]");
  if(!b)return;
  select(b.dataset.id);
  if(compactMeasure.matches)$("samples").open=false;
};
$("steps").onclick=e=>{
  const b=e.target.closest("[data-k]");
  if(!b||!cur)return;
  nextIdx=+b.dataset.k;
  renderSteps();
  draw();
  if(compactMeasure.matches){
    $("pointOrder").open=false;
    $("nextLbl").scrollIntoView({block:"nearest"});
  }
};
function changeSample(offset){
  const id=S.order[S.order.indexOf(cur)+offset];
  if(cur&&id)select(id);
}
$("prevSample").onclick=()=>changeSample(-1);
$("nextSample").onclick=()=>changeSample(1);
const cv=$("cv");
const ptrs=new Map();let pan=false,pinch=null,placement=null;
const pinchNow=()=>{const[a,b]=[...ptrs.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
cv.addEventListener("pointerdown",e=>{
  if(!cur||!imgs[cur]||e.button!==0)return;
  cv.setPointerCapture(e.pointerId);
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){
    placement=null;dragI=-1;pan=false;hover=null;pinch=pinchNow();draw();return;
  }
  if(pinch)return;
  if(V.z>1&&(hand||space)){pan=true;hover=null;draw();return}
  const touch=e.pointerType!=="mouse";
  const point=toImg(e),existing=hit(point,touch?10:16);
  const index=existing>=0?existing:nextIdx;
  if(index>=NP)return;
  const points=S.frogs[cur].points;
  const advance=index===nextIdx;
  placement={pointerId:e.pointerId,id:cur,points,image:imgs[cur],index,point:existing<0?point:points[index],touch,advance,
    selectOnTap:existing>=0,startX:e.clientX,startY:e.clientY,moved:false};
  dragI=index;
  draw();
});
cv.addEventListener("pointermove",e=>{
  if(!cur||!imgs[cur])return;
  const q=ptrs.get(e.pointerId);
  const dx=q?e.clientX-q.x:0,dy=q?e.clientY-q.y:0;
  if(q){q.x=e.clientX;q.y=e.clientY}
  if(pinch){
    if(q&&ptrs.size===2){
      const n=pinchNow(),b=cv.getBoundingClientRect(),o=pinch;
      pinch=n;
      zoomAt(V.z*n.d/o.d,(o.x-b.left)/b.width,(o.y-b.top)/b.height);
      panBy(n.x-o.x,n.y-o.y);
    }
    return;
  }
  if(pan){if(q)panBy(dx,dy);return}
  if(placement?.pointerId===e.pointerId&&placement.id===cur){
    if(Math.hypot(e.clientX-placement.startX,e.clientY-placement.startY)>=5)placement.moved=true;
    if(!placement.selectOnTap||placement.moved)placement.point=toImg(e);
  }
  else hover=e.pointerType==="mouse"&&!(V.z>1&&(hand||space))?toImg(e):null;
  draw();
});
function endPointer(e,commit){
  if(!ptrs.delete(e.pointerId))return;
  if(pinch){
    if(ptrs.size===2)pinch=pinchNow();
    else if(!ptrs.size)pinch=null;
    return;
  }
  pan=false;
  const pending=placement;
  placement=null;dragI=-1;
  hover=e.pointerType==="mouse"&&cur&&imgs[cur]&&!(V.z>1&&(hand||space))?toImg(e):null;
  if(commit&&pending&&pending.id===cur&&pending.points===S.frogs[cur]?.points&&pending.image===imgs[cur]){
    const moved=pending.moved||Math.hypot(e.clientX-pending.startX,e.clientY-pending.startY)>=5;
    if(pending.selectOnTap&&!moved){
      nextIdx=pending.index;
      renderSteps();
    }else{
      pending.points[pending.index]=pending.touch?toImg(e):pending.point;
      if(pending.advance&&nextIdx===pending.index)nextIdx=firstEmpty();
      save();renderSteps();renderList();renderAna();
    }
  }
  draw();
}
cv.addEventListener("pointerup",e=>endPointer(e,true));
cv.addEventListener("pointercancel",e=>endPointer(e,false));
cv.addEventListener("lostpointercapture",e=>endPointer(e,false));
cv.addEventListener("wheel",e=>{if(!(e.ctrlKey||e.metaKey)||!cur||!imgs[cur])return;e.preventDefault();const b=cv.getBoundingClientRect();
  zoomAt(V.z*Math.exp(-Math.max(-25,Math.min(25,e.deltaY))*.01),(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)},{passive:false});
$("zIn").onclick=()=>zoomAt(V.z*1.5);$("zOut").onclick=()=>zoomAt(V.z/1.5);$("zPct").onclick=()=>zoomAt(1);$("zHand").onclick=()=>{hand=!hand;zoomUI()};
addEventListener("keydown",e=>{if(deleteDialog.open||e.target.matches("input,textarea,select")||e.ctrlKey||e.metaKey||e.altKey||!cur||!imgs[cur]||!cv.offsetParent)return;
  if(e.key==="+"||e.key==="=")zoomAt(V.z*1.5);else if(e.key==="-")zoomAt(V.z/1.5);else if(e.key==="0")zoomAt(1);
  else if(e.key===" "&&V.z>1&&(space||cv.matches(":hover"))){e.preventDefault();if(!space){space=true;if(dragI<0)hover=null;draw()}}});
addEventListener("keyup",e=>{if(e.key===" "&&space){e.preventDefault();space=false;zoomUI()}});
addEventListener("blur",()=>{if(space){space=false;zoomUI()}});
cv.addEventListener("pointerleave",()=>{hover=null;draw()});
const skipPt=()=>{if(!cur||nextIdx>=NP)return;S.frogs[cur].points[nextIdx]={skip:true};nextIdx=firstEmpty();save();renderAll()};
$("skip").onclick=skipPt;
const undo=()=>{if(!cur)return;const p=S.frogs[cur].points;for(let i=NP-1;i>=0;i--)if(p[i]){p[i]=null;break}nextIdx=firstEmpty();save();renderAll()};
$("undo").onclick=undo;
$("clear").onclick=()=>{if(!cur)return;S.frogs[cur].points=[];nextIdx=0;save();renderAll()};
addEventListener("keydown",e=>{if(deleteDialog.open||e.target.matches("input,textarea"))return;if(e.key==="z"||e.key==="Z"){undo()}if(e.key==="x"||e.key==="X"){skipPt()}if(e.key==="ArrowRight"||e.key==="ArrowLeft")changeSample(e.key==="ArrowRight"?1:-1)});
function parseTable(txt){
  const first=txt.split(/\r?\n/)[0]||"",d=(first.match(/\t/g)||[]).length>=(first.match(/,/g)||[]).length?"\t":",";
  const rows=[];let row=[],f="",q=false;
  for(let i=0;i<txt.length;i++){const c=txt[i];
    if(q){if(c==='"'){if(txt[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&f==="")q=true;else if(c===d){row.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&txt[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f=""}else f+=c}
  if(f!==""||row.length){row.push(f);rows.push(row)}
  return rows.filter(r=>r.some(v=>v.trim()!==""));
}
/* 점수 질문: 빈칸이 아닌 답의 80% 이상이 1~5 정수인 열만. 1~5가 아닌 답은 계산에서 빠져요. */
const toAscii=v=>String(v??"").replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).trim();
function val(v){v=toAscii(v);return/^[1-5](\.0+)?$/.test(v)?Math.round(+v):null}
function isScoreCol(rows,c){const vs=rows.slice(1).map(r=>toAscii(r[c])).filter(Boolean);return vs.length>0&&vs.filter(v=>val(v)!=null).length>=vs.length*.8}
const SKIP_COL=/타임스탬프|timestamp|タイムスタンプ|이메일|e-?mail|メール/i;
/* 질문 제목으로 필터 열 찾기: SURVEY_DIMS 순서대로, 한 열은 한 질문에만 */
function findDims(head){const dc={},used=new Set;SURVEY_DIMS.forEach(D=>{const c=head.findIndex((h,i)=>!used.has(i)&&!SKIP_COL.test(h||"")&&D.q.test(h||""));if(c>=0){dc[D.key]=c;used.add(c)}});return dc}
function normAns(D,v){v=String(v??"").replace(/\s+/g," ").trim();if(!v)return null;const r=(D.values||[]).find(x=>x.m.test(v));return r?r.v:v.slice(0,60)}
/* 표의 열 나누기: 필터 열(dc), 점수 질문 후보(cand), 제목에 [ID]가 있는 점수 열(ided) */
function analyze(rows){const head=rows[0]||[],dc=findDims(head),dcols=new Set(Object.values(dc));
  const cand=head.map((h,c)=>({h,c})).filter(({h,c})=>!dcols.has(c)&&!SKIP_COL.test(h||"")&&isScoreCol(rows,c));
  const ided=cand.map(({h,c})=>{const m=(h||"").match(/\[([^\]]+)\]/);return m?{id:m[1].trim(),c}:null}).filter(Boolean);
  return{dc,cand,ided}}
function aggRows(rows,pairs,src,agg){const dc=findDims(rows[0]||[]);
  pairs.forEach(({id,c})=>{rows.slice(1).forEach(r=>{const x=val(r[c]);if(x==null)return;const d={};
    SURVEY_DIMS.forEach(D=>{if(D.key in dc){const a=normAns(D,r[dc[D.key]]);if(a!=null)d[D.key]=a}});d.sheet=src;
    const key=JSON.stringify(d),g=agg[id]||(agg[id]={sum:0,n:0,gr:{}});g.sum+=x;g.n++;const q=g.gr[key]||(g.gr[key]={d,s:0,n:0});q.s+=x;q.n++})})}
function applyAgg(agg,count){const survey={count,updatedAt:new Date().toISOString()};let n=0;Object.entries(agg).forEach(([id,g])=>{const f=fr(id);f.score=Math.round(g.sum/g.n*100)/100;f.votes=g.n;f.groups={v:2,rows:Object.values(g.gr),survey};n++});return n}
let pending=null;
const sheetMappings=new Map();let lastSheet=0,sheetRequest;
try{
  localStorage.removeItem(KEY+".sheet");
  for(let i=localStorage.length-1;i>=0;i--){
    const key=localStorage.key(i);
    if(key?.startsWith(KEY+".map:"))localStorage.removeItem(key);
  }
}catch(e){}
function clearSheetConnection(){
  sheetRequest?.abort();
  sheetMappings.clear();
  lastSheet=0;
  pending=null;
  for(const id of ["sheetUrl","paste"])$(id).value="";
  for(const id of ["map","smsg","pmsg"])$(id).textContent="";
}
function showMap(rows,cand,key,after,label){const ids=S.order.filter(id=>!id.startsWith("SAMPLE")),sv=sheetMappings.get(key);
  const dv=i=>sv&&sv.length===cand.length?sv[i]:ids[i]||"F"+String(i+1).padStart(2,"0");pending={rows,cand,key,after};
  $("map").innerHTML=`<p style="font-weight:700;margin:14px 0 4px">${esc(t("mapTitle"))}${label?" · "+esc(label):""}</p><p class="mute" style="margin:0 0 8px">${esc(t("mapHint"))}</p><datalist id="idl">${ids.map(i=>`<option value="${esc(i)}">`).join("")}</datalist>`+
    cand.map(({h},i)=>`<div style="display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:8px;align-items:center;margin-bottom:6px"><span class="mute" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(h)}">${i+1}. ${esc(h||"–")}</span><input list="idl" data-mi="${i}" value="${esc(dv(i))}" style="min-height:40px;padding:0 8px"></div>`).join("")+
    `<button id="mapGo" class="pri" style="margin-top:6px">${esc(t("mapGo"))}</button>`;
  $("resultImport").open=true;
  $("map").scrollIntoView({behavior:"smooth",block:"nearest"})}
function importScores(txt){
  const rows=parseTable(txt);if(!rows.length)return 0;$("map").innerHTML="";pending=null;
  const head=rows[0],{cand,ided}=analyze(rows);
  let n=0;
  if(ided.length){const agg={};aggRows(rows,ided,1,agg);n=applyAgg(agg,rows.length-1)}
  else if(rows.length>1&&head.length>2){if(!cand.length)return 0;showMap(rows,cand,null,null);return -1}
  else rows.forEach(r=>{if(r.length<2)return;const id=r[0].trim(),v=parseFloat(r[1]);if(id&&!isNaN(v)){fr(id).score=v;n++}});
  save();renderAll();return n;
}
$("map").addEventListener("click",e=>{if(e.target.id!=="mapGo"||!pending)return;const P=pending,sv=[];
  $("map").querySelectorAll("[data-mi]").forEach(inp=>{sv[+inp.dataset.mi]=inp.value.trim()});pending=null;$("map").innerHTML="";
  if(P.key){sheetMappings.set(P.key,sv);P.after();return}
  const agg={};aggRows(P.rows,sv.map((id,i)=>id?{id,c:P.cand[i].c}:null).filter(Boolean),1,agg);const n=applyAgg(agg,P.rows.length-1);save();renderAll();$("pmsg").textContent=t("imported").replace("{n}",n)});
const report=n=>{$("pmsg").textContent=n>0?t("imported").replace("{n}",n):n<0?"":t("bad")};
$("apply").onclick=()=>report(importScores($("paste").value));
$("csvFile").onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(x=>{$("paste").value=x;report(importScores(x))});e.target.value=""};
const sheetList=()=>$("sheetUrl").value.split(/\s+/).map(x=>x.trim()).filter(x=>/^https?:/.test(x));
async function loadSheet(force){const urls=sheetList();if(!urls.length||!canEdit()||demoMode)return;if(!force&&Date.now()-lastSheet<60000)return;lastSheet=Date.now();
  sheetRequest?.abort();sheetRequest=new AbortController();const {signal}=sheetRequest;
  $("smsg").textContent=t("sheetLoading");$("map").innerHTML="";pending=null;
  const agg={};let count=0;
  for(let i=0;i<urls.length;i++){const u=urls[i],lb=t("sheetN").replace("{i}",i+1);let tx;
    try{const r=await fetch(u,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal});if(!r.ok)throw new Error(r.status);tx=await r.text();if(/^\s*<!doctype|^\s*<html/i.test(tx))throw new Error(t("sheetNotCsv"))}
    catch(e){if(!signal.aborted)$("smsg").textContent=t("sheetErr")+" ("+lb+")";return}
    if(signal.aborted)return;
    const rows=parseTable(tx);if(rows.length<2)continue;
    const {cand,ided}=analyze(rows);let pairs;
    if(ided.length)pairs=ided;
    else{const sv=sheetMappings.get(u);
      if(!cand.length)continue;
      if(!sv||sv.length!==cand.length){showMap(rows,cand,u,()=>loadSheet(true),lb);$("smsg").textContent=t("sheetMap")+" ("+lb+")";return}
      pairs=cand.map(({c},k)=>sv[k]?{id:sv[k],c}:null).filter(Boolean)}
    count+=rows.length-1;
    aggRows(rows,pairs,i+1,agg)}
  const n=applyAgg(agg,count);save();renderAll();
  const tm=new Date().toLocaleTimeString(lang==="ja"?"ja-JP":"ko-KR",{hour:"2-digit",minute:"2-digit"});
  $("smsg").textContent=n?t("sheetOk").replace("{n}",n).replace("{s}",urls.length).replace("{t}",tm):t("bad")}
$("sheetGo").onclick=()=>loadSheet(true);
$("remap").onclick=()=>{sheetList().forEach(u=>sheetMappings.delete(u));loadSheet(true)};
const copy=(id,btn)=>{const v=$(id).value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>{$("msg").textContent=t("copied");btn.textContent=t("copied");setTimeout(()=>btn.textContent=t("copy"),1500)}).catch(()=>{$(id).select()})};
$("copyCsv").onclick=e=>copy("csv",e.target);$("copyJson").onclick=e=>copy("json",e.target);
$("loadJson").onclick=()=>{try{const d=JSON.parse($("json").value);if(!d.frogs||!Array.isArray(d.order))throw 0;d.order.forEach(id=>{const f=fr(id);const n=d.frogs[id]||{};if(Array.isArray(n.points))f.points=n.points;if(n.score!=null)f.score=n.score});save();$("msg").textContent=t("loaded");select(cur&&S.frogs[cur]?cur:S.order[0]||null)}catch(e){$("msg").textContent=t("bad")}};
$("lk").onclick=()=>{lang="ko";try{localStorage.setItem(KEY+".lang",lang)}catch(e){}applyLang()};
$("lj").onclick=()=>{lang="ja";try{localStorage.setItem(KEY+".lang",lang)}catch(e){}applyLang()};
const isDark=()=>{const m=document.documentElement.dataset.theme;return m?m==="dark":matchMedia("(prefers-color-scheme: dark)").matches};
function themeLabel(){const s=isDark()?(lang==="ja"?"ライトモードにする":"라이트 모드로 바꾸기"):(lang==="ja"?"ダークモードにする":"다크 모드로 바꾸기");$("themeBtn").setAttribute("aria-label",s);$("themeBtn").title=s}
$("themeBtn").onclick=()=>{const m=isDark()?"light":"dark";document.documentElement.dataset.theme=m;try{localStorage.setItem(KEY+".theme",m)}catch(e){}themeLabel()};
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",themeLabel);
const ro=new ResizeObserver(()=>fit());ro.observe(st);
addEventListener("resize",fit);
if(previewResults)importScores(prepareDemo());
else cur=S.order[0]||null;
nextIdx=cur?firstEmpty():0;applyLang();route();
applyRole();
if(!previewResults){if(DB){if(canEdit())setSync("saving");pull();setInterval(()=>{pull();if(pend.size)flush()},8000)}else setSync("local")}
}
