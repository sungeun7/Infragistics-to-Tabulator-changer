/**
 * Infragistics to Tabulator Converter
 * Standard Folder의 소스 파일에서 Infragistics를 Tabulator로 변환하여 Converted Folder에 저장
 */

const fs = require('fs');
const path = require('path');

function convertInfragisticsToTabulator(content, filePath = '') {
    // C# 파일 (.cs) 특별 처리
    if (filePath.toLowerCase().endsWith('.cs')) {
        return convertCSharpFile(content);
    }
    
    // jQuery 및 Infragistics 스크립트 태그 제거
    content = content.replace(/<script[^>]*jquery[^>]*>[\s\S]*?<\/script>/gi, '');
    content = content.replace(/<script[^>]*infragistics[^>]*>[\s\S]*?<\/script>/gi, '');
    content = content.replace(/<script[^>]*ig[^>]*>[\s\S]*?<\/script>/gi, '');

    // Infragistics CSS 제거
    content = content.replace(/<link[^>]*infragistics[^>]*>/gi, '');
    content = content.replace(/<link[^>]*ig[^>]*>/gi, '');

    // Tabulator CSS 추가
    if (!content.includes('tabulator.min.css')) {
        const cssLink = '<link href="https://unpkg.com/tabulator-tables@latest/dist/css/tabulator.min.css" rel="stylesheet">\n';
        content = content.replace(/<\/head>/i, cssLink + '</head>');
    }

    // Tabulator JS 추가
    if (!content.includes('tabulator.min.js')) {
        const jsLink = '<script type="text/javascript" src="https://unpkg.com/tabulator-tables@latest/dist/js/tabulator.min.js"></script>\n';
        content = content.replace(/<\/body>/i, jsLink + '</body>');
    }

    // igDataGrid를 Tabulator로 변환
    const igDatagridRegex = /\$\(["']#([^"']+)["']\)\.igDataGrid\s*\(\s*\{([\s\S]*?)\}\s*\);/g;
    content = content.replace(igDatagridRegex, (match, gridId, params) => {
        return convertIgGridToTabulator(gridId, params);
    });

    // igGrid를 Tabulator로 변환
    const igGridRegex = /\$\(["']#([^"']+)["']\)\.igGrid\s*\(\s*\{([\s\S]*?)\}\s*\);/g;
    content = content.replace(igGridRegex, (match, gridId, params) => {
        return convertIgGridToTabulator(gridId, params);
    });

    // 변수명에 하이픈이 있으면 언더스코어로 변경
    content = content.replace(/const table_([a-zA-Z0-9-_]+)/g, (match, id) => {
        const safeId = id.replace(/-/g, '_');
        return `const table_${safeId}`;
    });

    // igTextEditor 변환
    content = content.replace(/igTextEditor/gi, 'regular input');

    // igDatePicker 변환
    content = content.replace(/igDatePicker/gi, 'input type="date"');

    // igCombo 변환
    content = content.replace(/igCombo/gi, 'select');

    // igDialog 변환
    content = content.replace(/\.igDialog\(/g, '.basic dialog(');

    return content;
}

function convertCSharpFile(content) {
    // UltraWebGrid using 문 주석 처리
    content = content.replace(/using\s+Infragistics\.WebUI\.UltraWebGrid;/g, 
        '// using Infragistics.WebUI.UltraWebGrid; // TODO: Convert to client-side Tabulator');
    
    content = content.replace(/using\s+Infragistics\.WebUI\.WebSchedule;/g, 
        '// using Infragistics.WebUI.WebSchedule; // TODO: Convert to client-side date picker');
    
    // UltraWebGrid 관련 코드 주석 처리
    content = content.replace(/(\w+)\.uwg_/g, '// $1.uwg_ // TODO: UltraWebGrid replaced with Tabulator - manual conversion needed');
    
    // UltraWebGrid 객체 주석 처리
    content = content.replace(/this\.uwg_([\w]+)\.([\w]+)/g, 
        '// this.uwg_$1.$2 // TODO: UltraWebGrid replaced with Tabulator');
    
    content = content.replace(/uwg_([\w]+)\.([\w]+)/g, 
        '// uwg_$1.$2 // TODO: UltraWebGrid replaced with Tabulator');
    
    // Rows.Clear(), Rows.Add() 등의 메서드 주석 처리
    content = content.replace(/(\w+\.Rows\.\w+\([^)]*\))/g, 
        '// $1 // TODO: UltraWebGrid operations - convert to client-side JavaScript/Tabulator');
    
    // DisplayLayout 코드 주석 처리
    content = content.replace(/(\w+\.DisplayLayout\.[\w.]+)/g, 
        '// $1 // TODO: UltraWebGrid DisplayLayout - convert to Tabulator configuration');
    
    // Cells.FromKey() 코드 주석 처리
    content = content.replace(/(\w+\.Cells\.FromKey\([^)]+\))/g, 
        '// $1 // TODO: UltraWebGrid Cells - convert to Tabulator row data manipulation');
    
    // Columns.Add() 코드 주석 처리
    content = content.replace(/(\w+\.Columns\.Add\([^)]*\))/g, 
        '// $1 // TODO: UltraWebGrid Columns - convert to Tabulator column definition');
    
    // Columns의 프로퍼티 설정 코드 주석 처리
    content = content.replace(/(this\.uwg_\w+\.Columns\.\w+\.\w+)/g, 
        '// $1 // TODO: UltraWebGrid Column properties - convert to Tabulator column configuration');
    
    return content;
}

function convertIgGridToTabulator(gridId, params) {
    // 데이터 소스 찾기
    const dataSourceMatch = params.match(/dataSource:\s*["']([^"']+)["']/);
    const dataUrl = dataSourceMatch ? `"${dataSourceMatch[1]}"` : '[]';

    // 컬럼 파싱
    const columnsMatch = params.match(/columns:\s*\[([\s\S]*?)\]/);
    let columns = [];

    if (columnsMatch) {
        const columnsStr = columnsMatch[1];
        // 컬럼 개체 파싱
        const columnRegex = /\{[\s\S]*?headerText:\s*["']([^"']+)["'][\s\S]*?key:\s*["']([^"']+)["'][\s\S]*?(?:width:\s*["']([^"']+)["'])?[\s\S]*?\}/g;
        let match;

        while ((match = columnRegex.exec(columnsStr)) !== null) {
            const header = match[1];
            const field = match[2];
            const width = match[3];

            columns.push(`{title: "${header}", field: "${field}"${width ? `, width: "${width}"` : ''}}`);
        }
    }

    if (columns.length === 0) {
        columns = ['{title: "Column1", field: "column1"}'];
    }

    return `const table_${gridId} = new Tabulator("#${gridId}", {
    data: ${dataUrl},
    layout: "fitDataStretch",
    pagination: true,
    paginationSize: 20,
    columns: [
        ${columns.join(',\n        ')}
    ]
});`;
}

function processFile(inputFile, outputFile) {
    try {
        const content = fs.readFileSync(inputFile, 'utf8');

        // 변환 수행
        const convertedContent = convertInfragisticsToTabulator(content, inputFile);

        // 출력 파일 저장
        const outputDir = path.dirname(outputFile);
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        fs.writeFileSync(outputFile, convertedContent, 'utf8');

        console.log(`✓ 변환 완료: ${inputFile} -> ${outputFile}`);
        return true;
    } catch (error) {
        console.error(`✗ 변환 실패: ${inputFile} - ${error.message}`);
        return false;
    }
}

function getAllFiles(dirPath, arrayOfFiles = []) {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
        const filePath = path.join(dirPath, file);
        if (fs.statSync(filePath).isDirectory()) {
            arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
        } else {
            arrayOfFiles.push(filePath);
        }
    });

    return arrayOfFiles;
}

function main() {
    const currentDir = __dirname;
    const standardFolder = path.join(currentDir, "Standard Folder");
    const convertedFolder = path.join(currentDir, "Converted Folder");

    console.log("=".repeat(60));
    console.log("Infragistics → Tabulator 변환기");
    console.log("=".repeat(60));

    // 폴더 존재 확인
    if (!fs.existsSync(standardFolder)) {
        console.error(`오류: Standard Folder를 찾을 수 없습니다.`);
        return;
    }

    // Converted Folder 생성
    if (!fs.existsSync(convertedFolder)) {
        fs.mkdirSync(convertedFolder, { recursive: true });
    }

    // 모든 파일 찾기
    const files = getAllFiles(standardFolder);
    const fileExtensions = ['.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.cshtml', '.aspx', '.cs'];

    const filesToProcess = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return fileExtensions.includes(ext);
    });

    if (filesToProcess.length === 0) {
        console.log("\n처리할 파일을 찾을 수 없습니다.");
        console.log(`Standard Folder 위치: ${standardFolder}`);
        return;
    }

    console.log(`\n총 ${filesToProcess.length}개 파일 발견`);
    console.log("-".repeat(60));

    // 파일 처리
    let successCount = 0;
    filesToProcess.forEach(inputFile => {
        const relativePath = path.relative(standardFolder, inputFile);
        const outputFile = path.join(convertedFolder, relativePath);

        if (processFile(inputFile, outputFile)) {
            successCount++;
        }
    });

    console.log("-".repeat(60));
    console.log(`\n변환 완료: ${successCount}/${filesToProcess.length}개 파일`);
    console.log(`출력 폴더: ${convertedFolder}`);
    console.log("=".repeat(60));
}

// 모듈로 export
module.exports = {
    convertInfragisticsToTabulator,
    convertCSharpFile,
    convertIgGridToTabulator,
    processFile,
    main
};

if (require.main === module) {
    main();
}

