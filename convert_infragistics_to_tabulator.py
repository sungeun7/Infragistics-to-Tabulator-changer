#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Infragistics to Tabulator Converter
Standard Folder의 소스 파일에서 Infragistics를 Tabulator로 변환하여 Converted Folder에 저장
"""

import os
import re
import shutil
from pathlib import Path

def convert_infragistics_to_tabulator(content, file_path=''):
    """Infragistics 그리드 코드를 Tabulator로 변환"""
    
    # C# 파일 (.cs) 특별 처리
    if file_path.lower().endswith('.cs'):
        return convert_csharp_file(content)

    # jQuery 종속성 제거 (Infragistics는 jQuery 사용)
    content = re.sub(r'<script.*jquery.*</script>', '', content, flags=re.IGNORECASE)
    content = re.sub(r'<script.*infragistics.*</script>', '', content, flags=re.IGNORECASE)

    # Tabulator CSS 추가
    if 'tabulator.min.css' not in content:
        css_link = '<link href="https://unpkg.com/tabulator-tables@latest/dist/css/tabulator.min.css" rel="stylesheet">\n'
        content = re.sub(r'(</head>)', css_link + r'\1', content, flags=re.IGNORECASE)

    # Tabulator JS 추가
    if 'tabulator.min.js' not in content:
        js_link = '<script type="text/javascript" src="https://unpkg.com/tabulator-tables@latest/dist/js/tabulator.min.js"></script>\n'
        content = re.sub(r'(</body>)', js_link + r'\1', content, flags=re.IGNORECASE)

    # #grid-div 패턴을 찾아서 변환
    # 예: <div id="grid-div"></div>
    grid_pattern = r'<div\s+id="([^"]+)"></div>'

    def replace_grid(match):
        grid_id = match.group(1)
        return f'<div id="{grid_id}"></div>\n<script>\n// Tabulator instance\nconst table = new Tabulator("#{grid_id}", {{\n\tdata: [],\n\tlayout: "fitDataStretch",\n\tcolumns: [\n\t\t// Define your columns here\n\t\t{{title: "Column1", field: "column1"}},\n\t\t{{title: "Column2", field: "column2"}}\n\t]\n}});\n</script>'

    # igDataChart를 Tabulator로 변환
    ig_datachart_pattern = r'\$\("#([^"]+)"\).igDataGrid\(\{[\s\S]*?\}\);'
    content = re.sub(ig_datachart_pattern, replace_ig_datagrid, content, flags=re.MULTILINE)

    # igDataGrid를 Tabulator로 변환
    ig_grid_pattern = r'\$\("#([^"]+)"\).igGrid\(\{[\s\S]*?\}\);'
    content = re.sub(ig_grid_pattern, replace_ig_grid, content)

    # igTextEditor를 일반 input으로 변환
    content = re.sub(r'igTextEditor', 'regular input', content)

    # igDatePicker를 input type="date"로 변환
    content = re.sub(r'igDatePicker', 'input type="date"', content)

    # igCombo를 select로 변환
    content = re.sub(r'igCombo', 'select', content)

    # igDialog를 일반 dialog나 modal로 변환
    content = re.sub(r'\.igDialog\(', '.basic dialog(', content)

    return content

def convert_csharp_file(content):
    """C# 파일의 UltraWebGrid 코드를 변환"""
    # UltraWebGrid using 문 주석 처리
    content = re.sub(r'using\s+Infragistics\.WebUI\.UltraWebGrid;',
                     '// using Infragistics.WebUI.UltraWebGrid; // TODO: Convert to client-side Tabulator', content)
    
    content = re.sub(r'using\s+Infragistics\.WebUI\.WebSchedule;',
                     '// using Infragistics.WebUI.WebSchedule; // TODO: Convert to client-side date picker', content)
    
    # UltraWebGrid 관련 코드 주석 처리
    content = re.sub(r'(\w+)\.uwg_',
                     r'// \g<1>.uwg_ // TODO: UltraWebGrid replaced with Tabulator - manual conversion needed', content)
    
    # UltraWebGrid 객체 주석 처리
    content = re.sub(r'this\.uwg_(\w+)\.(\w+)',
                     r'// this.uwg_\g<1>.\g<2> // TODO: UltraWebGrid replaced with Tabulator', content)
    
    content = re.sub(r'uwg_(\w+)\.(\w+)',
                     r'// uwg_\g<1>.\g<2> // TODO: UltraWebGrid replaced with Tabulator', content)
    
    # Rows.Clear(), Rows.Add() 등의 메서드 주석 처리
    content = re.sub(r'(\w+\.Rows\.\w+\([^)]*\))',
                     r'// \g<1> // TODO: UltraWebGrid operations - convert to client-side JavaScript/Tabulator', content)
    
    # DisplayLayout 코드 주석 처리
    content = re.sub(r'(\w+\.DisplayLayout\.\w+\.\w+)',
                     r'// \g<1> // TODO: UltraWebGrid DisplayLayout - convert to Tabulator configuration', content)
    
    # Cells.FromKey() 코드 주석 처리
    content = re.sub(r'(\w+\.Cells\.FromKey\([^)]+\))',
                     r'// \g<1> // TODO: UltraWebGrid Cells - convert to Tabulator row data manipulation', content)
    
    # Columns.Add() 코드 주석 처리
    content = re.sub(r'(\w+\.Columns\.Add\([^)]*\))',
                     r'// \g<1> // TODO: UltraWebGrid Columns - convert to Tabulator column definition', content)
    
    # Columns의 프로퍼티 설정 코드 주석 처리
    content = re.sub(r'(this\.uwg_\w+\.Columns\.\w+\.\w+)',
                     r'// \g<1> // TODO: UltraWebGrid Column properties - convert to Tabulator column configuration', content)
    
    return content

def replace_ig_datagrid(match):
    """igDataGrid를 Tabulator로 변환"""
    grid_id = match.group(1)

    # 매개변수 추출 시도
    params_match = match.group(0)

    # 데이터 소스 찾기
    datasource_pattern = r'dataSource:\s*[\'"]([^\'"]+)[\'"]'
    datasource_match = re.search(datasource_pattern, params_match)
    data_url = datasource_match.group(1) if datasource_match else ''

    # 컬럼 찾기
    columns_pattern = r'columns:\s*\[([^\]]+)\]'
    columns_match = re.search(columns_pattern, params_match)

    if columns_match:
        columns_text = columns_match.group(1)
        # 간단한 변환
        columns_converted = columns_text.replace('headerText', 'title').replace('key', 'field')
    else:
        columns_converted = "{title: 'Column1', field: 'column1'}"

    return f'''var table_{grid_id} = new Tabulator("#{grid_id}", {{
    data: {data_url if data_url else '[]'},
    layout: "fitDataStretch",
    pagination: true,
    paginationSize: 20,
    columns: [
        // Add your columns here
        {columns_converted}
    ]
}});'''

def replace_ig_grid(match):
    """igGrid를 Tabulator로 변환"""
    return replace_ig_datagrid(match)

def process_file(input_file, output_file):
    """파일을 변환하여 저장"""
    try:
        with open(input_file, 'r', encoding='utf-8') as f:
            content = f.read()

        # 변환 수행
        converted_content = convert_infragistics_to_tabulator(content, input_file)

        # 출력 파일 저장
        os.makedirs(os.path.dirname(output_file), exist_ok=True)
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write(converted_content)

        print(f"✓ 변환 완료: {input_file} -> {output_file}")
        return True
    except Exception as e:
        print(f"✗ 변환 실패: {input_file} - {str(e)}")
        return False

def main():
    """메인 함수"""
    current_dir = Path(__file__).parent
    standard_folder = current_dir / "Standard Folder"
    converted_folder = current_dir / "Converted Folder"

    print("=" * 60)
    print("Infragistics → Tabulator 변환기")
    print("=" * 60)

    # 폴더 존재 확인
    if not standard_folder.exists():
        print(f"오류: Standard Folder를 찾을 수 없습니다.")
        return

    # Converted Folder 생성
    converted_folder.mkdir(exist_ok=True)

    # 모든 파일 찾기 (HTML, JS, JSX 등)
    file_extensions = ['.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.cshtml', '.aspx', '.cs']
    files_to_process = []

    for ext in file_extensions:
        files_to_process.extend(standard_folder.rglob(f'*{ext}'))
        files_to_process.extend(standard_folder.rglob(f'*{ext.upper()}'))

    if not files_to_process:
        print("\n처리할 파일을 찾을 수 없습니다.")
        print(f"Standard Folder 위치: {standard_folder.absolute()}")
        return

    print(f"\n총 {len(files_to_process)}개 파일 발견")
    print("-" * 60)

    # 파일 처리
    success_count = 0
    for input_file in files_to_process:
        # 출력 경로 생성
        relative_path = input_file.relative_to(standard_folder)
        output_file = converted_folder / relative_path

        if process_file(input_file, output_file):
            success_count += 1

    print("-" * 60)
    print(f"\n변환 완료: {success_count}/{len(files_to_process)}개 파일")
    print(f"출력 폴더: {converted_folder.absolute()}")
    print("=" * 60)

if __name__ == "__main__":
    main()

