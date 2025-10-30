// 간단한 변환 실행 스크립트
const fs = require('fs');
const path = require('path');

// convert_infragistics_to_tabulator.js의 변환 함수를 사용
const converter = require('./convert_infragistics_to_tabulator.js');

// main 함수 직접 실행
console.log('변환기를 실행합니다...');
console.log('현재 디렉토리:', __dirname);

// 모든 파일 가져오기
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

const standardFolder = path.join(__dirname, "Standard Folder");
const files = getAllFiles(standardFolder);
const fileExtensions = ['.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.cshtml', '.aspx'];

const filesToProcess = files.filter(file => {
    const ext = path.extname(file).toLowerCase();
    return fileExtensions.includes(ext);
});

console.log(`발견된 파일 수: ${filesToProcess.length}`);
filesToProcess.forEach(file => console.log('  -', file));

if (filesToProcess.length > 0) {
    console.log('\n변환을 시작합니다...');

    // 변환 로직 실행
    const converterModule = require('./convert_infragistics_to_tabulator.js');

    filesToProcess.forEach(file => {
        const relativePath = path.relative(standardFolder, file);
        const outputFile = path.join(__dirname, "Converted Folder", relativePath);

        console.log(`변환 중: ${file}`);

        try {
            const content = fs.readFileSync(file, 'utf8');
            const converted = converterModule.convertInfragisticsToTabulator(content);

            const outputDir = path.dirname(outputFile);
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            fs.writeFileSync(outputFile, converted, 'utf8');
            console.log(`  ✓ 완료: ${outputFile}`);
        } catch (error) {
            console.log(`  ✗ 실패: ${error.message}`);
        }
    });

    console.log('\n변환 완료!');
}

