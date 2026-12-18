import type { Question } from '../../types/cbt';

export const LANG_PACK_QUESTIONS: Question[] = [
  // =========================================================
  // TOEIC (RC 파트) 신규 20문항 (청해 제외 · RC 읽기 중심)
  // =========================================================
  {
    id: 'toeic-01',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'All regional managers must submit their quarterly sales reports ------ Friday at 5:00 P.M.',
    choices: [
      'by',
      'until',
      'during',
      'while',
    ],
    answerIndex: 0,
    explanation:
      '마감 시한("금요일 오후 5시까지" 완료해야 함)을 나타낼 때는 완료 시점 전치사 `by`를 사용합니다.',
    choiceExplanations: [
      '`by + 시점`은 기한 내에 행동이나 제출이 완료되어야 하는 마감 시점을 나타냅니다.',
      '`until`은 상태나 동작이 그 시점까지 계속 이어짐을 뜻하므로 마감 제출에는 `by`가 자연스럽습니다.',
      '`during` 뒤에는 특정 기간 명사(예: during the meeting)가 오며 특정 시각에는 쓰지 않습니다.',
      '`while`은 접속사로 뒤에 주어+동사 절이 와야 합니다.',
    ],
  },
  {
    id: 'toeic-02',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'Ms. Park’s proposal was ------ approved by the executive board after a brief review.',
    choices: [
      'unanimously',
      'unanimous',
      'unanimity',
      'unanimouslyly',
    ],
    answerIndex: 0,
    explanation:
      '수동태 동사 `was approved`를 꾸미는 자리이므로 부사 형태인 `unanimously`(만장일치로)가 알맞습니다.',
    choiceExplanations: [
      '`unanimously`는 동사 `approved`를 수식하는 부사로 문법·문맥상 모두 정확합니다.',
      '`unanimous`는 형용사로 명사를 수식할 때 사용합니다.',
      '`unanimity`는 명사형이므로 동사 수식 위치에 맞지 않습니다.',
      '존재하지 않는 철자 오답입니다.',
    ],
  },
  {
    id: 'toeic-03',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'If the shipment ------ delayed any further, we will notify the client immediately.',
    choices: [
      'is',
      'will be',
      'was being',
      'has been',
    ],
    answerIndex: 0,
    explanation:
      '시간·조건 부사절(`If ...`)에서는 미래 일을 나타내더라도 현재시제 `is`를 씁니다.',
    choiceExplanations: [
      '조건절 `If` 안에서는 미래 대신 현재시제 `is`를 사용하는 것이 영어 문법 규칙입니다.',
      '조건절 내에서 미래 의미를 나타낼 때 `will be`를 쓰지 않습니다.',
      '주절이 미래(`will notify`)이므로 조건절도 현재시제 `is`로 호응시키는 것이 자연스럽습니다.',
      '단순 가정·예정 조건이므로 현재시제 `is`가 가장 적절합니다.',
    ],
  },
  {
    id: 'toeic-04',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'Customers are requested to ------ their contact details before finalizing the reservation.',
    choices: [
      'confirm',
      'confirms',
      'confirmed',
      'confirming',
    ],
    answerIndex: 0,
    explanation:
      '`to + 동사원형` 부정사 자리이므로 원형 `confirm`(확인하다)이 들어갑니다.',
    choiceExplanations: [
      '`requested to` 뒤에는 동사원형 `confirm`이 와야 합니다.',
      '부정사 `to` 뒤에는 단수 동사 `-s`형을 쓰지 않습니다.',
      '과거/분사형 `confirmed`는 동사원형 자리와 맞지 않습니다.',
      '동명사/현재분사형 `confirming`은 `to` 부정사 자리에 어울리지 않습니다.',
    ],
  },
  {
    id: 'toeic-05',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'The new software update significantly reduces ------ time when exporting large spreadsheets.',
    choices: [
      'process',
      'processing',
      'processed',
      'processes',
    ],
    answerIndex: 1,
    explanation:
      '명사 `time` 앞에 복합명사/동명사 수식어 형태로 "처리 시간"을 뜻하는 `processing time`이 쓰입니다.',
    choiceExplanations: [
      '단독 `process time`보다 "처리 시간"을 뜻하는 `processing time`이 정형 표현입니다.',
      '`processing time`(처리 시간)은 IT·사무 영어에서 자주 쓰이는 자연스러운 표현입니다.',
      '`processed`는 과거분사로 "가공된"이라는 의미입니다.',
      '복수형 `processes`는 명사 `time` 앞 수식어로 맞지 않습니다.',
    ],
  },
  {
    id: 'toeic-06',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: '------ its high initial cost, solar energy has become cost-effective over the long term.',
    choices: [
      'Despite',
      'Although',
      'Even though',
      'Unless',
    ],
    answerIndex: 0,
    explanation:
      '뒤에 절(주어+동사)이 아니라 명사구(`its high initial cost`)가 왔으므로 전치사 `Despite`(에도 불구하고)를 선택합니다.',
    choiceExplanations: [
      '`Despite`는 명사구를 이끄는 전치사로 "높은 초기 비용에도 불구하고"라는 문맥에 맞습니다.',
      '`Although`는 접속사이므로 뒤에 절이 와야 합니다.',
      '`Even though` 역시 접속사이므로 명사구 앞에는 쓸 수 없습니다.',
      '`Unless`는 조건 접속사("하지 않는 한")로 양보 문맥과 맞지 않습니다.',
    ],
  },
  {
    id: 'toeic-07',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'Please contact the IT help desk if you encounter any ------ with your workstation.',
    choices: [
      'difficulties',
      'difficult',
      'difficultly',
      'difficulty',
    ],
    answerIndex: 0,
    explanation:
      '`any` 뒤에는 가산명사 복수형 `difficulties` 또는 불가산 단수형 `difficulty`가 올 수 있으며, 업무상 겪는 여러 문제·어려움을 가리킬 때 `difficulties`가 자연스럽습니다.',
    choiceExplanations: [
      '`encounter difficulties`(어려움·문제를 겪다)는 비즈니스 영어에서 매우 흔한 복수 명사 표현입니다.',
      '`difficult`는 형용사이므로 목적어 명사 자리에 단독으로 올 수 없습니다.',
      '`difficultly`는 부사입니다.',
      '단수 `difficulty`도 가능하나 일반적 문제 상황에서는 `difficulties`가 더 자연스럽습니다.',
    ],
  },
  {
    id: 'toeic-08',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'The marketing team has ------ launched a campaign targeting young professionals.',
    choices: [
      'recently',
      'recent',
      'recency',
      'recentlyly',
    ],
    answerIndex: 0,
    explanation:
      '현재완료 `has launched` 사이에 들어가 시점을 나타내는 부사 `recently`(최근에)가 알맞습니다.',
    choiceExplanations: [
      '`recently`는 현재완료 시제와 잘 어울리는 대표 부사입니다.',
      '`recent`는 형용사입니다.',
      '`recency`는 명사입니다.',
      '철자 오답입니다.',
    ],
  },
  {
    id: 'toeic-09',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'Mr. Chen asked ------ we could reschedule the budget meeting to Thursday morning.',
    choices: [
      'whether',
      'what',
      'whom',
      'whose',
    ],
    answerIndex: 0,
    explanation:
      '목요일 오전으로 일정을 옮길 수 있는지("인지 아닌지") 묻는 간접의문문이므로 `whether`가 가장 자연스럽습니다.',
    choiceExplanations: [
      '`whether`는 "~인지 아닌지"라는 뜻으로 가능 여부를 묻는 간접의문문을 이끕니다.',
      '`what`은 사물·내용을 묻는 대명사/의문사입니다.',
      '`whom`은 사람을 묻는 목적격 관계대명사/의문대명사입니다.',
      '`whose`는 소유격을 나타냅니다.',
    ],
  },
  {
    id: 'toeic-10',
    certId: 'toeic',
    subject: 'Part 5 어휘·문법',
    body: 'Employees are entitled ------ two paid personal days per calendar year.',
    choices: [
      'to',
      'for',
      'with',
      'at',
    ],
    answerIndex: 0,
    explanation:
      '`be entitled to + 명사`는 "~할 자격/권리가 있다"는 고정 숙어입니다.',
    choiceExplanations: [
      '`be entitled to`가 "~에 대한 권리·자격이 있다"는 정확한 전치사 호응입니다.',
      '`entitled for`는 표준 표현이 아닙니다.',
      '`entitled with`는 쓰지 않습니다.',
      '`entitled at`은 맞지 않습니다.',
    ],
  },
  {
    id: 'toeic-11',
    certId: 'toeic',
    subject: 'Part 6 장문 빈칸',
    body: '[공지문 발췌]\n"Starting next month, all visitors to the research facility must register at the front desk and wear a temporary badge at all times. Visitors ------ accompanied by a staff member may not enter restricted laboratories."',
    choices: [
      'not',
      'no',
      'none',
      'neither',
    ],
    answerIndex: 0,
    explanation:
      '분사구문 `accompanied by a staff member`를 부정하는 위치이므로 부사 `not`이 들어가 "직원 동반이 없는 방문객은"이라는 의미가 됩니다.',
    choiceExplanations: [
      '분사 `accompanied` 앞을 부정할 때는 `not accompanied`가 맞습니다.',
      '`no`는 명사 앞 한정사이므로 분사 앞에 바로 쓰지 않습니다.',
      '`none`은 대명사로 단독 쓰임이 중심입니다.',
      '`neither`는 둘 다 아님을 나타낼 때 쓰입니다.',
    ],
  },
  {
    id: 'toeic-12',
    certId: 'toeic',
    subject: 'Part 6 장문 빈칸',
    body: '[공지문 발췌]\n"These security measures are designed to protect sensitive equipment and ensure a safe working environment. ------, we appreciate your cooperation in keeping our facility secure."',
    choices: [
      'Therefore',
      'Otherwise',
      'Meanwhile',
      'Instead',
    ],
    answerIndex: 0,
    explanation:
      '보안 조치의 목적을 설명한 뒤 그에 따른 당부·감사를 잇는 인과 접속부사 `Therefore`(따라서)가 자연스럽습니다.',
    choiceExplanations: [
      '앞 문장의 목적에 이어 결론·요청으로 자연스럽게 연결하는 `Therefore`가 적절합니다.',
      '`Otherwise`는 "그렇지 않으면"이라는 역조건·대안 상황입니다.',
      '`Meanwhile`은 "그동안에(동시 진행)"를 뜻합니다.',
      '`Instead`는 "그 대신에"라는 대체 관계를 나타냅니다.',
    ],
  },
  {
    id: 'toeic-13',
    certId: 'toeic',
    subject: 'Part 6 장문 빈칸',
    body: '[이메일 발췌]\n"Thank you for your inquiry regarding our annual conference. Early-bird registration rates are available through April 15, ------ a 20 percent discount off the standard fee."',
    choices: [
      'offering',
      'offer',
      'offered',
      'offers',
    ],
    answerIndex: 0,
    explanation:
      '앞 절 전체(4월 15일까지 조기 등록 할인 제공)가 "20% 할인을 제공하는" 부가적 결과를 나타내는 분사구문 자리이므로 현재분사 `offering`이 알맞습니다.',
    choiceExplanations: [
      '앞 내용의 결과를 능동으로 부연 설명하는 현재분사구문 `offering ...`이 자연스럽습니다.',
      '쉼표 뒤에 접속사 없이 정동사 원형 `offer`가 바로 올 수 없습니다.',
      '조기 등록 요금이 할인을 "제공받는" 수동 의미가 아니라 할인 혜택을 주는 능동 의미입니다.',
      '접속사 없이 정동사 `offers`를 연결할 수 없습니다.',
    ],
  },
  {
    id: 'toeic-14',
    certId: 'toeic',
    subject: 'Part 6 장문 빈칸',
    body: '[이메일 발췌]\n"Group bookings of five or more attendees from the same organization qualify for an additional group rate. ------, please reply to this message with your preferred session track."',
    choices: [
      'To get started',
      'By contrast',
      'On the contrary',
      'As a result',
    ],
    answerIndex: 0,
    explanation:
      '등록 절차 안내로 넘어가며 "시작하려면 이 메일에 희망 세션 트랙을 적어 회신해 달라"는 흐름이므로 `To get started`가 자연스럽습니다.',
    choiceExplanations: [
      '실행 절차를 안내하기 시작할 때 `To get started`가 가장 자연스럽습니다.',
      '`By contrast`는 대조를 나타낼 때 씁니다.',
      '`On the contrary`는 앞선 진술과 정반대임을 강조할 때 씁니다.',
      '`As a result`는 앞 문장의 결과임을 나타낼 때 씁니다.',
    ],
  },
  {
    id: 'toeic-15',
    certId: 'toeic',
    subject: 'Part 6 장문 빈칸',
    body: '[안내문 발췌]\n"Our downtown branch will undergo scheduled HVAC maintenance this Sunday from 8:00 A.M. to 2:00 P.M. During this window, air conditioning will be temporarily ------."',
    choices: [
      'unavailable',
      'unable',
      'unwilling',
      'unnecessary',
    ],
    answerIndex: 0,
    explanation:
      '점검 시간 동안 에어컨 서비스를 "이용할 수 없는" 상태이므로 사물·서비스에 쓰는 형용사 `unavailable`이 정확합니다.',
    choiceExplanations: [
      '`unavailable`은 시설·서비스·제품 등을 이용할 수 없을 때 쓰는 가장 알맞은 단어입니다.',
      '`unable`은 주로 사람이 "~할 수 없는" 상태일 때 쓰며 뒤에 `to` 부정사가 옵니다.',
      '`unwilling`은 "마음이 내키지 않는"이라는 사람의 의지 표현입니다.',
      '`unnecessary`는 "불필요한"이라는 뜻으로 점검 중 이용 불가 맥락과 다릅니다.',
    ],
  },
  {
    id: 'toeic-16',
    certId: 'toeic',
    subject: 'Part 7 독해',
    body: '[안내문]\n"Metro Transit will adjust weekday express train intervals starting Monday, June 2. Morning peak trains will run every 6 minutes instead of 8 minutes, while midday trains will operate every 12 minutes. Paper commuter passes remain valid until July 31."\n\nWhat change takes effect on June 2?',
    choices: [
      'Morning peak trains will arrive more frequently.',
      'Paper commuter passes will expire immediately.',
      'Midday service will be suspended on weekdays.',
      'Express trains will stop running on Mondays.',
    ],
    answerIndex: 0,
    explanation:
      '지문에 "Morning peak trains will run every 6 minutes instead of 8 minutes"(출근 시간대 열차가 기존 8분 간격 대신 6분 간격으로 운행)라고 되어 있으므로 배차 간격이 줄어 더 자주 옵니다.',
    choiceExplanations: [
      '8분 간격에서 6분 간격으로 줄어들므로 출근 시간대 열차가 더 자주 운행됩니다.',
      '종이 정기권은 7월 31일까지 유효하다고 명시되어 있습니다.',
      '낮 시간대 열차는 12분 간격으로 운행되며 중단된다는 언급은 없습니다.',
      '월요일부터 새 시간표가 시작된다고 했을 뿐 운행 중단 사실은 없습니다.',
    ],
  },
  {
    id: 'toeic-17',
    certId: 'toeic',
    subject: 'Part 7 독해',
    body: '[메모]\n"Hi Hana, the printer on the 3rd floor is out of toner again. I put in a supply request this morning, so please use the color copier near the conference room if you need urgent handouts printed before noon."\n\nWhat is Hana advised to do if she needs urgent handouts before noon?',
    choices: [
      'Use the copier near the conference room',
      'Replace the 3rd-floor toner cartridge herself',
      'Wait until afternoon to print the handouts',
      'Cancel the afternoon meeting',
    ],
    answerIndex: 0,
    explanation:
      '지문에서 "please use the color copier near the conference room if you need urgent handouts printed before noon"이라고 안내하고 있습니다.',
    choiceExplanations: [
      '회의실 근처 컬러 복사기를 이용하라고 안내되어 있습니다.',
      '토너 교체 요청을 넣었다고 했을 뿐 하나에게 직접 교체하라고 하지는 않았습니다.',
      '정오 전 긴급 유인물 출력을 위해 회의실 근처 복사기 이용을 권고했습니다.',
      '회의 취소와는 관련이 없습니다.',
    ],
  },
  {
    id: 'toeic-18',
    certId: 'toeic',
    subject: 'Part 7 독해',
    body: '[공지]\n"Thank you for choosing Harbor Cloud Storage. Your free plan includes 15 GB of storage. Because your account is currently at 95% capacity, new files will stop syncing once you exceed 15 GB unless you upgrade your plan or remove unneeded files."\n\nWhy might new files stop syncing in the near future?',
    choices: [
      'The account is close to reaching its 15 GB storage limit.',
      'Harbor Cloud Storage is shutting down its free plan.',
      'The user’s password has expired.',
      'Syncing is disabled on weekends.',
    ],
    answerIndex: 0,
    explanation:
      '현재 15GB 한도의 95%를 사용 중이므로 15GB를 초과하면 새 파일 동기화가 멈출 수 있다고 설명하고 있습니다.',
    choiceExplanations: [
      '15GB 용량의 95%에 도달해 초과 시 동기화가 중단될 수 있기 때문입니다.',
      '무료 요금제 종료에 대한 언급은 지문에 없습니다.',
      '비밀번호 만료와는 무관합니다.',
      '주말 동기화 비활성화에 대한 내용은 없습니다.',
    ],
  },
  {
    id: 'toeic-19',
    certId: 'toeic',
    subject: 'Part 7 독해',
    body: '[후기 요약]\n"I ordered the ergonomic desk chair on Tuesday and received it on Thursday—two days faster than estimated. Assembly took about 20 minutes with the included hex key, and the lumbar support is firm without feeling rigid."\n\nWhat did the reviewer find positive about the chair?',
    choices: [
      'Fast delivery and straightforward assembly',
      'Free lifetime repairs',
      'Zero assembly required',
      'A lower price than advertised',
    ],
    answerIndex: 0,
    explanation:
      '예상보다 이틀 빠른 배송(two days faster than estimated)과 동봉된 육각 렌치로 약 20분 만에 끝난 조립 및 허리 지지감을 긍정적으로 평가했습니다.',
    choiceExplanations: [
      '예상보다 빠른 배송과 20분 정도 걸린 간편한 조립·지지감을 좋게 평가했습니다.',
      '평생 무상 수리에 대한 언급은 없습니다.',
      '약 20분간 직접 조립했다고 언급했습니다.',
      '광고 가격보다 낮았다는 내용은 없습니다.',
    ],
  },
  {
    id: 'toeic-20',
    certId: 'toeic',
    subject: 'Part 7 독해',
    body: '[사내 안내]\n"All expense reimbursement requests for October business travel must be submitted through the finance portal by November 5. Receipts must clearly show the date, vendor name, and total amount. Requests submitted after the deadline will be carried over to the next pay cycle."\n\nWhat happens if a request is submitted after November 5?',
    choices: [
      'Payment will be delayed to the next pay cycle.',
      'The request will be automatically rejected forever.',
      'The employee must pay a late fee.',
      'Receipts will no longer be required.',
    ],
    answerIndex: 0,
    explanation:
      '마감일(11월 5일) 이후 제출된 건은 다음 급여 지급 주기로 이월된다고 명시되어 있습니다.',
    choiceExplanations: [
      '마감 이후 제출 시 다음 급여 주기로 넘어가 지급이 늦춰집니다.',
      '영구 거절된다는 내용은 없습니다.',
      '연체료 부과에 대한 언급은 없습니다.',
      '영수증 제출 요건은 면제되지 않습니다.',
    ],
  },

  // =========================================================
  // JLPT N3 신규 20문항 (청해 제외 · 문자·어휘 / 문법 / 독해)
  // =========================================================
  {
    id: 'jlptn3-01',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文の「準備」の正しい読み方はどれですか。\n\n旅行の**準備**を始めた。',
    choices: [
      'じゅんび',
      'じゅんぴ',
      'じゅうび',
      'しゅんび',
    ],
    answerIndex: 0,
    explanation:
      '「準備」는 `じゅんび`(준비)로 읽습니다.',
    choiceExplanations: [
      '「準備」의 정식 발음은 `じゅんび`입니다.',
      '「備」의 유성음화(ん+び)가 반영되지 않은 오답입니다.',
      '장음(`ゅう`)이 들어가는 말이 아닙니다.',
      '첫 음절은 `じゅ`가 맞습니다.',
    ],
  },
  {
    id: 'jlptn3-02',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文の「急ぐ」の正しい読み方はどれですか。\n\n電車に間に合うように**急ぐ**。',
    choices: [
      'いそぐ',
      'きゅうぐ',
      'はやく',
      'あせる',
    ],
    answerIndex: 0,
    explanation:
      '「急ぐ」는 `いそぐ`(서두르다)로 읽습니다.',
    choiceExplanations: [
      '「急ぐ」의 동사 읽기는 `いそぐ`입니다.',
      '음독 조합으로 잘못 읽은 오답입니다.',
      '「早い/速い」의 훈독(`はやい`의 부사형)과 혼동한 것입니다.',
      '「焦る(あせる)」은 조급해하다는 뜻의 다른 단어입니다.',
    ],
  },
  {
    id: 'jlptn3-03',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文の「説明」の正しい読み方はどれですか。\n\nルールをわかりやすく**説明**した。',
    choices: [
      'せつめい',
      'とつめい',
      'せつみょう',
      'じつめい',
    ],
    answerIndex: 0,
    explanation:
      '「説明」은 `せつめい`(설명)로 읽습니다.',
    choiceExplanations: [
      '「説明」의 정식 읽기는 `せつめい`입니다.',
      '첫 글자 「説」은 `せつ`로 읽습니다.',
      '「明」은 `めい`로 읽습니다.',
      '「実」이 아니라 「説」입니다.',
    ],
  },
  {
    id: 'jlptn3-04',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文のひらがなを漢字に直すとき、最も適当なものはどれですか。\n\n明日の会議の**じかん**を確認してください。',
    choices: [
      '時間',
      '時計',
      '時期',
      '時代',
    ],
    answerIndex: 0,
    explanation:
      '「じかん」(시간)은 「時間」으로 씁니다.',
    choiceExplanations: [
      '「時間(じかん)」이 "시간"을 뜻하는 정확한 한자 표기입니다.',
      '「時計(とけい)」는 시계를 뜻합니다.',
      '「時期(じき)」는 시기·계절적 때를 뜻합니다.',
      '「時代(じだい)」는 시대를 뜻합니다.',
    ],
  },
  {
    id: 'jlptn3-05',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文のひらがなを漢字に直すとき、最も適当なものはどれですか。\n\n荷物を**はこぶ**のを手伝った。',
    choices: [
      '運ぶ',
      '選ぶ',
      '並ぶ',
      '遊ぶ',
    ],
    answerIndex: 0,
    explanation:
      '「はこぶ」(옮기다·운반하다)는 「運ぶ」로 씁니다.',
    choiceExplanations: [
      '「運ぶ(はこぶ)」가 짐을 나르다·옮기다라는 뜻입니다.',
      '「選ぶ(えらぶ)」는 고르다·선택하다는 뜻입니다.',
      '「並ぶ(ならぶ)」는 줄을 서다·나란히 놓이다는 뜻입니다.',
      '「遊ぶ(あそぶ)」는 놀다라는 뜻입니다.',
    ],
  },
  {
    id: 'jlptn3-06',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文の（ ）に入る最もよい言葉を一つ選んでください。\n\nバスがなかなか来なくて、（ ）しまった。',
    choices: [
      '困って',
      '喜んで',
      '忘れて',
      '眠って',
    ],
    answerIndex: 0,
    explanation:
      '버스가 좀처럼 오지 않아 난처해졌다는 문맥이므로 「困って(こまって)」가 자연스럽습니다.',
    choiceExplanations: [
      '「困って(곤란해해서)」가 버스가 안 와서 난처한 상황에 잘 맞습니다.',
      '「喜んで(기뻐해서)」는 문맥과 반대입니다.',
      '「忘れて(잊어버려서)」는 버스 지연 상황과 맞지 않습니다.',
      '「眠って(잠들어서)」는 문맥에 맞지 않습니다.',
    ],
  },
  {
    id: 'jlptn3-07',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文の（ ）に入る最もよい言葉を一つ選んでください。\n\nこの店は値段が安い（ ）、味もいい。',
    choices: [
      'うえに',
      'ために',
      'わりに',
      'うちに',
    ],
    answerIndex: 0,
    explanation:
      '「〜うえに」(게다가·더욱이)는 긍정적·부정적 요소를 덧붙여 강조할 때 쓰므로 "가격이 쌀 뿐 아니라 맛도 좋다"는 뜻이 됩니다.',
    choiceExplanations: [
      '「〜うえに」는 "게다가/뿐만 아니라"로 장점을 덧붙이는 데 자연스럽습니다.',
      '「〜ために」는 목적이나 원인을 나타냅니다.',
      '「〜わりに」는 "~에 비해서는(의외로)"라는 대조를 나타냅니다.',
      '「〜うちに」는 "~하는 동안에(상태가 바뀌기 전에)"를 나타냅니다.',
    ],
  },
  {
    id: 'jlptn3-08',
    certId: 'jlptn3',
    subject: '언어지식(문자·어휘)',
    body: '次の文の（ ）に入る最もよい言葉を一つ選んでください。\n\n雨が降ってきたので、洗濯物を（ ）入れた。',
    choices: [
      '取り',
      '出し',
      '捨て',
      '開け',
    ],
    answerIndex: 0,
    explanation:
      '밖에 널어둔 빨래를 안으로 거두어 들일 때는 「取り入れる(とりいれる)」 표현을 씁니다.',
    choiceExplanations: [
      '「取り入れる」는 밖에 둔 물건을 안으로 들여놓는 표현으로 빨래를 거둘 때 씁니다.',
      '「出し入れる」는 자연스러운 조합이 아닙니다.',
      '「捨て入れる」는 쓰지 않습니다.',
      '「開け入れる」는 문맥에 맞지 않습니다.',
    ],
  },
  {
    id: 'jlptn3-09',
    certId: 'jlptn3',
    subject: '언어지식(문법)',
    body: '次の文の（ ）に入る最もよいものを一つ選んでください。\n\n日本語の新聞を少しずつ読める（ ）なった。',
    choices: [
      'ように',
      'ことに',
      'そうに',
      'ようにて',
    ],
    answerIndex: 0,
    explanation:
      '가능형 동사(読める) 뒤에 「ようになる」가 결합하면 "할 수 있게 되다"라는 능력·상태의 변화를 나타냅니다.',
    choiceExplanations: [
      '가능형 + 「ようになる」는 "~할 수 있게 되다"를 나타내는 핵심 N3 문법입니다.',
      '「ことになる」는 결정·규정 등을 나타낼 때 쓰며 가능형과 결합하는 자연스러운 형태가 아닙니다.',
      '「そうに」는 양태(모습) 표현입니다.',
      '「ようにて」는 문법적으로 성립하지 않습니다.',
    ],
  },
  {
    id: 'jlptn3-10',
    certId: 'jlptn3',
    subject: '언어지식(문법)',
    body: '次の文の（ ）に入る最もよいものを一つ選んでください。\n\n明日はテストがあるから、今夜は早く寝る（ ）。',
    choices: [
      'つもりだ',
      'ばかりだ',
      'ところだ',
      'わけがない',
    ],
    answerIndex: 0,
    explanation:
      '화자의 계획이나 의지를 나타낼 때는 동사 기본형 + 「つもりだ」("~할 생각이다")를 사용합니다.',
    choiceExplanations: [
      '「寝るつもりだ」는 "일찍 잘 생각이다"라는 의도를 명확히 나타냅니다.',
      '「ばかりだ」는 "~한 직후다" 또는 "~뿐이다"를 뜻합니다.',
      '「ところだ」는 방금/막/직전이라는 시점 표현입니다.',
      '「わけがない」는 "~할 리가 없다"라는 강한 부정 추측입니다.',
    ],
  },
  {
    id: 'jlptn3-11',
    certId: 'jlptn3',
    subject: '언어지식(문법)',
    body: '次の文の（ ）に入る最もよいものを一つ選んでください。\n\n先生に質問し（ ）、教室を出た。',
    choices: [
      'てから',
      'ながら',
      'ても',
      'たり',
    ],
    answerIndex: 0,
    explanation:
      '앞 동작(질문하기)을 마친 뒤에 다음 동작(교실 나가기)을 이어서 할 때는 「てから」("~하고 나서")가 알맞습니다.',
    choiceExplanations: [
      '「〜てから」는 앞 행동이 끝난 뒤 순차적으로 다음 행동을 할 때 씁니다.',
      '「〜ながら」는 두 가지 동작을 동시에 할 때 씁니다.',
      '「〜ても」는 양보("~하더라도")를 나타냅니다.',
      '「〜たり」는 대표 사례를 나열할 때 씁니다.',
    ],
  },
  {
    id: 'jlptn3-12',
    certId: 'jlptn3',
    subject: '언어지식(문법)',
    body: '次の文の（ ）に入る最もよいものを一つ選んでください。\n\nこの薬は食後に飲ま（ ）なりません。',
    choices: [
      'なければ',
      'なくても',
      'ないで',
      'ずに',
    ],
    answerIndex: 0,
    explanation:
      '「〜なければならない」는 "~해야 한다"라는 의무 표현이므로 「飲まなければなりません」이 맞습니다.',
    choiceExplanations: [
      '「飲まなければなりません」은 "식후에 먹어야 합니다"라는 의무 표현입니다.',
      '「なくてもいい」는 "안 해도 된다"는 허가·불필요 표현입니다.',
      '「ないで」는 "~하지 않고"라는 부대 상황을 나타냅니다.',
      '「ずに」는 "~하지 않고"의 문어적 표현입니다.',
    ],
  },
  {
    id: 'jlptn3-13',
    certId: 'jlptn3',
    subject: '언어지식(문법)',
    body: '次の文の（ ）に入る最もよいものを一つ選んでください。\n\n外は暗そうだ。雨が降り（ ）。',
    choices: [
      'そうだ',
      'らしいだ',
      'ようだだ',
      'べきだ',
    ],
    answerIndex: 0,
    explanation:
      '동사 연용형(`降り`) 뒤에 붙어 "비가 올 것 같다"는 직전 상황·징후 추측을 나타내는 「〜そうだ」(양태)가 적절합니다.',
    choiceExplanations: [
      '동사 ます형 어간 `降り` + `そうだ`는 "비가 내릴 것 같다"는 자연스러운 양태 표현입니다.',
      '`らしい`는 형용사처럼 활용하므로 `らしいだ`라고 쓰지 않습니다.',
      '`ようだ`는 명사·나형용사 뒤에는 `のようだ`, 동사 뒤에는 보통형 뒤에 붙습니다.',
      '`べきだ`는 당위("~해야 마땅하다") 표현입니다.',
    ],
  },
  {
    id: 'jlptn3-14',
    certId: 'jlptn3',
    subject: '언어지식(문법)',
    body: '次の文の（ ）に入る最もよいものを一つ選んでください。\n\n忙しい（ ）、手伝ってくれてありがとう。',
    choices: [
      'のに',
      'ので',
      'から',
      'と',
    ],
    answerIndex: 0,
    explanation:
      '"바쁜데도(불구하고) 도와줘서 고맙다"라는 의외성·역접 문맥이므로 「のに」가 자연스럽습니다.',
    choiceExplanations: [
      '「のに」는 앞 사실에 반하는 감정이나 의외성("바쁜데도")을 나타낼 때 잘 어울립니다.',
      '「ので」는 객관적 이유·원인을 나타냅니다.',
      '「から」는 주관적 이유·근거를 나타냅니다.',
      '「と」는 자연적 결과나 조건을 나타냅니다.',
    ],
  },
  {
    id: 'jlptn3-15',
    certId: 'jlptn3',
    subject: '언어지식(문법)',
    body: '次の文の（ ）に入る最もよいものを一つ選んでください。\n\n田中さんは先週、部長にほめ（ ）。',
    choices: [
      'られた',
      'させた',
      'てみた',
      'ておいた',
    ],
    answerIndex: 0,
    explanation:
      '부장이 다나카 씨를 칭찬했고, 다나카 씨 입장에서 칭찬을 "받은" 수동 문장이므로 수동형 「ほめられた」가 알맞습니다.',
    choiceExplanations: [
      '「ほめられた」는 수동형으로 "칭찬을 들었다/받았다"는 뜻입니다.',
      '「させた」는 사역형으로 남에게 시켰다는 뜻입니다.',
      '「てみた」는 시험 삼아 해보다라는 뜻입니다.',
      '「ておいた」는 미리 해 두다라는 뜻입니다.',
    ],
  },
  {
    id: 'jlptn3-16',
    certId: 'jlptn3',
    subject: '독해',
    body: '次の文章を読んで、質問に答えてください。\n\n「わたしの町には小さな図書館がある。平日は夜8時まで開いているので、仕事が終わってから寄ることができる。静かで落ち着くので、よく利用している。」\n\nこの人が図書館をよく利用する理由は何ですか。',
    choices: [
      '夜8時まで開いていて、静かで落ち着くから',
      '駅からとても近くて、カフェがあるから',
      '本を100冊まで借りられるから',
      '日曜日だけ特別に開いているから',
    ],
    answerIndex: 0,
    explanation:
      '본문에 "平日は夜8時まで開いているので、仕事が終わってから寄ることができる。静かで落ち着くので、よく利用している"이라고 나와 있습니다.',
    choiceExplanations: [
      '평일 밤 8시까지 열려 퇴근 후 들를 수 있고, 조용하고 차분하기 때문이라고 했습니다.',
      '역 거리나 카페에 대한 언급은 본문에 없습니다.',
      '대출 권수에 대한 내용은 없습니다.',
      '일요일 특별 개관 언급은 없습니다.',
    ],
  },
  {
    id: 'jlptn3-17',
    certId: 'jlptn3',
    subject: '독해',
    body: '次の文章を読んで、質問に答えてください。\n\n「最近、朝ごはんを食べない人が増えている。しかし、朝ごはんを食べると頭がはっきりして、午前の仕事や勉強に集中しやすくなると言われている。」\n\n文章の内容に合っているものはどれですか。',
    choices: [
      '朝ごはんを食べると、午前の集中に役立ちやすい。',
      '朝ごはんを食べない方が、勉強に集中しやすい。',
      '最近は朝ごはんを食べる人がとても増えている。',
      '朝ごはんは夜に食べた方が効果が高い。',
    ],
    answerIndex: 0,
    explanation:
      '아침밥을 먹으면 머리가 맑아져 오전 일이나 공부에 집중하기 쉬워진다고 설명하고 있습니다.',
    choiceExplanations: [
      '아침 식사가 오전의 집중에 도움이 된다는 본문 내용과 일치합니다.',
      '본문과 반대되는 내용입니다.',
      '본문에는 아침을 먹지 않는 사람이 늘고 있다고 되어 있습니다.',
      '밤에 먹으라는 내용은 본문에 없습니다.',
    ],
  },
  {
    id: 'jlptn3-18',
    certId: 'jlptn3',
    subject: '독해',
    body: '次の案内を読んで、質問に答えてください。\n\n「市民プール利用案内\n開場時間：9:00〜21:00\n休館日：毎週月曜日（月曜日が祝日の場合は翌日）\n※水泳帽を必ず着用してください。」\n\n月曜日が祝日だった場合、休館日はいつになりますか。',
    choices: [
      '火曜日',
      '月曜日',
      '日曜日',
      '水曜日',
    ],
    answerIndex: 0,
    explanation:
      '「毎週月曜日（月曜日が祝日の場合は翌日）」이라고 명시되어 있으므로 월요일이 공휴일이면 다음 날인 화요일이 휴관일이 됩니다.',
    choiceExplanations: [
      '월요일이 공휴일일 때 그다음 날인 화요일이 휴관일입니다.',
      '공휴일인 월요일은 휴관일에서 제외되고 다음 날로 밀립니다.',
      '일요일은 휴관일이 아닙니다.',
      '월요일 다음 날은 화요일입니다.',
    ],
  },
  {
    id: 'jlptn3-19',
    certId: 'jlptn3',
    subject: '독해',
    body: '次の文章を読んで、質問に答えてください。\n\n「オンライン会議は移動時間がかからないという利点がある。一方で、通信が不安定だと話が途中で切れることもあるため、大事な打ち合わせは対面で行うことも多い。」\n\nオンライン会議の短所として挙げられているものはどれですか。',
    choices: [
      '通信が不安定だと話が途中で切れることがあること',
      '必ず海外とつながなければならないこと',
      '会議の時間が10分に制限されていること',
      '資料を紙で印刷しないと使えないこと',
    ],
    answerIndex: 0,
    explanation:
      '통신이 불안정하면 말이 도중에 끊길 수 있다는 점이 온라인 회의의 단점으로 언급되어 있습니다.',
    choiceExplanations: [
      '통신 불안정으로 대화가 끊길 수 있다는 점이 본문에 명시된 단점입니다.',
      '해외 연결 의무에 대한 언급은 없습니다.',
      '10분 제한에 대한 내용은 없습니다.',
      '종이 인쇄 의무에 대한 언급은 없습니다.',
    ],
  },
  {
    id: 'jlptn3-20',
    certId: 'jlptn3',
    subject: '독해',
    body: '次のメモを読んで、質問に答えてください。\n\n「佐藤さんへ\n今日の15時の打ち合わせは、会議室Bからオンラインに変更になりました。URLはメールで送りましたので、確認をお願いします。鈴木」\n\n今日の15時の打ち合わせはどうなりましたか。',
    choices: [
      '会議室Bではなくオンラインに変更になった',
      '中止になって来週に延びた',
      '時間が17時に変更になった',
      '佐藤さんが司会をすることになった',
    ],
    answerIndex: 0,
    explanation:
      '메모에 "今日の15時の打ち合わせは、会議室Bからオンラインに変更になりました"라고 적혀 있습니다.',
    choiceExplanations: [
      '시간(15시)은 그대로이고 장소가 회의실B에서 온라인으로 변경되었습니다.',
      '연기나 취소에 대한 내용은 없습니다.',
      '시간 변경에 대한 언급은 없습니다.',
      '사회자 지정에 대한 내용은 없습니다.',
    ],
  },
];