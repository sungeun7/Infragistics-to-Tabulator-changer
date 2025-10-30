@echo off
chcp 65001 >nul
echo ============================================================
echo Infragistics ^→ Tabulator 변환기
echo ============================================================
echo.

node convert_infragistics_to_tabulator.js

echo.
echo 변환 작업이 완료되었습니다.
echo 변환된 파일은 Converted Folder에 저장되었습니다.
echo.
pause

