# 비상교육 예산관리 시스템

React 18 기반의 예산관리 웹서비스 프로토타입입니다.

## 기술 스택

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Routing**: React Router v6
- **Data Storage**: jsonbin.io REST API

## 설치 및 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 프리뷰
npm run preview
```

## 테스트 계정

| 역할 | 아이디 | 비밀번호 |
|------|--------|----------|
| 관리자 | admin | 1234 |
| 사용자 | user1 | 1234 |
| 임원 | exec | 1234 |

## 주요 기능

### 1. 대시보드
- KPI 카드: 총예산, 총지출, 잔여예산, 집행률
- 부서별 예산 vs 실적 막대 차트
- 월별 추이 라인 차트

### 2. 예산관리
- 예산 등록/수정/삭제
- 연도, 월, 부서, 사업구분, 계정과목별 필터링

### 3. 지출관리
- 지출 등록/수정/삭제
- 프로젝트명, 거래처, 메모 관리

### 4. 마스터관리
- 부서 관리
- 사업구분 관리
- 계정과목 관리

## 폴더 구조

```
src/
├── components/
│   ├── layout/        # 레이아웃 컴포넌트
│   ├── common/        # 공통 UI 컴포넌트
│   ├── dashboard/     # 대시보드 컴포넌트
│   ├── budget/        # 예산 관리 컴포넌트
│   └── expense/       # 지출 관리 컴포넌트
├── pages/             # 페이지 컴포넌트
├── hooks/             # 커스텀 훅
├── utils/             # 유틸리티 함수
├── context/           # React Context
├── App.jsx
├── main.jsx
└── index.css
```

## 데이터 저장

- jsonbin.io REST API 사용
- 첫 실행 시 새 bin 생성 후 bin ID를 localStorage에 저장
- 샘플 데이터 자동 생성 (2024-2025년)

## 디자인 시스템

- **메인 컬러**: #3B82F6 (Blue)
- **포인트 컬러**: #EF4444 (Red)
- **성공**: #10B981 (Green)
- **경고**: #F59E0B (Amber)
- **배경**: #F1F5F9 (Slate)
- **폰트**: Noto Sans KR

---

© 2024 비상교육. All rights reserved.

