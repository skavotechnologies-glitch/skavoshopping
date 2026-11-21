@REM ----------------------------------------------------------------------------
@REM TECHNOVA Maven Wrapper for Windows
@REM ----------------------------------------------------------------------------
@echo off
setlocal

if defined JAVA_HOME goto checkJava
set "JAVA_HOME=C:\Program Files\Java\jdk-23"

:checkJava
if exist "%JAVA_HOME%\bin\java.exe" goto findMaven
echo Error: JAVA_HOME is not set correctly.
exit /b 1

:findMaven
if exist "C:\Users\PALANI KATHIRVEL\maven\apache-maven-3.9.9\bin\mvn.cmd" (
    call "C:\Users\PALANI KATHIRVEL\maven\apache-maven-3.9.9\bin\mvn.cmd" %*
    exit /b %ERRORLEVEL%
)

where mvn >nul 2>nul
if %ERRORLEVEL% equ 0 (
    call mvn %*
    exit /b %ERRORLEVEL%
)

echo Maven not found.
exit /b 1

