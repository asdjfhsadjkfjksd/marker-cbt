import type { Question } from '../../types/cbt';

export const IT_PACK_QUESTIONS: Question[] = [
  // =========================================================
  // 정보처리기사 추가 10문항 (기존 10문항 + 10문항 = 총 20문항)
  // =========================================================
  {
    id: 'eip-11',
    certId: 'eip',
    subject: '소프트웨어 설계',
    body: 'GoF 디자인 패턴 중 한 객체의 상태가 변할 때 그에 의존하는 여러 객체에 자동으로 알림을 전달하는 행위(Behavioral) 패턴은?',
    choices: [
      '싱글톤(Singleton) 패턴',
      '어댑터(Adapter) 패턴',
      '옵저버(Observer) 패턴',
      '팩토리 메서드(Factory Method) 패턴',
    ],
    answerIndex: 2,
    explanation:
      '옵저버 패턴은 객체 간 1:N 의존 관계를 정의해 주체(Subject)의 상태가 바뀌면 등록된 관찰자(Observer)들에게 자동으로 갱신 알림을 보냅니다.',
    choiceExplanations: [
      '싱글톤 패턴은 클래스의 인스턴스를 오직 하나만 생성해 전역에서 공유하는 생성 패턴입니다.',
      '어댑터 패턴은 호환되지 않는 인터페이스를 중간에서 변환해 연결하는 구조 패턴입니다.',
      '옵저버 패턴은 상태 변화 이벤트를 의존 객체들에게 자동 통지하는 대표적인 행위 패턴입니다.',
      '팩토리 메서드 패턴은 객체 생성 책임을 서브클래스로 위임하는 생성 패턴입니다.',
    ],
  },
  {
    id: 'eip-12',
    certId: 'eip',
    subject: '소프트웨어 설계',
    body: '모듈 간 결합도(Coupling) 중 인터페이스를 통해 배열이나 레코드 같은 자료구조가 통째로 전달될 때 발생하는 결합도는?',
    choices: [
      '자료(Data) 결합도',
      '스탬프(Stamp) 결합도',
      '제어(Control) 결합도',
      '공통(Common) 결합도',
    ],
    answerIndex: 1,
    explanation:
      '스탬프 결합도는 두 모듈이 매개변수로 배열, 구조체, 객체 등 복합 자료구조를 주고받을 때 형성되며, 자료구조가 변경되면 참조 모듈 모두 영향을 받습니다.',
    choiceExplanations: [
      '자료 결합도는 단순 값(스칼라 데이터)만 매개변수로 전달하는 가장 약하고 바람직한 결합도입니다.',
      '스탬프 결합도는 배열이나 레코드 같은 복합 자료구조를 인터페이스로 전달할 때 발생합니다.',
      '제어 결합도는 상대 모듈의 내부 논리 흐름을 제어하는 플래그 값을 전달할 때 발생합니다.',
      '공통 결합도는 여러 모듈이 전역 변수나 공통 데이터 영역을 공유할 때 발생합니다.',
    ],
  },
  {
    id: 'eip-13',
    certId: 'eip',
    subject: '소프트웨어 개발',
    body: '블랙박스 테스트 기법 중 입력 데이터 영역을 유사한 결과를 내는 유효·무효 그룹으로 나누고 각 그룹의 대표 값으로 테스트하는 기법은?',
    choices: [
      '동등 분할(Equivalence Partitioning)',
      '경계값 분석(Boundary Value Analysis)',
      '문장 커버리지(Statement Coverage)',
      '분기 커버리지(Branch Coverage)',
    ],
    answerIndex: 0,
    explanation:
      '동등 분할은 입력 도메인을 동등한 처리 결과가 예상되는 클래스(유효/무효)로 분할하여 각 구간의 대표 값 하나씩을 선정해 테스트 케이스 수를 효율적으로 줄입니다.',
    choiceExplanations: [
      '동등 분할은 입력 영역을 유효·무효 그룹으로 나눈 뒤 각 그룹의 대표 값을 추출해 검증하는 블랙박스 기법입니다.',
      '경계값 분석은 입력 조건의 최솟값·최댓값 등 경계 부근에서 오류가 잦다는 점에 착안한 기법입니다.',
      '문장 커버리지는 소스 코드의 모든 실행 문장을 최소 1회 실행하는 화이트박스 테스트 기준입니다.',
      '분기 커버리지는 조건문의 참·거짓 분기를 모두 실행해 보는 화이트박스 테스트 기준입니다.',
    ],
  },
  {
    id: 'eip-14',
    certId: 'eip',
    subject: '소프트웨어 개발',
    body: '소프트웨어 형상 관리(SCM)에서 개발 단계별 산출물이 공식 검토와 승인을 거쳐 변경 통제의 기준점이 된 상태를 무엇이라 하는가?',
    choices: [
      '커밋(Commit)',
      '브랜치(Branch)',
      '리팩토링(Refactoring)',
      '베이스라인(Baseline)',
    ],
    answerIndex: 3,
    explanation:
      '베이스라인(기준선)은 공식적으로 검토·승인된 산출물의 스냅샷으로, 이후의 모든 변경은 정식 변경 통제 절차를 거쳐야 합니다.',
    choiceExplanations: [
      '커밋은 개발자가 수정한 내용을 버전 관리 저장소에 기록하는 개별 저장 단위입니다.',
      '브랜치는 기존 코드 흐름에서 독립적인 기능 개발이나 수정을 위해 분기한 작업선입니다.',
      '리팩토링은 외부 동작은 그대로 유지하면서 내부 코드 구조를 개선하는 개발 활동입니다.',
      '베이스라인은 공식 승인을 받아 형상 변경 통제의 기준점이 되는 핵심 마일스톤 버전입니다.',
    ],
  },
  {
    id: 'eip-15',
    certId: 'eip',
    subject: '데이터베이스 구축',
    body: '관계형 데이터베이스 정규화 과정에서 제1정규형(1NF)을 만족하는 릴레이션의 부분 함수 종속을 제거하여 도달하는 정규형은?',
    choices: [
      '제1정규형(1NF)',
      '제2정규형(2NF)',
      '제3정규형(3NF)',
      '보이스-코드 정규형(BCNF)',
    ],
    answerIndex: 1,
    explanation:
      '제2정규형(2NF)은 기본키가 복합키일 때 기본키의 일부 속성에만 종속되는 부분 함수 종속을 제거하여 완전 함수 종속을 만족시킨 상태입니다.',
    choiceExplanations: [
      '제1정규형은 모든 속성의 도메인이 더 이상 나눌 수 없는 원자값으로만 구성되도록 만듭니다.',
      '제2정규형은 1NF 릴레이션에서 부분 함수 종속을 제거해 완전 함수 종속을 이루는 단계입니다.',
      '제3정규형은 2NF 릴레이션에서 이행 함수 종속을 제거하는 단계입니다.',
      'BCNF는 3NF에서 후보키가 아닌 결정자를 제거해 모든 결정자가 후보키가 되도록 분해한 단계입니다.',
    ],
  },
  {
    id: 'eip-16',
    certId: 'eip',
    subject: '데이터베이스 구축',
    body: '데이터베이스 회복 기법 중 트랜잭션이 커밋되기 전에는 실제 DB에 반영하지 않고 로그에만 기록했다가, 장애 시 REDO만 수행하는 방식은?',
    choices: [
      '지연 갱신(Deferred Update)',
      '즉시 갱신(Immediate Update)',
      '그림자 페이징(Shadow Paging)',
      '검사점(Checkpoint) 회복',
    ],
    answerIndex: 0,
    explanation:
      '지연 갱신 기법은 트랜잭션이 완료(Commit)될 때까지 실제 데이터베이스를 수정하지 않으므로, 장애 발생 시 미완료 작업을 되돌리는 UNDO가 필요 없고 완료 작업의 REDO만 수행합니다.',
    choiceExplanations: [
      '지연 갱신은 커밋 전까지 DB 기록을 보류하므로 장애 시 UNDO 없이 REDO만으로 복구할 수 있습니다.',
      '즉시 갱신은 커밋 전에도 DB를 갱신하므로 장애 시 UNDO와 REDO가 모두 필요합니다.',
      '그림자 페이징은 로그 대신 현재 페이지 테이블과 그림자 페이지 테이블을 유지해 복구합니다.',
      '검사점 회복은 주기적으로 버퍼 내용을 디스크에 반영해 회복 시 로그 탐색 범위를 줄이는 기법입니다.',
    ],
  },
  {
    id: 'eip-17',
    certId: 'eip',
    subject: '프로그래밍 언어 활용',
    body: '다음 Python 코드의 실행 결과로 옳은 것은?',
    code: 'nums = [10, 20, 30, 40, 50]\nprint(nums[1:4:2])',
    choices: [
      '[10, 30]',
      '[20, 30, 40]',
      '[20, 40]',
      '[20, 40, 50]',
    ],
    answerIndex: 2,
    explanation:
      '리스트 슬라이싱 [시작:끝:간격]에서 시작 인덱스 1(값 20)부터 끝 인덱스 4 미만(인덱스 3, 값 40)까지 2칸 간격으로 추출하므로 인덱스 1과 3의 값인 [20, 40]이 출력됩니다.',
    choiceExplanations: [
      '인덱스 0부터 시작하는 것이 아니라 1부터 시작하므로 10은 포함되지 않습니다.',
      '간격(step)이 2로 지정되어 있어 인덱스 2의 값 30은 건너뜁니다.',
      '인덱스 1(20)과 2칸 뒤인 인덱스 3(40)이 선택되며 인덱스 4는 범위에 포함되지 않습니다.',
      '슬라이싱의 끝 인덱스 4는 미만이므로 인덱스 4의 값 50은 제외됩니다.',
    ],
  },
  {
    id: 'eip-18',
    certId: 'eip',
    subject: '프로그래밍 언어 활용',
    body: '운영체제 CPU 스케줄링 기법 중 각 프로세스에 동일한 시간 할당량(Time Quantum)을 부여하고, 시간 내 미완료 시 준비 큐 끝으로 보내는 선점형 방식은?',
    choices: [
      'FCFS(First-Come First-Served)',
      'SJF(Shortest Job First)',
      'HRN(Highest Response-ratio Next)',
      '라운드 로빈(Round Robin)',
    ],
    answerIndex: 3,
    explanation:
      '라운드 로빈은 모든 프로세스에 공평한 시간 할당량을 순환 배정하는 선점형 스케줄링으로, 대화형 시분할 시스템에 적합합니다.',
    choiceExplanations: [
      'FCFS는 도착한 순서대로 끝까지 CPU를 점유하는 비선점형 스케줄링입니다.',
      'SJF는 예상 실행 시간이 가장 짧은 작업을 우선 배정하는 방식입니다.',
      'HRN은 대기 시간과 서비스 시간의 응답률을 계산해 기아 현상을 완화하는 비선점형 방식입니다.',
      '라운드 로빈은 고정된 시간 할당량만큼 실행 후 미완료 프로세스를 준비 큐 뒤로 보내는 선점형 방식입니다.',
    ],
  },
  {
    id: 'eip-19',
    certId: 'eip',
    subject: '정보시스템 구축관리',
    body: '암호화와 복호화에 동일한 비밀키를 사용하는 대칭키(Symmetric Key) 암호화 알고리즘에 해당하는 것은?',
    choices: [
      'RSA',
      'AES',
      'ECC',
      'SHA-256',
    ],
    answerIndex: 1,
    explanation:
      'AES(Advanced Encryption Standard)는 128·192·256비트 키를 사용하는 대표적인 대칭키 블록 암호화 표준 알고리즘입니다.',
    choiceExplanations: [
      'RSA는 큰 소수의 소인수분해 난제를 이용한 대표적인 비대칭키(공개키) 암호화 알고리즘입니다.',
      'AES는 송신자와 수신자가 같은 비밀키를 사용하는 표준 대칭키 암호화 알고리즘입니다.',
      'ECC는 타원곡선 이산대수 문제를 활용한 비대칭키(공개키) 암호화 알고리즘입니다.',
      'SHA-256은 복호화가 불가능한 단방향 암호화 해시 함수입니다.',
    ],
  },
  {
    id: 'eip-20',
    certId: 'eip',
    subject: '정보시스템 구축관리',
    body: 'OSI 7계층 중 종단 간(End-to-End) 신뢰성 있는 데이터 전송과 포트 번호를 이용한 프로세스 식별을 담당하는 계층은?',
    choices: [
      '물리 계층(Physical Layer)',
      '네트워크 계층(Network Layer)',
      '전송 계층(Transport Layer)',
      '응용 계층(Application Layer)',
    ],
    answerIndex: 2,
    explanation:
      '전송 계층(4계층)은 TCP·UDP 프로토콜을 통해 포트 번호 기반의 프로세스 간 통신과 흐름 제어·오류 복구를 수행합니다.',
    choiceExplanations: [
      '물리 계층은 비트 데이터를 전기적·광학적 신호로 변환해 매체로 전송합니다.',
      '네트워크 계층은 IP 주소를 바탕으로 패킷의 최적 경로를 찾는 라우팅을 담당합니다.',
      '전송 계층은 종단 간 신뢰성 있는 데이터 전달과 포트 번호 기반의 멀티플렉싱을 담당합니다.',
      '응용 계층은 HTTP·DNS·SMTP 등 사용자에게 직접 네트워크 서비스를 제공합니다.',
    ],
  },

  // =========================================================
  // 리눅스마스터 2급 신규 20문항 (2차 필기 공식 과목 기준)
  // =========================================================
  {
    id: 'linux2-01',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '리눅스에서 `chmod 750 report.sh` 명령을 실행했을 때 파일 권한의 결과로 옳은 것은?',
    choices: [
      '소유자 rwx, 그룹 r-x, 기타 권한 없음',
      '소유자 rwx, 그룹 rw-, 기타 r--',
      '소유자 rw-, 그룹 r-x, 기타 권한 없음',
      '소유자 rwx, 그룹 r--, 기타 r-x',
    ],
    answerIndex: 0,
    explanation:
      '8진수 권한은 r(4)+w(2)+x(1)의 합으로 표현합니다. 따라서 7은 rwx, 5는 r-x, 0은 ---(권한 없음)이 됩니다.',
    choiceExplanations: [
      '7(4+2+1)=rwx, 5(4+1)=r-x, 0=---이므로 소유자 rwx, 그룹 r-x, 기타 권한 없음이 정확합니다.',
      'rwx, rw-, r--는 8진수로 764에 해당합니다.',
      'rw-, r-x, ---는 8진수로 650에 해당합니다.',
      'rwx, r--, r-x는 8진수로 745에 해당합니다.',
    ],
  },
  {
    id: 'linux2-02',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '리눅스 시스템이 부팅될 때 자동으로 마운트할 파일시스템과 마운트 지점 정보를 저장하는 설정 파일은?',
    choices: [
      '/etc/passwd',
      '/etc/hosts',
      '/etc/fstab',
      '/etc/resolv.conf',
    ],
    answerIndex: 2,
    explanation:
      '/etc/fstab 파일에는 장치(또는 UUID), 마운트 지점, 파일시스템 유형, 옵션 등이 기록되어 부팅 시 자동 마운트에 사용됩니다.',
    choiceExplanations: [
      '/etc/passwd는 시스템 사용자 계정 이름, UID, 홈 디렉터리, 기본 셸 정보를 담고 있습니다.',
      '/etc/hosts는 도메인 이름과 IP 주소를 정적으로 매핑하는 파일입니다.',
      '/etc/fstab은 부팅 시 자동 마운트될 파일시스템 테이블을 정의하는 설정 파일입니다.',
      '/etc/resolv.conf는 도메인 질의에 사용할 DNS 네임서버 주소를 지정하는 파일입니다.',
    ],
  },
  {
    id: 'linux2-03',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '포그라운드에서 실행 중인 작업을 잠시 중지(Stopped)시킨 뒤 백그라운드에서 계속 이어서 실행할 때 올바른 순서의 조합은?',
    choices: [
      'Ctrl + C 입력 후 fg 실행',
      'Ctrl + Z 입력 후 bg 실행',
      'Ctrl + D 입력 후 jobs 실행',
      'Ctrl + Z 입력 후 kill -9 실행',
    ],
    answerIndex: 1,
    explanation:
      'Ctrl + Z는 현재 포그라운드 작업에 SIGTSTP 시그널을 보내 일시 중지시키며, 이어서 bg 명령을 실행하면 중지된 작업이 백그라운드에서 재개됩니다.',
    choiceExplanations: [
      'Ctrl + C는 작업을 아예 종료(SIGINT)시키므로 백그라운드로 이어서 실행할 수 없습니다.',
      'Ctrl + Z로 작업을 일시 중지한 뒤 bg 명령으로 백그라운드 실행으로 전환하는 것이 정확합니다.',
      'Ctrl + D는 입력 종료(EOF) 신호이며, jobs는 작업 목록을 조회하는 명령입니다.',
      'kill -9는 프로세스를 즉시 강제 종료시키는 명령입니다.',
    ],
  },
  {
    id: 'linux2-04',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '다음 crontab 설정이 실행되는 주기로 옳은 것은?',
    code: '30 2 * * 1 /usr/local/bin/backup.sh',
    choices: [
      '매월 1일 새벽 2시 30분',
      '매일 새벽 1시 30분과 2시 30분',
      '매주 일요일 새벽 2시 30분',
      '매주 월요일 새벽 2시 30분',
    ],
    answerIndex: 3,
    explanation:
      'crontab 필드는 왼쪽부터 [분 시 일 월 요일] 순서입니다. 요일에서 0과 7은 일요일, 1은 월요일을 뜻하므로 매주 월요일 02:30에 실행됩니다.',
    choiceExplanations: [
      '매월 1일 실행이라면 일 필드가 1이고 요일 필드가 *이어야 합니다.',
      '시 필드가 2 하나뿐이므로 매일 2시가 아닌 매주 월요일 2시 30분에만 동작합니다.',
      '일요일은 요일 필드가 0 또는 7입니다.',
      '분=30, 시=2, 일=*, 월=*, 요일=1(월요일)이므로 매주 월요일 새벽 2시 30분이 정확합니다.',
    ],
  },
  {
    id: 'linux2-05',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '`app.conf` 파일의 소유자를 `dev`, 소유 그룹을 `team`으로 한 번에 변경하는 명령어는?',
    choices: [
      'chown dev:team app.conf',
      'chmod dev:team app.conf',
      'chgrp dev:team app.conf',
      'umask dev:team app.conf',
    ],
    answerIndex: 0,
    explanation:
      'chown 명령에 `소유자:그룹` 형식을 전달하면 파일의 소유자와 소유 그룹을 동시에 변경할 수 있습니다.',
    choiceExplanations: [
      'chown은 파일 소유자와 그룹을 함께 바꿀 수 있으며 `chown dev:team 파일명` 형식이 표준입니다.',
      'chmod는 파일의 읽기·쓰기·실행 접근 권한을 변경하는 명령어입니다.',
      'chgrp는 파일의 소유 그룹만 변경하며 소유자까지 함께 지정할 수 없습니다.',
      'umask는 새 파일·디렉터리 생성 시 기본 권한에서 제외할 비트를 설정합니다.',
    ],
  },
  {
    id: 'linux2-06',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '응답이 없는 프로세스에 시그널을 보내 즉시 강제 종료(SIGKILL)할 때 `kill` 명령과 함께 사용하는 시그널 번호는?',
    choices: [
      '1',
      '2',
      '9',
      '15',
    ],
    answerIndex: 2,
    explanation:
      '시그널 9번(SIGKILL)은 프로세스가 무시하거나 가로챌 수 없는 즉시 강제 종료 시그널입니다.',
    choiceExplanations: [
      '1번은 SIGHUP으로 터미널 연결 끊김이나 데몬 설정 재로딩에 주로 사용됩니다.',
      '2번은 SIGINT로 키보드 Ctrl + C 입력 시 전달되는 인터럽트 시그널입니다.',
      '9번은 SIGKILL로 응답 없는 프로세스를 커널 차원에서 즉시 강제 종료합니다.',
      '15번은 SIGTERM으로 프로세스가 정리 작업을 마치고 정상 종료하도록 요청하는 기본 시그널입니다.',
    ],
  },
  {
    id: 'linux2-07',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: 'bash 셸에서 명령어의 표준 출력(stdout)과 표준 오류(stderr)를 모두 `result.log` 파일에 덮어쓰며 저장하는 표현은?',
    choices: [
      'command < result.log',
      'command > result.log 2>&1',
      'command | result.log',
      'command 2< result.log',
    ],
    answerIndex: 1,
    explanation:
      '`> result.log`로 표준 출력(1)을 파일에 연결하고, `2>&1`로 표준 오류(2)를 표준 출력(1)과 같은 대상으로 합쳐 저장합니다.',
    choiceExplanations: [
      '`<`는 파일 내용을 명령어의 표준 입력으로 전달하는 입력 리다이렉션입니다.',
      '`> result.log 2>&1`은 표준 출력과 표준 오류를 모두 지정 파일로 덮어쓰기 저장합니다.',
      '파이프(`|`)는 앞 명령의 출력을 파일이 아니라 다음 명령어의 입력으로 넘길 때 사용합니다.',
      '표준 오류는 출력 스트림이므로 입력 기호(`<`)로 파일에 저장할 수 없습니다.',
    ],
  },
  {
    id: 'linux2-08',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '마운트된 전체 파일시스템의 총 용량, 사용량, 남은 용량, 마운트 지점을 읽기 쉬운 단위(GB, MB)로 확인하는 명령어는?',
    choices: [
      'df -h',
      'du -sh',
      'free -m',
      'lsblk',
    ],
    answerIndex: 0,
    explanation:
      'df(disk free) 명령은 마운트된 파일시스템별 전체·사용·여유 공간을 보여주며, `-h` 옵션은 사람이 읽기 쉬운 단위로 출력합니다.',
    choiceExplanations: [
      'df -h는 마운트된 파일시스템의 전체 용량, 사용률, 가용 용량을 읽기 쉬운 단위로 표시합니다.',
      'du -sh는 특정 디렉터리나 파일이 차지하는 디스크 사용량 합계만 계산합니다.',
      'free -m은 디스크가 아니라 시스템 RAM과 스왑(Swap) 메모리 사용량을 보여줍니다.',
      'lsblk는 블록 장치와 파티션의 트리 구조를 보여주지만 파일시스템 남은 용량 조회용은 아닙니다.',
    ],
  },
  {
    id: 'linux2-09',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '이미 실행 중인 프로세스의 PID를 지정해 실행 우선순위(Nice 값)를 실시간으로 변경할 때 사용하는 명령어는?',
    choices: [
      'nice',
      'nohup',
      'renice',
      'top',
    ],
    answerIndex: 2,
    explanation:
      '새 프로세스를 실행하며 Nice 값을 지정할 때는 `nice`를, 이미 실행 중인 프로세스의 Nice 값을 바꿀 때는 `renice`를 사용합니다.',
    choiceExplanations: [
      'nice는 새로운 명령어를 처음 실행할 때 우선순위를 설정하는 명령어입니다.',
      'nohup은 터미널을 종료하거나 로그아웃해도 프로세스가 계속 실행되게 유지합니다.',
      'renice는 현재 실행 중인 프로세스의 PID·사용자·그룹 기준으로 Nice 값을 변경합니다.',
      'top은 실행 중인 프로세스와 시스템 자원을 실시간으로 모니터링하는 도구입니다.',
    ],
  },
  {
    id: 'linux2-10',
    certId: 'linux2',
    subject: '리눅스 운영 및 관리',
    body: '리눅스 시스템에서 `/etc/shadow` 파일에 저장되어 root 권한으로만 읽을 수 있게 보호되는 핵심 정보는?',
    choices: [
      '부팅 시 커널에 전달할 파라미터 목록',
      '네트워크 인터페이스의 고정 IP와 게이트웨이',
      '설치된 패키지의 버전과 의존성 데이터베이스',
      '사용자 계정의 암호화된 비밀번호와 만료 정책',
    ],
    answerIndex: 3,
    explanation:
      '보안 강화를 위해 누구나 읽을 수 있는 `/etc/passwd`에서 비밀번호 해시를 분리해 `/etc/shadow`에 별도 보관합니다.',
    choiceExplanations: [
      '부팅 커널 파라미터는 GRUB 설정 파일(`/etc/default/grub` 등)에서 관리합니다.',
      '네트워크 IP 설정은 배포판별 네트워크 설정 파일이나 NetworkManager가 관리합니다.',
      '패키지 데이터베이스는 `/var/lib/rpm` 또는 `/var/lib/dpkg` 등 패키지 관리자 경로에 저장됩니다.',
      '/etc/shadow에는 암호화된 패스워드 해시와 최소·최대 사용 기간 등 만료 정책이 저장됩니다.',
    ],
  },
  {
    id: 'linux2-11',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '`logs` 디렉터리를 gzip 방식으로 압축하여 `logs.tar.gz` 아카이브 파일을 생성하는 올바른 명령어는?',
    choices: [
      'tar -czvf logs.tar.gz logs',
      'tar -xzvf logs.tar.gz logs',
      'tar -cjvf logs.tar.gz logs',
      'tar -tvf logs.tar.gz',
    ],
    answerIndex: 0,
    explanation:
      'tar에서 `-c`는 아카이브 생성, `-z`는 gzip 압축 적용, `-v`는 과정 출력, `-f`는 생성할 파일 이름 지정을 뜻합니다.',
    choiceExplanations: [
      '-c(생성), -z(gzip), -v(상세 출력), -f(파일명 지정) 조합이 정확합니다.',
      '-x 옵션은 압축 생성이 아니라 기존 아카이브를 해제(추출)할 때 사용합니다.',
      '-j 옵션은 gzip이 아니라 bzip2(`.tar.bz2`) 압축을 적용하는 옵션입니다.',
      '-t 옵션은 아카이브를 풀지 않고 내부 파일 목록만 조회할 때 사용합니다.',
    ],
  },
  {
    id: 'linux2-12',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '`vi` 편집기의 명령 모드(Normal Mode)에서 현재 커서가 위치한 한 줄을 삭제하고 버퍼에 잘라내는 키 입력은?',
    choices: [
      'yy',
      'dd',
      'u',
      ':wq',
    ],
    answerIndex: 1,
    explanation:
      'vi 명령 모드에서 `dd`는 현재 행 전체를 삭제하면서 레지스터(버퍼)에 저장하므로, 이후 `p` 키로 다른 위치에 붙여넣을 수 있습니다.',
    choiceExplanations: [
      'yy는 현재 줄을 삭제하지 않고 복사(yank)만 수행합니다.',
      'dd는 커서가 위치한 현재 한 줄을 삭제하고 버퍼에 담아 잘라내기 역할을 합니다.',
      'u는 직전에 수행한 편집 작업을 되돌리기(undo)합니다.',
      ':wq는 ex(명령행) 모드에서 파일을 저장하고 vi를 종료하는 명령입니다.',
    ],
  },
  {
    id: 'linux2-13',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '데비안·우분투 계열 리눅스에서 온라인 저장소와 연동해 패키지 간 의존성을 자동으로 해결하며 설치·업그레이드하는 도구는?',
    choices: [
      'rpm',
      'dpkg',
      'apt',
      'make',
    ],
    answerIndex: 2,
    explanation:
      '데비안·우분투 계열의 고수준 패키지 관리자인 `apt`(또는 `apt-get`)는 원격 저장소에서 필요한 의존성 패키지를 자동으로 내려받아 함께 설치합니다.',
    choiceExplanations: [
      'rpm은 레드햇 계열의 저수준 패키지 도구로 원격 의존성을 자동 해결하지 못합니다.',
      'dpkg는 데비안 계열의 로컬 `.deb` 설치용 저수준 도구로 의존성을 자동 다운로드하지 않습니다.',
      'apt는 데비안·우분투 계열에서 저장소 조회와 의존성 자동 해결을 지원하는 고수준 패키지 관리자입니다.',
      'make는 Makefile 규칙에 따라 소스 코드를 컴파일·빌드하는 자동화 도구입니다.',
    ],
  },
  {
    id: 'linux2-14',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: 'IPv4 주소 중 내부 네트워크용 사설(Private) IP 대역에 해당하지 않는 주소는?',
    choices: [
      '10.0.5.12',
      '172.20.1.1',
      '192.168.100.25',
      '172.32.10.5',
    ],
    answerIndex: 3,
    explanation:
      'IPv4 사설 IP 대역은 `10.0.0.0~10.255.255.255`, `172.16.0.0~172.31.255.255`, `192.168.0.0~192.168.255.255`입니다. 따라서 `172.32.10.5`는 공인 IP입니다.',
    choiceExplanations: [
      '10.0.0.0/8 대역에 속하는 A클래스 사설 IP입니다.',
      '172.16.0.0~172.31.255.255 대역에 속하는 B클래스 사설 IP입니다.',
      '192.168.0.0/16 대역에 속하는 C클래스 사설 IP입니다.',
      'B클래스 사설 IP는 172.31.255.255까지이므로 172.32.10.5는 공인 IP 주소입니다.',
    ],
  },
  {
    id: 'linux2-15',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '원격 리눅스 서버에 암호화된 채널로 안전하게 터미널 접속할 때 사용하는 SSH의 기본 포트 번호는?',
    choices: [
      '21',
      '22',
      '23',
      '25',
    ],
    answerIndex: 1,
    explanation:
      'SSH(Secure Shell)는 평문 전송으로 보안에 취약한 Telnet(23번)을 대체하며, 기본 TCP 포트 22번을 사용합니다.',
    choiceExplanations: [
      '21번 포트는 FTP 파일 전송 프로토콜의 제어 연결에 사용됩니다.',
      '22번 포트는 암호화 원격 접속 프로토콜인 SSH의 표준 포트입니다.',
      '23번 포트는 데이터를 평문으로 전송하는 Telnet의 기본 포트입니다.',
      '25번 포트는 메일 서버 간 메일 발송에 쓰이는 SMTP의 기본 포트입니다.',
    ],
  },
  {
    id: 'linux2-16',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '`systemd` 기반 리눅스에서 `nginx` 서비스를 즉시 시작하는 동시에 재부팅 시에도 자동 실행되도록 등록하는 명령어는?',
    choices: [
      'systemctl enable --now nginx',
      'systemctl status nginx',
      'systemctl reload nginx',
      'systemctl mask nginx',
    ],
    answerIndex: 0,
    explanation:
      '`systemctl enable`은 부팅 시 자동 실행을 등록하며, `--now` 옵션을 함께 붙이면 현재 시점에 서비스 시작(`start`)까지 한 번에 수행합니다.',
    choiceExplanations: [
      'enable --now 옵션은 부팅 시 자동 시작 활성화와 즉시 실행을 동시에 처리합니다.',
      'status는 서비스의 현재 동작 상태와 최근 로그만 조회합니다.',
      'reload는 실행 중인 서비스의 설정 파일만 다시 읽어 들이며 부팅 자동 시작을 등록하지 않습니다.',
      'mask는 서비스가 수동이나 자동으로 전혀 시작되지 못하도록 완전히 차단합니다.',
    ],
  },
  {
    id: 'linux2-17',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '리눅스 서버와 윈도우(Windows) PC 간에 SMB/CIFS 프로토콜로 파일 및 프린터를 공유할 수 있게 해주는 서비스는?',
    choices: [
      'NFS',
      'Apache',
      'Samba',
      'BIND',
    ],
    answerIndex: 2,
    explanation:
      'Samba는 SMB/CIFS 프로토콜을 오픈소스로 구현해 리눅스/유닉스 시스템과 윈도우 시스템이 네트워크 폴더와 프린터를 공유하게 합니다.',
    choiceExplanations: [
      'NFS는 주로 유닉스·리눅스 시스템끼리 네트워크 파일시스템을 공유할 때 사용합니다.',
      'Apache(httpd)는 HTTP/HTTPS 요청을 처리하는 웹 서버 소프트웨어입니다.',
      'Samba는 SMB/CIFS 프로토콜을 이용해 리눅스와 윈도우 간 파일·프린터 공유를 제공합니다.',
      'BIND는 도메인 이름을 IP 주소로 변환해 주는 대표적인 DNS 서버 데몬입니다.',
    ],
  },
  {
    id: 'linux2-18',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '리눅스 X-Window 환경에서 실행한 그래픽 응용 프로그램의 화면을 어느 X 서버(로컬 또는 원격)에 출력할지 지정하는 환경 변수는?',
    choices: [
      'PATH',
      'HOME',
      'SHELL',
      'DISPLAY',
    ],
    answerIndex: 3,
    explanation:
      '`DISPLAY` 환경 변수(예: `호스트명:디스플레이번호.스크린번호`)는 X 클라이언트가 그래픽 화면을 그려 보낼 대상 X 서버를 지정합니다.',
    choiceExplanations: [
      'PATH는 셸에서 명령어를 입력했을 때 실행 파일을 찾는 디렉터리 목록을 저장합니다.',
      'HOME은 현재 로그인한 사용자의 홈 디렉터리 경로를 저장합니다.',
      'SHELL은 사용자에게 할당된 기본 셸 프로그램의 경로를 저장합니다.',
      'DISPLAY는 X-Window 그래픽 출력을 보낼 대상 호스트와 디스플레이 번호를 지정합니다.',
    ],
  },
  {
    id: 'linux2-19',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '호스트 OS의 커널을 공유하면서 애플리케이션과 실행 환경을 경량 이미지 단위로 격리해 배포·실행하는 리눅스 컨테이너 플랫폼은?',
    choices: [
      'Docker',
      'VirtualBox',
      'KVM',
      'GRUB',
    ],
    answerIndex: 0,
    explanation:
      'Docker는 리눅스 커널의 네임스페이스(Namespace)와 cgroups 기능을 활용해 별도 게스트 OS 없이 가볍고 빠르게 컨테이너를 실행합니다.',
    choiceExplanations: [
      'Docker는 호스트 커널을 공유하는 컨테이너 기반 가상화·배포 플랫폼입니다.',
      'VirtualBox는 게스트 OS 전체를 에뮬레이션해 구동하는 호스트형 하이퍼바이저입니다.',
      'KVM은 리눅스 커널에 통합된 전가상화 하이퍼바이저로 독립된 가상 머신을 생성합니다.',
      'GRUB는 부팅 시 운영체제 커널을 선택해 적재하는 리눅스 부트로더입니다.',
    ],
  },
  {
    id: 'linux2-20',
    certId: 'linux2',
    subject: '리눅스 활용',
    body: '특정 도메인의 DNS 레코드(A, MX, NS 등)를 네임서버에 직접 질의하여 상세 응답 결과를 확인하는 네트워크 진단 명령어는?',
    choices: [
      'ping',
      'dig',
      'arp',
      'route',
    ],
    answerIndex: 1,
    explanation:
      '`dig`(Domain Information Groper)는 DNS 서버에 각종 레코드 질의를 보내 응답 시간, 권한 서버, 레코드 값을 상세히 확인하는 도구입니다.',
    choiceExplanations: [
      'ping은 ICMP 패킷으로 대상 호스트의 네트워크 연결 여부와 왕복 지연 시간을 측정합니다.',
      'dig는 도메인의 A·AAAA·MX·NS 등 DNS 레코드를 상세하게 질의하는 진단 도구입니다.',
      'arp는 같은 네트워크 내 IP 주소와 물리적 MAC 주소 매핑 테이블을 조회·관리합니다.',
      'route는 시스템의 커널 IP 라우팅 테이블을 확인하거나 정적 경로를 설정합니다.',
    ],
  },
];