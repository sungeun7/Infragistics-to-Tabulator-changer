# Infragistics → Tabulator 변환기

## 개요
이 도구는 Standard Folder에 있는 HTML, JS 파일에서 Infragistics 라이브러리를 Tabulator로 자동 변환합니다.

## 빠른 시작

### 1단계: 파일 준비
변환할 HTML, JS 파일들을 **Standard Folder**에 넣으세요.

### 2단계: 변환 실행
**convert.bat** 파일을 더블클릭하여 실행합니다.

### 3단계: 결과 확인
변환된 파일은 **Converted Folder**에 저장됩니다.

## 사용 방법

### 방법 1: 배치 파일 실행 (권장)
1. **convert.bat** 파일을 더블클릭
2. 자동으로 변환이 완료됩니다

### 방법 2: Node.js 실행
```bash
node convert_infragistics_to_tabulator.js
```

### 방법 3: Python 실행
```bash
python convert_infragistics_to_tabulator.py
```

## 기능

### 변환되는 요소

1. **Infragistics 그리드**
   - `igDataGrid` → Tabulator 그리드
   - `igGrid` → Tabulator 그리드

2. **컨트롤**
   - `igTextEditor` → 일반 input
   - `igDatePicker` → `<input type="date">`
   - `igCombo` → `<select>`
   - `igDialog` → 기본 dialog

3. **라이브러리**
   - jQuery 및 Infragistics 스크립트 제거
   - Tabulator CSS/JS 자동 추가

## 폴더 구조

```
.
├── Standard Folder/       # 변환할 소스 파일들 (여기에 파일을 넣으세요)
│   └── example.html
├── Converted Folder/     # 변환된 파일들 (자동 생성)
├── convert.bat           # 실행 파일 (더블클릭)
└── convert_infragistics_to_tabulator.js  # Node.js 스크립트

```

## 사용 예시

### 변환 전 (Infragistics)
```html
$("#grid-container").igDataGrid({
    dataSource: "data.json",
    columns: [
        { headerText: "이름", key: "name", width: "150px" },
        { headerText: "나이", key: "age", width: "80px" }
    ]
});
```

### 변환 후 (Tabulator)
```javascript
const table_grid-container = new Tabulator("#grid-container", {
    data: "data.json",
    layout: "fitDataStretch",
    pagination: true,
    paginationSize: 20,
    columns: [
        {title: "이름", field: "name", width: "150px"},
        {title: "나이", field: "age", width: "80px"}
    ]
});
```

## 지원 파일 형식
- .html, .htm
- .js, .jsx
- .ts, .tsx
- .cshtml, .aspx

## 요구사항
- Node.js (권장)
- 또는 Python 3.x

## 주의사항
- 변환된 코드는 수동 검토가 필요할 수 있습니다.
- 복잡한 Infragistics 기능은 Tabulator로 직접 변환되지 않을 수 있습니다.
- 데이터 소스 URL은 그대로 유지됩니다.

## 라이선스
MIT License

