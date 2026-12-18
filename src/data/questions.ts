import type { Certificate, Question } from '../types/cbt'

export const CERTIFICATES: Certificate[] = [
  {
    id: 'eip',
    name: '정보처리기사',
    category: 'IT·개발',
    examDurationMinutes: 150,
    passingScore: 60,
    subjectCutoffScore: 40,
    hasSubjectCutoff: true,
    scoringType: 'standard',
    subjects: [
      '소프트웨어 설계',
      '소프트웨어 개발',
      '데이터베이스 구축',
      '프로그래밍 언어 활용',
      '정보시스템 구축관리',
    ],
  },
  {
    id: 'sqld',
    name: 'SQL 개발자(SQLD)',
    category: '데이터·DB',
    examDurationMinutes: 90,
    passingScore: 60,
    subjectCutoffScore: 40,
    hasSubjectCutoff: true,
    scoringType: 'standard',
    subjects: ['데이터 모델링의 이해', 'SQL 기본 및 활용'],
  },
  {
    id: 'com1',
    name: '컴퓨터활용능력 1급',
    category: 'OA·사무',
    examDurationMinutes: 60,
    passingScore: 60,
    subjectCutoffScore: 40,
    hasSubjectCutoff: true,
    scoringType: 'standard',
    subjects: ['컴퓨터 일반', '스프레드시트 일반', '데이터베이스 일반'],
  },
  {
    id: 'khistory',
    name: '한국사능력검정시험',
    category: '취업·교양',
    examDurationMinutes: 80,
    passingScore: 60,
    subjectCutoffScore: 0,
    hasSubjectCutoff: false,
    scoringType: 'khistory',
    gradeNote: '60점 이상 합격 · 80점 이상 1급',
    subjects: ['전근대사', '근현대사'],
  },
  {
    id: 'linux2',
    name: '리눅스마스터 2급',
    category: 'IT·개발',
    examDurationMinutes: 100,
    passingScore: 60,
    subjectCutoffScore: 40,
    hasSubjectCutoff: true,
    scoringType: 'standard',
    gradeNote: '총점 60점 이상 · 과목별 40% 미만 과락 · 2차 필기 기준',
    subjects: ['리눅스 운영 및 관리', '리눅스 활용'],
  },
  {
    id: 'adsp',
    name: '데이터분석 준전문가(ADsP)',
    category: '데이터·DB',
    examDurationMinutes: 90,
    passingScore: 60,
    subjectCutoffScore: 40,
    hasSubjectCutoff: true,
    scoringType: 'standard',
    gradeNote: '총점 60점 이상 · 과목별 40% 미만 과락',
    subjects: ['데이터 이해', '데이터 분석 기획', '데이터 분석'],
  },
  {
    id: 'word',
    name: '워드프로세서',
    category: 'OA·사무',
    examDurationMinutes: 60,
    passingScore: 60,
    subjectCutoffScore: 40,
    hasSubjectCutoff: true,
    scoringType: 'standard',
    gradeNote: '평균 60점 이상 · 과목별 40점 미만 과락',
    subjects: ['워드프로세싱 일반', 'PC 운영체제', '컴퓨터와 정보활용'],
  },
  {
    id: 'forklift',
    name: '지게차운전기능사',
    category: '기술·안전',
    examDurationMinutes: 60,
    passingScore: 60,
    subjectCutoffScore: 0,
    hasSubjectCutoff: false,
    scoringType: 'pass-no-fail',
    gradeNote: '60점 이상 합격 · 과락 없음',
    subjects: ['지게차 구조·기능', '유압·점검', '작업·안전관리', '관련 법규'],
  },
  {
    id: 'elec',
    name: '전기기사',
    category: '기술·안전',
    examDurationMinutes: 150,
    passingScore: 60,
    subjectCutoffScore: 40,
    hasSubjectCutoff: true,
    scoringType: 'standard',
    gradeNote: '평균 60점 이상 · 과목별 40점 미만 과락',
    subjects: ['전기자기학', '전력공학', '전기기기', '회로이론 및 제어공학', '전기설비기술기준'],
  },
  {
    id: 'driver',
    name: '운전면허 학과시험',
    category: '취업·교양',
    examDurationMinutes: 40,
    passingScore: 60,
    subjectCutoffScore: 0,
    hasSubjectCutoff: false,
    scoringType: 'driver',
    gradeNote: '2종 60점 / 1종 70점 이상 · 과락 없음',
    subjects: ['도로교통법령', '안전운전', '교통표지·상황판단'],
  },
  {
    id: 'toeic',
    name: 'TOEIC (RC 파트)',
    category: '어학',
    examDurationMinutes: 75,
    passingScore: 0,
    subjectCutoffScore: 0,
    hasSubjectCutoff: false,
    scoringType: 'toeic-rc',
    gradeNote: 'RC 495점 환산 점수제 · 청해 제외',
    subjects: ['Part 5 어휘·문법', 'Part 6 장문 빈칸', 'Part 7 독해'],
  },
  {
    id: 'jlptn3',
    name: 'JLPT N3 (언어·독해)',
    category: '어학',
    examDurationMinutes: 100,
    passingScore: 95,
    subjectCutoffScore: 32,
    hasSubjectCutoff: true,
    scoringType: 'jlpt-n3',
    gradeNote: '180점 중 95점 · 영역별 기준점 적용 · 청해 제외',
    subjects: ['언어지식(문자·어휘)', '언어지식(문법)', '독해'],
  },
]

export const certificates = CERTIFICATES

// 자체 작성한 학습용 연습문항이며, 실제 기출문제를 전재한 자료가 아니다.
export const questions: Question[] = [
  {
    id: 'eip-01',
    certId: 'eip',
    subject: '소프트웨어 설계',
    body: '요구사항 추적성 매트릭스(RTM)의 주된 목적은 무엇인가?',
    choices: [
      '요구사항과 설계·구현·시험 산출물 사이의 추적 관계를 관리한다',
      '프로그램 실행 중 메모리 누수를 자동으로 수정한다',
      '데이터베이스 테이블의 물리 저장 위치를 지정한다',
      '소스 코드의 들여쓰기 규칙을 강제한다',
    ],
    answerIndex: 0,
    explanation:
      'RTM은 요구사항이 설계, 구현, 시험으로 반영되었는지 연결해 변경 영향 분석과 누락 검증을 돕는다.',
  },
  {
    id: 'eip-02',
    certId: 'eip',
    subject: '소프트웨어 설계',
    body: 'UML 유스케이스 다이어그램에서 액터(actor)에 대한 설명으로 옳은 것은?',
    choices: [
      '시스템 내부의 데이터베이스 테이블을 뜻한다',
      '대상 시스템과 상호작용하는 외부 역할을 뜻한다',
      '유스케이스 실행 순서를 나타내는 화살표를 뜻한다',
      '클래스의 속성과 연산을 한 칸에 표현한 요소를 뜻한다',
    ],
    answerIndex: 1,
    explanation:
      '액터는 시스템 경계 밖에서 시스템과 상호작용하는 사람, 외부 시스템 또는 장치의 역할이다.',
  },
  {
    id: 'eip-03',
    certId: 'eip',
    subject: '소프트웨어 개발',
    body: '다음은 정렬된 배열에서 이진 탐색을 수행하는 코드이다. 탐색 대상이 배열에 있을 때 평균 시간 복잡도로 가장 알맞은 것은?',
    code: `int binarySearch(int[] a, int key) {
  int low = 0, high = a.length - 1;
  while (low <= high) {
    int mid = (low + high) / 2;
    if (a[mid] == key) return mid;
    if (a[mid] < key) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
    choices: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    answerIndex: 1,
    explanation:
      '각 반복에서 탐색 범위가 절반으로 줄어들므로 평균 및 최선이 아닌 일반적인 탐색의 시간 복잡도는 O(log n)이다. 배열은 정렬되어 있어야 한다.',
  },
  {
    id: 'eip-04',
    certId: 'eip',
    subject: '소프트웨어 개발',
    body: '스택(stack)의 자료 처리 원칙으로 옳은 것은?',
    choices: [
      '먼저 들어온 데이터가 먼저 나간다(FIFO)',
      '가장 작은 값이 항상 먼저 나간다',
      '나중에 들어온 데이터가 먼저 나간다(LIFO)',
      '임의의 위치에서만 삽입하고 양 끝에서 삭제한다',
    ],
    answerIndex: 2,
    explanation:
      '스택은 한쪽 끝에서 삽입(push)과 삭제(pop)를 수행하는 LIFO(Last In, First Out) 자료구조이다.',
  },
  {
    id: 'eip-05',
    certId: 'eip',
    subject: '데이터베이스 구축',
    body: '관계형 데이터베이스에서 기본키(primary key)의 성질로 옳은 것은?',
    choices: [
      '중복 값과 NULL을 허용한다',
      '테이블의 각 행을 유일하게 식별하며 NULL을 허용하지 않는다',
      '반드시 다른 테이블의 외래키와 같은 이름이어야 한다',
      '한 테이블에 반드시 두 개 이상 정의해야 한다',
    ],
    answerIndex: 1,
    explanation:
      '기본키는 행을 유일하게 식별하는 후보키이며, 기본키 값은 유일하고 NULL일 수 없다. 기본키는 단일 열 또는 여러 열의 조합일 수 있다.',
  },
  {
    id: 'eip-06',
    certId: 'eip',
    subject: '데이터베이스 구축',
    body: '트랜잭션의 ACID 특성 중, 동시에 실행되는 트랜잭션들이 서로의 중간 결과에 부당하게 간섭하지 않도록 보장하는 특성은?',
    choices: ['원자성(Atomicity)', '일관성(Consistency)', '격리성(Isolation)', '지속성(Durability)'],
    answerIndex: 2,
    explanation:
      '격리성은 동시 실행 트랜잭션이 서로 간섭하지 않도록 하는 성질이다. 원자성은 전부 수행 또는 전부 취소, 일관성은 제약조건 유지, 지속성은 커밋 결과의 보존을 뜻한다.',
  },
  {
    id: 'eip-07',
    certId: 'eip',
    subject: '프로그래밍 언어 활용',
    body: '다음 C 코드의 실행 결과는?',
    code: `int x = 5;
int y = 2;
printf("%d", x / y + x % y);`,
    choices: ['2', '3', '3.5', '4'],
    answerIndex: 1,
    explanation:
      '두 피연산자가 정수이므로 x / y는 정수 나눗셈 결과 2이고, x % y는 나머지 1이다. 따라서 출력은 3이다.',
  },
  {
    id: 'eip-08',
    certId: 'eip',
    subject: '프로그래밍 언어 활용',
    body: '객체지향 프로그래밍에서 캡슐화(encapsulation)에 대한 설명으로 옳은 것은?',
    choices: [
      '상위 클래스의 속성과 기능을 하위 클래스가 물려받는 것',
      '같은 이름의 연산이 객체에 따라 다르게 동작하는 것',
      '데이터와 관련 기능을 묶고 외부 접근을 제한하는 것',
      '프로그램을 여러 프로세서에서 동시에 실행하는 것',
    ],
    answerIndex: 2,
    explanation:
      '캡슐화는 데이터와 이를 다루는 기능을 하나로 묶고 접근 제어를 통해 내부 상태를 보호하는 객체지향 개념이다.',
  },
  {
    id: 'eip-09',
    certId: 'eip',
    subject: '정보시스템 구축관리',
    body: '정보보안의 CIA 3요소 중, 인가된 사용자만 정보에 접근할 수 있도록 보장하는 것은?',
    choices: ['기밀성(Confidentiality)', '무결성(Integrity)', '가용성(Availability)', '부인 방지(Non-repudiation)'],
    answerIndex: 0,
    explanation:
      '기밀성은 허가되지 않은 주체의 정보 접근을 방지하는 성질이다. 무결성은 정확성과 완전성, 가용성은 필요할 때 접근 가능한 상태를 뜻한다.',
  },
  {
    id: 'eip-10',
    certId: 'eip',
    subject: '정보시스템 구축관리',
    body: '애자일(Agile) 개발 방식에 대한 설명으로 가장 알맞은 것은?',
    choices: [
      '개발 시작 전에 모든 요구사항을 고정하고 단계별 승인을 금지한다',
      '짧은 반복 주기로 동작하는 결과물을 제공하고 피드백을 반영한다',
      '시험은 개발 완료 이후 한 번만 수행한다',
      '고객과의 협업보다 계약 문서의 분량을 우선한다',
    ],
    answerIndex: 1,
    explanation:
      '애자일은 짧은 반복과 빈번한 동작 결과물 제공, 이해관계자와의 협업 및 변화에 대한 대응을 중시한다.',
  },
  {
    id: 'sqld-01',
    certId: 'sqld',
    subject: '데이터 모델링의 이해',
    body: '데이터 모델링에서 엔터티(entity)를 가장 잘 설명한 것은?',
    choices: [
      '업무에서 관리할 필요가 있고 지속적으로 저장되는 대상',
      '테이블을 조회할 때 사용하는 정렬 순서',
      'SQL 문장의 실행 계획에 표시되는 연산자',
      '열의 데이터 길이를 제한하는 규칙',
    ],
    answerIndex: 0,
    explanation:
      '엔터티는 업무상 관리할 필요가 있는 사물·사건·개념 등으로, 일반적으로 인스턴스를 식별하고 지속적으로 관리한다.',
  },
  {
    id: 'sqld-02',
    certId: 'sqld',
    subject: '데이터 모델링의 이해',
    body: '다음 중 식별자에 대한 설명으로 옳은 것은?',
    choices: [
      '주식별자는 엔터티의 각 인스턴스를 유일하게 구분한다',
      '주식별자는 NULL 값을 반드시 포함해야 한다',
      '외부식별자는 해당 엔터티 내부에서만 생성된 속성이다',
      '주식별자는 엔터티마다 여러 개를 동시에 지정해야 한다',
    ],
    answerIndex: 0,
    explanation:
      '주식별자는 엔터티의 각 인스턴스를 유일하게 식별하며, 값의 유일성과 필수성이 요구된다. 외부식별자는 다른 엔터티와의 관계에서 가져온 식별자이다.',
  },
  {
    id: 'sqld-03',
    certId: 'sqld',
    subject: '데이터 모델링의 이해',
    body: '제2정규형(2NF)에 대한 설명으로 가장 알맞은 것은?',
    choices: [
      '모든 속성이 원자값을 가지며 반복 그룹이 없다',
      '제1정규형을 만족하고 부분 함수 종속을 제거한다',
      '이행적 함수 종속을 제거한다',
      '조인 종속이 없는 모든 테이블을 분해한다',
    ],
    answerIndex: 1,
    explanation:
      '제2정규형은 제1정규형을 만족하면서 기본키의 일부에만 종속되는 부분 함수 종속을 제거한 상태이다. 이행적 함수 종속 제거는 제3정규형의 조건이다.',
  },
  {
    id: 'sqld-04',
    certId: 'sqld',
    subject: '데이터 모델링의 이해',
    body: '두 엔터티 사이의 관계 차수가 1:N이라는 의미는?',
    choices: [
      '한쪽의 인스턴스 하나가 반대쪽의 여러 인스턴스와 관계를 맺을 수 있다',
      '양쪽의 모든 인스턴스가 반드시 서로 하나씩만 대응한다',
      '관계에 참여하는 엔터티가 세 개라는 뜻이다',
      '관계의 선택성이 항상 필수라는 뜻이다',
    ],
    answerIndex: 0,
    explanation:
      '1:N 관계에서는 한쪽 인스턴스 하나가 반대쪽 여러 인스턴스와 연관될 수 있으며, 반대 방향에서는 각 인스턴스가 일반적으로 한 인스턴스에 연결된다.',
  },
  {
    id: 'sqld-05',
    certId: 'sqld',
    subject: 'SQL 기본 및 활용',
    body: '다음 쿼리의 결과는? (EMP 테이블의 SAL 값은 1000, 2000, 3000이다.)',
    sql: `SELECT COUNT(*), COUNT(COMM)
FROM EMP;`,
    choices: [
      '3, 0 (COMM이 모두 NULL인 경우)',
      '3, 3 (COMM이 모두 NULL인 경우)',
      '0, 3 (COMM이 모두 NULL인 경우)',
      '쿼리 오류',
    ],
    answerIndex: 0,
    explanation:
      'COUNT(*)는 행 수를 세므로 3이다. COUNT(열)은 해당 열이 NULL이 아닌 값만 세므로 COMM이 모두 NULL이면 0이다.',
  },
  {
    id: 'sqld-06',
    certId: 'sqld',
    subject: 'SQL 기본 및 활용',
    body: '부서가 없어도 모든 사원을 결과에 포함하고, 부서가 있으면 부서명을 함께 표시하려 한다. 올바른 조인은?',
    sql: `SELECT E.ENAME, D.DNAME
FROM EMP E
LEFT OUTER JOIN DEPT D
  ON E.DEPTNO = D.DEPTNO;`,
    choices: [
      'EMP를 기준으로 DEPT를 LEFT OUTER JOIN한다',
      'DEPT를 기준으로 EMP를 INNER JOIN한다',
      '두 테이블을 CROSS JOIN한다',
      'EMP를 기준으로 DEPT를 FULL TEXT JOIN한다',
    ],
    answerIndex: 0,
    explanation:
      'LEFT OUTER JOIN은 왼쪽 테이블(EMP)의 행을 모두 보존한다. 일치하는 부서가 없으면 DEPT 쪽 열은 NULL로 반환된다.',
  },
  {
    id: 'sqld-07',
    certId: 'sqld',
    subject: 'SQL 기본 및 활용',
    body: '부서별 급여 평균이 3000보다 큰 부서만 조회하려 한다. 그룹화된 결과 조건에 사용하는 절은?',
    sql: `SELECT DEPTNO, AVG(SAL)
FROM EMP
GROUP BY DEPTNO
HAVING AVG(SAL) > 3000;`,
    choices: ['WHERE', 'HAVING', 'ORDER BY', 'ON'],
    answerIndex: 1,
    explanation:
      'HAVING은 GROUP BY로 그룹화한 뒤 집계 결과에 조건을 적용한다. WHERE는 그룹화 전에 개별 행을 필터링한다.',
  },
  {
    id: 'sqld-08',
    certId: 'sqld',
    subject: 'SQL 기본 및 활용',
    body: '다음 조건식에 대한 설명으로 옳은 것은?',
    sql: `SELECT *
FROM EMP
WHERE COMM = NULL;`,
    choices: [
      'NULL을 찾는 올바른 조건식이다',
      'NULL 비교 결과는 UNKNOWN이므로 NULL 검색에는 IS NULL을 사용한다',
      'NULL은 항상 0과 같으므로 COMM = 0으로 바꿔야 한다',
      'COMM이 숫자형이면 이 조건은 모든 행을 반환한다',
    ],
    answerIndex: 1,
    explanation:
      'SQL에서 NULL은 일반 비교 연산자와 비교할 수 없어 결과가 UNKNOWN이 된다. NULL 여부는 IS NULL 또는 IS NOT NULL로 검사한다.',
  },
  {
    id: 'com1-01',
    certId: 'com1',
    subject: '컴퓨터 일반',
    body: '운영체제의 주된 역할로 가장 알맞은 것은?',
    choices: [
      '컴퓨터 자원을 관리하고 사용자와 하드웨어 사이의 인터페이스를 제공한다',
      '모든 응용 프로그램의 오탈자를 자동으로 수정한다',
      '인터넷의 모든 웹 페이지를 저장한다',
      '모니터의 물리적 해상도를 무조건 높인다',
    ],
    answerIndex: 0,
    explanation:
      '운영체제는 프로세스, 메모리, 파일, 장치 등 컴퓨터 자원을 관리하고 응용 프로그램과 사용자에게 실행 환경을 제공한다.',
  },
  {
    id: 'com1-02',
    certId: 'com1',
    subject: '컴퓨터 일반',
    body: '다음 중 정보보안의 무결성을 가장 잘 보장하는 조치는?',
    choices: [
      '권한이 없는 사용자의 열람을 제한한다',
      '데이터가 승인 없이 변경되지 않도록 접근 통제와 변경 검증을 적용한다',
      '서비스 장애 시 대체 서버를 준비한다',
      '모든 파일의 이름을 암호화한다',
    ],
    answerIndex: 1,
    explanation:
      '무결성은 정보가 허가되지 않게 변경·삭제되지 않고 정확하고 완전하게 유지되는 성질이다. 접근 통제와 변경 검증이 이를 지원한다.',
  },
  {
    id: 'com1-03',
    certId: 'com1',
    subject: '스프레드시트 일반',
    body: 'A1부터 A5까지의 숫자를 모두 더하는 Excel 수식은?',
    formula: '=SUM(A1:A5)',
    choices: [
      '=SUM(A1:A5)',
      '=COUNT(A1:A5)',
      '=AVERAGE(A1:A5)',
      '=MAX(A1:A5)',
    ],
    answerIndex: 0,
    explanation:
      'SUM 함수는 지정한 셀 또는 범위의 숫자를 합산한다. COUNT는 숫자 셀 개수, AVERAGE는 평균, MAX는 최댓값을 반환한다.',
  },
  {
    id: 'com1-04',
    certId: 'com1',
    subject: '스프레드시트 일반',
    body: 'B2가 80 이상이고 C2가 "Y"일 때만 "합격", 그 외에는 "불합격"을 표시하려 한다. 올바른 수식은?',
    formula: '=IF(AND(B2>=80,C2="Y"),"합격","불합격")',
    choices: [
      '=IF(OR(B2>=80,C2="Y"),"합격","불합격")',
      '=IF(AND(B2>=80,C2="Y"),"합격","불합격")',
      '=AND(IF(B2>=80,C2="Y"),"합격","불합격")',
      '=IF(B2>=80,C2="Y","합격","불합격")',
    ],
    answerIndex: 1,
    explanation:
      '두 조건을 모두 충족해야 하므로 AND로 조건을 결합하고, IF의 참/거짓 결과로 각각 "합격"과 "불합격"을 지정한다.',
  },
  {
    id: 'com1-05',
    certId: 'com1',
    subject: '데이터베이스 일반',
    body: '데이터베이스에서 외래키(foreign key)의 주된 역할은?',
    choices: [
      '테이블의 모든 행을 암호화한다',
      '다른 테이블의 후보키 또는 기본키를 참조하여 테이블 간 참조 무결성을 유지한다',
      '조회 결과를 자동으로 오름차순 정렬한다',
      '반드시 NULL 값만 저장한다',
    ],
    answerIndex: 1,
    explanation:
      '외래키는 다른 테이블의 키를 참조하여 관계를 표현하고 참조 무결성을 지원한다. 제약 조건에 따라 NULL 허용 여부 등은 달라질 수 있다.',
  },
  {
    id: 'com1-06',
    certId: 'com1',
    subject: '데이터베이스 일반',
    body: '관계형 데이터베이스의 정규화에 대한 설명으로 옳은 것은?',
    choices: [
      '데이터 중복과 갱신 이상을 줄이도록 릴레이션을 구조화한다',
      '모든 테이블을 하나의 테이블로 합쳐 중복을 늘린다',
      '기본키를 없애 행을 식별하지 못하게 한다',
      '조회 속도만을 위해 항상 중복 데이터를 추가한다',
    ],
    answerIndex: 0,
    explanation:
      '정규화는 함수 종속을 바탕으로 릴레이션을 분해해 불필요한 중복과 삽입·갱신·삭제 이상을 줄이는 과정이다.',
  },
  {
    id: 'khistory-01',
    certId: 'khistory',
    subject: '고대사',
    body: '[자료] 신라의 한 왕은 율령을 반포하고 불교를 공인하여 왕권을 강화하였다. 이 왕은 누구인가?',
    choices: ['내물왕', '법흥왕', '진흥왕', '무열왕'],
    answerIndex: 1,
    explanation:
      '법흥왕은 520년 율령을 반포하고 527년 불교를 공인했다. 진흥왕은 한강 유역을 확보하고 화랑도를 정비하는 등 영토 확장에 힘썼다.',
  },
  {
    id: 'khistory-02',
    certId: 'khistory',
    subject: '고려 시대',
    body: '[자료] 고려의 한 왕은 억울하게 노비가 된 사람을 조사해 양인으로 되돌리는 노비안검법을 시행하였다. 이 정책의 왕권 강화 효과로 가장 알맞은 것은?',
    choices: [
      '호족의 경제적·군사적 기반을 약화하고 국가의 공민과 재정 기반을 늘렸다',
      '문벌 귀족의 음서와 공음전 특권을 법적으로 확대했다',
      '무신 정권의 사병 조직을 공식 군대로 편입했다',
      '권문세족의 대농장을 면세지로 인정했다',
    ],
    answerIndex: 0,
    explanation:
      '광종의 노비안검법은 불법적으로 노비가 된 양인을 해방해 호족 세력을 약화하고 국가의 조세·역 부담 인구를 확보하는 데 기여했다.',
  },
  {
    id: 'khistory-03',
    certId: 'khistory',
    subject: '조선 시대',
    body: '[자료] 1443년에 새 문자를 만들고 1446년에 이를 반포한 조선의 왕은 누구인가?',
    choices: ['태종', '세종', '세조', '성종'],
    answerIndex: 1,
    explanation:
      '세종은 훈민정음을 창제했고, 1446년 훈민정음 해례본과 함께 이를 반포했다. 백성이 쉽게 익혀 쓰도록 하려는 목적이 있었다.',
  },
  {
    id: 'khistory-04',
    certId: 'khistory',
    subject: '근현대사',
    body: '[자료] 1896년 서재필 등이 창간한 신문으로, 한글판과 영문판을 발행하고 독립 의식과 국민 계몽을 강조한 신문은?',
    choices: ['한성순보', '독립신문', '황성신문', '대한매일신보'],
    answerIndex: 1,
    explanation:
      '독립신문은 서재필 등이 1896년 창간한 한국 최초의 민간 신문으로 알려져 있으며, 한글판과 영문판을 발행했다.',
  },
  {
    id: 'khistory-05',
    certId: 'khistory',
    subject: '근현대사',
    body: '[자료] 1919년 독립 선언과 만세 시위가 전국으로 확산된 뒤, 독립운동을 통합적으로 이끌기 위해 중국 상하이에서 수립된 정부는?',
    choices: [
      '대한민국 임시 정부',
      '대한 제국 정부',
      '조선 총독부',
      '대한 자강회',
    ],
    answerIndex: 0,
    explanation:
      '3·1 운동을 계기로 독립운동 역량을 결집하려는 움직임이 일어났고, 1919년 4월 중국 상하이에서 대한민국 임시 정부가 수립되었다.',
  },
  {
    id: 'khistory-06',
    certId: 'khistory',
    subject: '근현대사',
    body: '[자료] 1960년 3·15 부정 선거에 항의하는 시위가 확산되고 4월 혁명으로 이어졌다. 그 결과로 옳은 것은?',
    choices: [
      '대한 제국이 선포되었다',
      '이승만 대통령이 하야하고 제1공화국이 무너졌다',
      '대한민국 임시 정부가 수립되었다',
      '유신 헌법이 제정되었다',
    ],
    answerIndex: 1,
    explanation:
      '4월 혁명은 3·15 부정 선거에 항의해 일어난 민주화 운동이다. 이승만 대통령의 하야와 제1공화국 붕괴로 이어졌다.',
  },
]
